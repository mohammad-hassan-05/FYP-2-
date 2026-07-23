const moment = require("moment");
const authOrderModel = require("../models/authOrder");
const myShopWallet = require("../models/myShopWallet");
const sellerWallet = require("../models/sellerWallet");
const withdrowRequest = require("../models/withdrowRequest");
const { calculateSellerPaymentSplits } = require("./platformFeeHelper");
const { roundMoney } = require("./refundCalculator");

const sumAmount = (rows) =>
  rows.reduce((sum, row) => sum + Number(row.amount || 0), 0);

const STRIPE_PAID_STATUS = "paid";
const COD_PAID_STATUS = "cod";

const classifySellerWalletEarnings = async (payments) => {
  const authOrderIds = [
    ...new Set(
      payments.map((row) => row.authOrderId).filter((id) => Boolean(id)),
    ),
  ];

  const authOrders = authOrderIds.length
    ? await authOrderModel
        .find({ _id: { $in: authOrderIds } })
        .select("payment_status")
    : [];

  const paymentStatusByAuthOrderId = Object.fromEntries(
    authOrders.map((row) => [row._id.toString(), row.payment_status]),
  );

  let stripeBackedEarnings = 0;
  let codEarnings = 0;

  for (const row of payments) {
    const authOrderId = row.authOrderId?.toString();
    if (!authOrderId) {
      continue;
    }

    if (row.stripePaid) {
      continue;
    }

    const paymentStatus = paymentStatusByAuthOrderId[authOrderId];
    const amount = Number(row.amount || 0);

    if (paymentStatus === STRIPE_PAID_STATUS) {
      stripeBackedEarnings += amount;
    } else if (paymentStatus === COD_PAID_STATUS) {
      codEarnings += amount;
    }
  }

  return {
    stripeBackedEarnings: roundMoney(stripeBackedEarnings),
    codEarnings: roundMoney(codEarnings),
  };
};

const hasSellerOrderCredit = async (authOrderId) => {
  const existing = await sellerWallet.findOne({
    authOrderId: authOrderId.toString(),
    amount: { $gt: 0 },
  });
  return Boolean(existing);
};

const hasShopOrderCredit = async (orderId) => {
  const existing = await myShopWallet.findOne({
    orderId: orderId.toString(),
    amount: { $gt: 0 },
  });
  return Boolean(existing);
};

const creditWalletsForOrder = async (order, authOrders, options = {}) => {
  const { fundsOnConnect = false } = options;
  const splits = calculateSellerPaymentSplits(order, authOrders);
  const splitByAuthOrderId = Object.fromEntries(
    splits.map((row) => [row.authOrder._id.toString(), row]),
  );

  const time = moment(Date.now()).format("l");
  const splitTime = time.split("/");
  const orderId = order._id.toString();

  const platformFeeTotal = splits.reduce(
    (sum, row) => sum + Number(row.platformFee || 0),
    0,
  );

  const shopAlreadyCredited = await hasShopOrderCredit(orderId);
  if (!shopAlreadyCredited) {
    await myShopWallet.create({
      orderId,
      amount: Number(order.price),
      month: splitTime[0],
      year: splitTime[2],
    });
  }

  for (const authOrder of authOrders) {
    const authOrderId = authOrder._id.toString();
    const split = splitByAuthOrderId[authOrderId];
    const sellerPayout = split
      ? split.sellerPayout
      : Number(authOrder.stripeTransferAmount) || Number(authOrder.price);

    const sellerAlreadyCredited = await hasSellerOrderCredit(authOrderId);
    if (!sellerAlreadyCredited) {
      await sellerWallet.create({
        sellerId: authOrder.sellerId.toString(),
        amount: sellerPayout,
        month: splitTime[0],
        year: splitTime[2],
        authOrderId,
        stripePaid: fundsOnConnect,
      });
    }

    if (split) {
      await authOrderModel.findByIdAndUpdate(authOrder._id, {
        platformFee: split.platformFee,
        stripeTransferAmount: split.sellerPayout,
      });
    }
  }

  return platformFeeTotal;
};

const getAuthOrderWalletNet = async (authOrderId) => {
  const rows = await sellerWallet.find({
    authOrderId: authOrderId.toString(),
  });
  return roundMoney(sumAmount(rows));
};

