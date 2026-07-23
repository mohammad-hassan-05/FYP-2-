const {
  calculateOrderLinesSubtotal,
} = require("./customizationHelper");
const { resolveShippingFee, roundMoney } = require("./refundCalculator");

const PLATFORM_COMMISSION_RATE = 0.05;

const calculatePlatformFee = (productSubtotal) =>
  roundMoney(productSubtotal * PLATFORM_COMMISSION_RATE);

const calculateSellerPaymentSplits = (order, authOrders) => {
  const shippingFee = resolveShippingFee(order, authOrders);
  const orderTotal = roundMoney(Number(order.price));
  const totalProductSubtotal = calculateOrderLinesSubtotal(order.products || []);

  const splits = authOrders.map((authOrder) => {
    const sellerProductTotal = calculateOrderLinesSubtotal(
      authOrder.products || [],
    );
    const weight =
      totalProductSubtotal > 0 ? sellerProductTotal / totalProductSubtotal : 0;
    const shippingShare = roundMoney(shippingFee * weight);
    const platformFee = calculatePlatformFee(sellerProductTotal);
    const chargeAmount = roundMoney(sellerProductTotal + shippingShare);
    const sellerPayout = roundMoney(chargeAmount - platformFee);

    return {
      authOrder,
      sellerProductTotal,
      shippingShare,
      platformFee,
      chargeAmount,
      sellerPayout,
    };
  });

  if (splits.length > 0) {
    const chargeSum = roundMoney(
      splits.reduce((sum, row) => sum + row.chargeAmount, 0),
    );
    const diff = roundMoney(orderTotal - chargeSum);
    if (Math.abs(diff) >= 0.01) {
      splits[splits.length - 1].chargeAmount = roundMoney(
        splits[splits.length - 1].chargeAmount + diff,
      );
      splits[splits.length - 1].sellerPayout = roundMoney(
        splits[splits.length - 1].chargeAmount -
          splits[splits.length - 1].platformFee,
      );
    }
  }

  return splits;
};

module.exports = {
  PLATFORM_COMMISSION_RATE,
  calculatePlatformFee,
  calculateSellerPaymentSplits,
};
