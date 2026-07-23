const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const {
  calculateOrderLinesSubtotal,
  groupLinesBySeller,
  getLineCustomerTotal,
} = require("./customizationHelper");

// Must match the flat shipping fee charged at checkout (cardController / Details).
const DEFAULT_SHIPPING_FEE = 10;
const PLATFORM_COMMISSION_RATE = 0.05;

const roundMoney = (value) => Math.round(Number(value) * 100) / 100;

const getProductSubtotal = (authOrders) =>
  authOrders.reduce((sum, ao) => sum + Number(ao.price || 0), 0);

const resolveShippingFee = (order, authOrders) => {
  const stored = Number(order.shipping_fee);
  if (stored > 0) return stored;

  const productSubtotal = getProductSubtotal(authOrders);
  const orderTotal = Number(order.price);

  if (orderTotal > productSubtotal) return DEFAULT_SHIPPING_FEE;

  return 0;
};

const resolveStripeFee = async (order) => {
  if (order.payment_status !== "paid") return 0;

  if (order.paymentIntentId) {
    try {
      const pi = await stripe.paymentIntents.retrieve(order.paymentIntentId, {
        expand: ["latest_charge.balance_transaction"],
      });
      const btFee = pi.latest_charge?.balance_transaction?.fee;
      if (btFee != null) return roundMoney(btFee / 100);
    } catch {
      // Fall back to standard formula below.
    }
  }

  return roundMoney(Number(order.price) * 0.029 + 0.3);
};

const calculateSellerSaleReversal = (authOrder, selectedLines) => {
  const sellerLines = authOrder.products || [];
  const sellerCustomerSubtotal = calculateOrderLinesSubtotal(sellerLines);
  const selectedSubtotal = calculateOrderLinesSubtotal(selectedLines);

  if (sellerCustomerSubtotal <= 0 || selectedSubtotal <= 0) return 0;

  const ratio = selectedSubtotal / sellerCustomerSubtotal;
  return roundMoney(Number(authOrder.price) * ratio);
};

const resolveOriginalSellerPayout = (order, authOrder, authOrders) => {
  const stored = Number(authOrder.stripeTransferAmount);
  if (Number.isFinite(stored) && stored > 0) {
    return roundMoney(stored);
  }

  const { calculateSellerPaymentSplits } = require("./platformFeeHelper");
  const splits = calculateSellerPaymentSplits(order, authOrders);
  const authOrderId = authOrder._id.toString();
  const split = splits.find(
    (row) => row.authOrder._id.toString() === authOrderId,
  );

  if (split) {
    return split.sellerPayout;
  }

  return roundMoney(Number(authOrder.price || 0));
};

const calculateSellerPayoutReversal = (
  order,
  authOrder,
  authOrders,
  selectedLines,
) => {
  const sellerFullSubtotal = calculateOrderLinesSubtotal(
    authOrder.products || [],
  );
  const selectedSubtotal = calculateOrderLinesSubtotal(selectedLines);

  if (sellerFullSubtotal <= 0 || selectedSubtotal <= 0) return 0;

  const ratio = selectedSubtotal / sellerFullSubtotal;
  const originalSellerPayout = resolveOriginalSellerPayout(
    order,
    authOrder,
    authOrders,
  );

  return roundMoney(originalSellerPayout * ratio);
};

const calculateSelectedLinesRefund = ({
  order,
  authOrders,
  selectedLines,
  shippingFee,
  totalStripeFee,
}) => {
  const fullProductSubtotal = calculateOrderLinesSubtotal(order.products || []);
  const selectedSubtotal = calculateOrderLinesSubtotal(selectedLines);

  if (selectedSubtotal <= 0) {
    return {
      refundAmount: 0,
      shippingFeeDeducted: 0,
      stripeFeeDeducted: 0,
      productSubtotal: 0,
      sellerSaleReversed: 0,
    };
  }

  const orderTotal = Number(order.price);
  const orderProductPaid = Math.max(0, orderTotal - shippingFee);
  const productWeight =
    fullProductSubtotal > 0 ? selectedSubtotal / fullProductSubtotal : 0;
  const paidForSelection = roundMoney(orderProductPaid * productWeight);

  const stripeShare =
    orderTotal > 0
      ? roundMoney(totalStripeFee * (paidForSelection / orderTotal))
      : 0;

  const refundAmount = Math.max(0, roundMoney(paidForSelection - stripeShare));

  const sellerGroups = groupLinesBySeller(selectedLines, authOrders);
  let sellerSaleReversed = 0;
  for (const authOrder of authOrders) {
    const sellerId = authOrder.sellerId.toString();
    const lines = sellerGroups.get(sellerId);
    if (lines?.length) {
      sellerSaleReversed += calculateSellerPayoutReversal(
        order,
        authOrder,
        authOrders,
        lines,
      );
    }
  }
  sellerSaleReversed = roundMoney(sellerSaleReversed);

  return {
    refundAmount,
    shippingFeeDeducted: 0,
    stripeFeeDeducted: stripeShare,
    productSubtotal: selectedSubtotal,
    sellerSaleReversed,
  };
};

const calculateSellerRefund = ({
  authOrder,
  authOrders,
  order,
  shippingFee,
  totalStripeFee,
}) =>
  calculateSelectedLinesRefund({
    order,
    authOrders,
    selectedLines: authOrder.products || [],
    shippingFee,
    totalStripeFee,
  });

const calculateReturnRefund = async (order, authOrder, authOrders, selectedLines) => {
  const shippingFee = resolveShippingFee(order, authOrders);
  const totalStripeFee = await resolveStripeFee(order);
  const lines = selectedLines?.length ? selectedLines : authOrder.products || [];

  return calculateSelectedLinesRefund({
    order,
    authOrders,
    selectedLines: lines,
    shippingFee,
    totalStripeFee,
  });
};

const calculateSellerTransferAmount = (authOrder) => {
  const amount = Number(authOrder.stripeTransferAmount || authOrder.price || 0);
  return roundMoney(amount);
};

module.exports = {
  DEFAULT_SHIPPING_FEE,
  PLATFORM_COMMISSION_RATE,
  roundMoney,
  getProductSubtotal,
  resolveShippingFee,
  resolveStripeFee,
  calculateSellerSaleReversal,
  calculateSellerPayoutReversal,
  calculateSelectedLinesRefund,
  calculateSellerRefund,
  calculateReturnRefund,
  calculateSellerTransferAmount,
};
