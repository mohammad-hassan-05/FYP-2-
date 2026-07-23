const authOrderModel = require("../models/authOrder");
const stripeModel = require("../models/stripeModel");
const { calculateSellerPaymentSplits } = require("./platformFeeHelper");
const { getAutomaticPaymentMethods } = require("./stripePaymentConfig");
const { isConnectAccountReadyForTransfers } = require("./stripeConnectAccountHelper");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const DESTINATION_CHARGE_ERRORS = {
  no_connect_account:
    "A seller in this order has not connected Stripe. Remove their items or ask the seller to finish payment setup.",
  connect_not_ready:
    "A seller in this order has incomplete Stripe setup. All sellers must finish onboarding before checkout.",
};

const resolveSellerConnectAccount = async (sellerId) => {
  const stripeInfo = await stripeModel.findOne({ sellerId });
  if (!stripeInfo?.stripeId) {
    const error = new Error(DESTINATION_CHARGE_ERRORS.no_connect_account);
    error.code = "SELLER_CONNECT_REQUIRED";
    throw error;
  }

  const ready = await isConnectAccountReadyForTransfers(stripeInfo.stripeId);
  if (!ready) {
    const error = new Error(DESTINATION_CHARGE_ERRORS.connect_not_ready);
    error.code = "SELLER_CONNECT_NOT_READY";
    throw error;
  }

  return stripeInfo.stripeId;
};

const getOrderPaymentIntentIds = (order) => {
  if (order?.paymentIntentIds?.length) {
    return order.paymentIntentIds;
  }
  if (order?.paymentIntentId) {
    return [order.paymentIntentId];
  }
  return [];
};

const createOrderPaymentIntents = async (order, authOrders, stripeCustomerId) => {
  const splits = calculateSellerPaymentSplits(order, authOrders);

  if (!splits.length) {
    return { paymentIntents: [], splits };
  }

  const paymentIntents = [];
  const totalSteps = splits.length;

  for (let index = 0; index < splits.length; index++) {
    const split = splits[index];
    const sellerId = split.authOrder.sellerId;
    const destination = await resolveSellerConnectAccount(sellerId);

    const chargeCents = Math.round(split.chargeAmount * 100);
    const feeCents = Math.round(split.platformFee * 100);

    if (chargeCents <= 0) {
      continue;
    }

    if (feeCents >= chargeCents) {
      const error = new Error("Platform fee must be less than seller charge amount");
      error.code = "INVALID_PLATFORM_FEE";
      throw error;
    }

    const piPayload = {
      amount: chargeCents,
      currency: "usd",
      customer: stripeCustomerId,
      automatic_payment_methods: getAutomaticPaymentMethods(),
      transfer_data: {
        destination,
      },
      metadata: {
        orderId: order._id.toString(),
        authOrderId: split.authOrder._id.toString(),
        sellerId: sellerId.toString(),
        type: "marketplace_order_split",
        customerId: order.customerId?.toString() || "",
        splitIndex: String(index + 1),
        splitTotal: String(totalSteps),
      },
      description: `Marketplace order ${order._id.toString()} - seller ${index + 1}/${totalSteps}`,
    };

    if (feeCents > 0) {
      piPayload.application_fee_amount = feeCents;
    }

    const pi = await stripe.paymentIntents.create(piPayload);

    await authOrderModel.findByIdAndUpdate(split.authOrder._id, {
      platformFee: split.platformFee,
      stripeTransferAmount: split.sellerPayout,
      paymentIntentId: pi.id,
      stripeTransferId: "",
    });

    const shopName =
      split.authOrder.products?.[0]?.shopName ||
      split.authOrder.products?.[0]?.name ||
      "Seller";

    paymentIntents.push({
      id: pi.id,
      clientSecret: pi.client_secret,
      amount: split.chargeAmount,
      platformFee: split.platformFee,
      sellerPayout: split.sellerPayout,
      authOrderId: split.authOrder._id.toString(),
      sellerId: sellerId.toString(),
      shopName,
      step: index + 1,
      totalSteps,
      type: "destination_charge",
    });
  }

  if (!paymentIntents.length) {
    return { paymentIntents: [], splits };
  }

  const platformFeeTotal = splits.reduce(
    (sum, row) => sum + Number(row.platformFee || 0),
    0,
  );

  return {
    paymentIntents,
    splits,
    platformFeeTotal,
  };
};

