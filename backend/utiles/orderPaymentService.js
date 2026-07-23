const {
  mongo: { ObjectId },
} = require("mongoose");
const customerOrder = require("../models/customerOrder");
const authOrderModel = require("../models/authOrder");
const customerModel = require("../models/customerModel");
const { sendOrderConfirmationEmail } = require("./emailService");
const { creditWalletsForOrder } = require("./sellerWalletHelper");
const {
  verifyOrderPaymentIntents,
  getOrderPaymentIntentIds,
} = require("./stripePaymentHelper");

const PAID_STATUSES = new Set(["paid", "cod"]);

const resolveOrder = async ({ orderId, paymentIntentId }) => {
  if (orderId) {
    const order = await customerOrder.findById(orderId);
    if (order) {
      return order;
    }
  }

  if (paymentIntentId) {
    const byPrimary = await customerOrder.findOne({ paymentIntentId });
    if (byPrimary) {
      return byPrimary;
    }

    return customerOrder.findOne({ paymentIntentIds: paymentIntentId });
  }

  return null;
};

const sendConfirmationEmailOnce = async (orderDoc) => {
  if (orderDoc.confirmationEmailSentAt) {
    return;
  }

  try {
    const customer = await customerModel.findById(orderDoc.customerId);
    if (customer?.email) {
      await sendOrderConfirmationEmail(customer.email, customer.name, orderDoc);
      await customerOrder.findByIdAndUpdate(orderDoc._id, {
        confirmationEmailSentAt: new Date(),
      });
    }
  } catch (emailError) {
    console.log("Order confirmation email failed:", emailError.message);
  }
};

const finalizeStripePaidOrder = async ({
  orderId,
  paymentIntentId,
  source = "unknown",
}) => {
  const order = await resolveOrder({ orderId, paymentIntentId });

  if (!order) {
    return { ok: false, error: "Order not found", code: "NOT_FOUND" };
  }

  const resolvedOrderId = order._id.toString();

  if (order.delivery_status === "cancelled") {
    return { ok: false, error: "Order was cancelled", code: "CANCELLED" };
  }

  if (order.payment_status === "cod") {
    return {
      ok: false,
      error: "COD orders cannot be finalized via Stripe",
      code: "COD",
    };
  }

  if (PAID_STATUSES.has(order.payment_status)) {
    return {
      ok: true,
      alreadyPaid: true,
      processing: false,
      orderId: resolvedOrderId,
      platformFeeTotal: Number(order.platformFeeTotal) || 0,
      source,
    };
  }

  const piIds = getOrderPaymentIntentIds(order);
  if (!piIds.length) {
    return {
      ok: false,
      error: "Payment has not been initialized for this order",
      code: "NO_PI",
    };
  }

  if (
    paymentIntentId &&
    !piIds.some((id) => id.toString() === paymentIntentId.toString())
  ) {
    return {
      ok: false,
      error: "Payment intent does not match this order",
      code: "PI_MISMATCH",
    };
  }

  const verification = await verifyOrderPaymentIntents(order);

  if (!verification.ok) {
    return {
      ok: false,
      error: verification.error,
      code: verification.code,
      partial: Boolean(verification.partial),
      completed: verification.completed,
      total: verification.total,
    };
  }

  if (verification.processing) {
    return {
      ok: true,
      processing: true,
      alreadyPaid: false,
      orderId: resolvedOrderId,
      platformFeeTotal: Number(order.platformFeeTotal) || 0,
      source,
      message: "Payment is still processing",
      completed: verification.completed,
      total: verification.total,
    };
  }

  if (!verification.allSucceeded) {
    return {
      ok: false,
      error: verification.error || "Payment has not succeeded yet",
      code: verification.code || "PI_NOT_SUCCEEDED",
      partial: Boolean(verification.partial),
      completed: verification.completed,
      total: verification.total,
    };
  }

  const primaryPi = verification.paymentIntents?.[0];
  const metadataOrderId = primaryPi?.metadata?.orderId;
  if (metadataOrderId && metadataOrderId !== resolvedOrderId) {
    return {
      ok: false,
      error: "Payment metadata does not match order",
      code: "METADATA_MISMATCH",
    };
  }

  const paidOrder = await customerOrder.findOneAndUpdate(
    {
      _id: order._id,
      payment_status: "unpaid",
    },
    {
      payment_status: "paid",
      paymentIntentId: piIds[0],
      paymentIntentIds: piIds,
    },
    { new: true },
  );

  if (!paidOrder) {
    const latest = await customerOrder.findById(order._id);
    if (latest && PAID_STATUSES.has(latest.payment_status)) {
      return {
        ok: true,
        alreadyPaid: true,
        processing: false,
        orderId: resolvedOrderId,
        platformFeeTotal: Number(latest.platformFeeTotal) || 0,
        source,
      };
    }

    return {
      ok: false,
      error: "Order could not be marked as paid",
      code: "UPDATE_FAILED",
    };
  }

  await authOrderModel.updateMany(
    { orderId: new ObjectId(resolvedOrderId) },
    {
      payment_status: "paid",
      delivery_status: "pending",
    },
  );

  const authOrders = await authOrderModel.find({
    orderId: new ObjectId(resolvedOrderId),
  });

  const platformFeeTotal = await creditWalletsForOrder(paidOrder, authOrders, {
    fundsOnConnect: true,
  });

  const updatedOrder = await customerOrder.findByIdAndUpdate(
    paidOrder._id,
    { platformFeeTotal },
    { new: true },
  );

  await sendConfirmationEmailOnce(updatedOrder || paidOrder);

  return {
    ok: true,
    alreadyPaid: false,
    processing: false,
    orderId: resolvedOrderId,
    platformFeeTotal,
    source,
    message: "success",
    completed: verification.completed,
    total: verification.total,
  };
};

module.exports = {
  finalizeStripePaidOrder,
  resolveOrder,
};