const getSellerStripeBackedExposure = async (sellerId) => {
  const payments = await sellerWallet.find({ sellerId });
  const pendingWithdrows = await withdrowRequest.find({
    sellerId,
    status: "pending",
  });
  const successWithdrows = await withdrowRequest.find({
    sellerId,
    status: "success",
  });

  const { stripeBackedEarnings } = await classifySellerWalletEarnings(payments);
  const pendingWithdrawals = roundMoney(sumAmount(pendingWithdrows));
  const successfulWithdrawals = roundMoney(sumAmount(successWithdrows));
  const unclampedAvailable = roundMoney(
    stripeBackedEarnings - pendingWithdrawals - successfulWithdrawals,
  );

  return {
    stripeBackedEarnings,
    pendingWithdrawals,
    successfulWithdrawals,
    unclampedAvailable,
  };
};

const REFUND_COVERAGE_EPS = 0.01;

const assertSellerRefundCoverage = async ({
  sellerId,
  authOrderId,
  sellerSaleReversed,
}) => {
  const reversal = roundMoney(sellerSaleReversed);
  if (reversal <= 0) {
    return { ok: true };
  }

  const authOrderWalletNet = await getAuthOrderWalletNet(authOrderId);
  const walletRows = await sellerWallet.find({
    authOrderId: authOrderId.toString(),
  });
  const paidViaDestination = walletRows.some(
    (row) => row.stripePaid && Number(row.amount || 0) > 0,
  );

  const {
    pendingWithdrawals,
    successfulWithdrawals,
    unclampedAvailable,
  } = await getSellerStripeBackedExposure(sellerId);

  const details = {
    sellerSaleReversed: reversal,
    authOrderWalletNet,
    sellerStripeBackedAvailable: unclampedAvailable,
    sellerWithdrawnAmount: successfulWithdrawals,
    sellerPendingWithdrawals: pendingWithdrawals,
    paidViaDestination,
  };

  if (authOrderWalletNet <= 0 && reversal > REFUND_COVERAGE_EPS) {
    return {
      ok: false,
      code: "MISSING_WALLET_CREDIT",
      message:
        "Automated refund blocked: no seller wallet credit found for this order. Manual review required.",
      details,
    };
  }

  if (reversal > authOrderWalletNet + REFUND_COVERAGE_EPS) {
    return {
      ok: false,
      code: "INSUFFICIENT_ORDER_BALANCE",
      message:
        "Automated refund blocked: seller order wallet balance is insufficient. Manual review required.",
      details,
    };
  }

  if (paidViaDestination) {
    return { ok: true, details };
  }

  if (reversal > unclampedAvailable + REFUND_COVERAGE_EPS) {
    return {
      ok: false,
      code: "INSUFFICIENT_SELLER_BALANCE",
      message:
        "Automated refund blocked: seller has insufficient unreversed Stripe-backed balance to cover this seller payout reversal. Manual review required.",
      details,
    };
  }

  return { ok: true };
};

const getSellerPaymentSummary = async (sellerId) => {
  const payments = await sellerWallet.find({ sellerId });
  const pendingWithdrows = await withdrowRequest.find({
    sellerId,
    status: "pending",
  });
  const successWithdrows = await withdrowRequest.find({
    sellerId,
    status: "success",
  });

  const totalAmount = roundMoney(sumAmount(payments));
  const pendingAmount = roundMoney(sumAmount(pendingWithdrows));
  const withdrowAmount = roundMoney(sumAmount(successWithdrows));
  const { stripeBackedEarnings, codEarnings } =
    await classifySellerWalletEarnings(payments);

  const availableAmount = roundMoney(
    Math.max(0, stripeBackedEarnings - pendingAmount - withdrowAmount),
  );

  return {
    totalAmount,
    stripeBackedEarnings,
    codEarnings,
    pendingAmount,
    withdrowAmount,
    availableAmount,
    pendingWithdrows,
    successWithdrows,
  };
};

module.exports = {
  creditWalletsForOrder,
  getSellerPaymentSummary,
  getAuthOrderWalletNet,
  getSellerStripeBackedExposure,
  assertSellerRefundCoverage,
  sumAmount,
};