const verifyOrderPaymentIntents = async (order) => {
  const piIds = getOrderPaymentIntentIds(order);

  if (!piIds.length) {
    return {
      ok: false,
      code: "NO_PI",
      error: "Payment has not been initialized for this order",
    };
  }

  const paymentIntents = [];
  let totalCents = 0;
  let succeededCount = 0;
  let processingCount = 0;

  for (const piId of piIds) {
    let pi;
    try {
      pi = await stripe.paymentIntents.retrieve(piId);
    } catch (retrieveError) {
      return {
        ok: false,
        code: "PI_RETRIEVE_FAILED",
        error: retrieveError.message || "Could not verify payment",
      };
    }

    paymentIntents.push(pi);

    if (pi.status === "succeeded") {
      succeededCount += 1;
      totalCents += pi.amount;
    } else if (pi.status === "processing") {
      processingCount += 1;
      totalCents += pi.amount;
    }
  }

  const expectedCents = Math.round(Number(order.price) * 100);
  if (
    succeededCount === piIds.length &&
    Math.abs(totalCents - expectedCents) > 1
  ) {
    return {
      ok: false,
      code: "AMOUNT_MISMATCH",
      error: "Payment amount does not match order total",
    };
  }

  if (processingCount > 0 && succeededCount < piIds.length) {
    return {
      ok: true,
      processing: true,
      allSucceeded: false,
      completed: succeededCount,
      total: piIds.length,
      paymentIntents,
    };
  }

  if (succeededCount > 0 && succeededCount < piIds.length) {
    return {
      ok: false,
      code: "PARTIAL_PAYMENT",
      error: "Not all seller payments are complete yet",
      partial: true,
      completed: succeededCount,
      total: piIds.length,
      paymentIntents,
    };
  }

  if (succeededCount < piIds.length) {
    return {
      ok: false,
      code: "PI_NOT_SUCCEEDED",
      error: "Payment has not succeeded yet",
      completed: succeededCount,
      total: piIds.length,
      paymentIntents,
    };
  }

  return {
    ok: true,
    allSucceeded: true,
    processing: false,
    completed: succeededCount,
    total: piIds.length,
    paymentIntents,
    totalCents,
  };
};

const verifyPrimaryPaymentSucceeded = async (order) => {
  const verification = await verifyOrderPaymentIntents(order);
  return verification.ok && verification.allSucceeded;
};

const finalizeOrderPayments = async (order) => {
  const verification = await verifyOrderPaymentIntents(order);
  if (verification.processing) {
    return { processing: true };
  }
  if (!verification.allSucceeded) {
    throw new Error(verification.error || "Payment has not succeeded yet");
  }
  return { processing: false };
};

const isDestinationChargePaymentIntent = (pi) =>
  Boolean(pi?.application_fee_amount || pi?.transfer_data?.destination);

const refundSellerPayment = async (
  orderPaymentIntentId,
  refundAmount,
  authOrder,
  sellerSaleReversed,
) => {
  const piId = authOrder?.paymentIntentId || orderPaymentIntentId;
  if (!piId) {
    return null;
  }

  const pi = await stripe.paymentIntents.retrieve(piId);
  if (pi.status !== "succeeded") {
    return null;
  }

  const refundCents = Math.round(refundAmount * 100);
  if (refundCents <= 0) {
    return null;
  }

  const refundParams = {
    payment_intent: piId,
    amount: refundCents,
    metadata: {
      authOrderId: authOrder._id.toString(),
      sellerId: authOrder.sellerId.toString(),
      sellerSaleReversed: String(sellerSaleReversed),
    },
  };

  if (isDestinationChargePaymentIntent(pi)) {
    refundParams.reverse_transfer = true;
  }

  return stripe.refunds.create(refundParams);
};

module.exports = {
  createOrderPaymentIntents,
  verifyOrderPaymentIntents,
  verifyPrimaryPaymentSucceeded,
  finalizeOrderPayments,
  refundSellerPayment,
  getOrderPaymentIntentIds,
  isDestinationChargePaymentIntent,
};
