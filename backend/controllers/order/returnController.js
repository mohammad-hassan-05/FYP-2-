const returnModel = require("../../models/returnModel");
const customerOrder = require("../../models/customerOrder");
const authOrderModel = require("../../models/authOrder");
const myShopWallet = require("../../models/myShopWallet");
const sellerWallet = require("../../models/sellerWallet");
const customerModel = require("../../models/customerModel");
const { responseReturn } = require("../../utiles/response");
const { emitToCustomer } = require("../../utiles/socketManager");
const { sendRefundEmail } = require("../../utiles/emailService");
const moment = require("moment");
const {
  mongo: { ObjectId },
} = require("mongoose");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const {
  calculateReturnRefund,
} = require("../../utiles/refundCalculator");
const {
  getLineKey,
  findLinesByKeys,
  groupLinesBySeller,
  resolveLineKey,
} = require("../../utiles/customizationHelper");
const { reverseSellerTransfer } = require("../../utiles/stripePayoutHelper");
const { refundSellerPayment } = require("../../utiles/stripePaymentHelper");
const {
  assertSellerRefundCoverage,
} = require("../../utiles/sellerWalletHelper");

const ACTIVE_RETURN_STATUSES = ["pending", "approved", "refunded"];

const collectReturnLineKeys = (returnRow) => {
  const keys = [];
  if (returnRow.lineKeys?.length) {
    keys.push(...returnRow.lineKeys);
    return keys;
  }
  for (const product of returnRow.products || []) {
    if (product.orderLineKey) {
      keys.push(String(product.orderLineKey));
    } else {
      keys.push(getLineKey(product));
    }
  }
  return keys;
};

const getReturnedLineKeys = async (orderId, customerId) => {
  const existing = await returnModel.find({
    orderId,
    customerId,
    status: { $in: ACTIVE_RETURN_STATUSES },
  });
  const keys = new Set();
  for (const row of existing) {
    for (const key of collectReturnLineKeys(row)) {
      keys.add(key);
    }
  }
  return keys;
};

class returnController {
  // ── Customer ─────────────────────────────────────────────────────────────
  create_return_request = async (req, res) => {
    const { orderId, reason, description, lineKeys } = req.body;
    const customerId = req.id;
    try {
      if (!Array.isArray(lineKeys) || lineKeys.length === 0) {
        return responseReturn(res, 400, {
          error: "Select at least one product to return",
        });
      }

      const order = await customerOrder.findById(orderId);
      if (!order)
        return responseReturn(res, 404, { error: "Order not found" });

      if (order.customerId.toString() !== customerId.toString())
        return responseReturn(res, 403, { error: "Unauthorized" });

      if (order.delivery_status !== "delivered")
        return responseReturn(res, 400, {
          error: "Return requests are only allowed for delivered orders",
        });

      if (order.payment_status !== "paid" && order.payment_status !== "cod")
        return responseReturn(res, 400, {
          error:
            "Return requests are only allowed for paid or cash on delivery orders",
        });

      const uniqueLineKeys = [...new Set(lineKeys)];
      const selectedLines = findLinesByKeys(order.products, uniqueLineKeys);
      if (selectedLines.length !== uniqueLineKeys.length) {
        return responseReturn(res, 400, {
          error: "One or more selected products were not found on this order",
        });
      }

      const alreadyReturned = await getReturnedLineKeys(orderId, customerId);
      const duplicate = uniqueLineKeys.find((key) => alreadyReturned.has(key));
      if (duplicate) {
        return responseReturn(res, 400, {
          error:
            "One or more selected products already have an active return request",
        });
      }

      const authOrders = await authOrderModel.find({
        orderId: new ObjectId(orderId),
      });
      if (!authOrders.length)
        return responseReturn(res, 404, { error: "Seller order not found" });

      const sellerGroups = groupLinesBySeller(selectedLines, authOrders);
      const createdReturns = [];

      for (const authOrder of authOrders) {
        const sellerId = authOrder.sellerId.toString();
        const sellerSelectedLines = sellerGroups.get(sellerId);
        if (!sellerSelectedLines?.length) continue;

        const sellerLineKeys = sellerSelectedLines.map((line) => {
          const idx = (order.products || []).findIndex(
            (p) =>
              (p.orderLineKey && p.orderLineKey === line.orderLineKey) ||
              getLineKey(p) === getLineKey(line),
          );
          return resolveLineKey(line, idx >= 0 ? idx : 0);
        });
        const calculated = await calculateReturnRefund(
          order,
          authOrder,
          authOrders,
          sellerSelectedLines,
        );

        const returnRequest = await returnModel.create({
          orderId,
          customerId,
          sellerId: authOrder.sellerId,
          products: sellerSelectedLines,
          lineKeys: sellerLineKeys,
          reason,
          description: description || "",
          refundAmount: calculated.refundAmount,
          shippingFeeDeducted: calculated.shippingFeeDeducted,
          stripeFeeDeducted: calculated.stripeFeeDeducted,
        });
        createdReturns.push(returnRequest);
      }

      if (!createdReturns.length) {
        return responseReturn(res, 400, {
          error: "Could not match selected products to any seller",
        });
      }

      responseReturn(res, 201, {
        returnRequests: createdReturns,
        message:
          createdReturns.length > 1
            ? `${createdReturns.length} return requests submitted successfully`
            : "Return request submitted successfully",
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  estimate_return_refund = async (req, res) => {
    const { orderId, lineKeys } = req.body;
    const customerId = req.id;
    try {
      if (!Array.isArray(lineKeys) || lineKeys.length === 0) {
        return responseReturn(res, 400, { error: "No products selected" });
      }

      const order = await customerOrder.findById(orderId);
      if (!order)
        return responseReturn(res, 404, { error: "Order not found" });
      if (order.customerId.toString() !== customerId.toString())
        return responseReturn(res, 403, { error: "Unauthorized" });

      const selectedLines = findLinesByKeys(order.products, lineKeys);
      const authOrders = await authOrderModel.find({
        orderId: new ObjectId(orderId),
      });

      const calculated = await calculateReturnRefund(
        order,
        authOrders[0],
        authOrders,
        selectedLines,
      );

      responseReturn(res, 200, {
        refundAmount: calculated.refundAmount,
        productSubtotal: calculated.productSubtotal,
        stripeFeeDeducted: calculated.stripeFeeDeducted,
        shippingFeeDeducted: calculated.shippingFeeDeducted,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  get_customer_returns = async (req, res) => {
    const customerId = req.id;
    try {
      const returns = await returnModel
        .find({ customerId })
        .populate("orderId", "date price delivery_status")
        .sort({ createdAt: -1 });
      responseReturn(res, 200, { returns });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  // ── Seller ────────────────────────────────────────────────────────────────
  get_seller_returns = async (req, res) => {
    const sellerId = req.id;
    try {
      const returns = await returnModel
        .find({ sellerId })
        .populate("orderId", "date price")
        .populate("customerId", "name email")
        .sort({ createdAt: -1 });
      responseReturn(res, 200, { returns });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  update_return_status = async (req, res) => {
    const { returnId } = req.params;
    const { status, sellerNote, refundAmount } = req.body;
    const sellerId = req.id;
    try {
      const returnReq = await returnModel.findById(returnId);
      if (!returnReq)
        return responseReturn(res, 404, { error: "Return request not found" });

      if (returnReq.sellerId.toString() !== sellerId.toString())
        return responseReturn(res, 403, { error: "Unauthorized" });

      returnReq.status = status;
      if (sellerNote) returnReq.sellerNote = sellerNote;

      const order = await customerOrder.findById(returnReq.orderId);
      const authOrders = await authOrderModel.find({ orderId: returnReq.orderId });
      const authOrder = authOrders.find(
        (ao) => ao.sellerId.toString() === returnReq.sellerId.toString(),
      );

      if (order && authOrder) {
        const calculated = await calculateReturnRefund(
          order,
          authOrder,
          authOrders,
          returnReq.products,
        );
        returnReq.refundAmount = calculated.refundAmount;
        returnReq.shippingFeeDeducted = calculated.shippingFeeDeducted;
        returnReq.stripeFeeDeducted = calculated.stripeFeeDeducted;
      } else if (refundAmount !== undefined) {
        returnReq.refundAmount = Number(refundAmount);
      }

      await returnReq.save();

      responseReturn(res, 200, {
        returnRequest: returnReq,
        message: `Return request ${status}`,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  // ── Admin ─────────────────────────────────────────────────────────────────
  process_refund = async (req, res) => {
    const { returnId } = req.params;

    try {
      const returnReq = await returnModel.findById(returnId);
      if (!returnReq)
        return responseReturn(res, 404, { error: "Return request not found" });

      if (returnReq.walletAdjusted || returnReq.status === "refunded")
        return responseReturn(res, 400, { error: "Return already refunded" });

      if (returnReq.status !== "approved")
        return responseReturn(res, 400, {
          error: "Only approved return requests can be refunded",
        });

      const order = await customerOrder.findById(returnReq.orderId);
      if (!order)
        return responseReturn(res, 404, { error: "Order not found" });

      if (order.payment_status !== "paid")
        return responseReturn(res, 400, {
          error:
            "Refunds can only be processed for Stripe-paid orders. COD refunds must be handled manually.",
        });

      const authOrders = await authOrderModel.find({
        orderId: returnReq.orderId,
      });
      const authOrder = authOrders.find(
        (ao) => ao.sellerId.toString() === returnReq.sellerId.toString(),
      );

      if (!authOrder)
        return responseReturn(res, 404, { error: "Seller order not found" });

      if (!order.paymentIntentId)
        return responseReturn(res, 400, {
          error:
            "No payment record found for this order. The payment may have been made before refund tracking was added.",
        });

      const {
        refundAmount: calculatedRefund,
        shippingFeeDeducted,
        stripeFeeDeducted,
        sellerSaleReversed,
      } = await calculateReturnRefund(
        order,
        authOrder,
        authOrders,
        returnReq.products,
      );

      if (!calculatedRefund || calculatedRefund <= 0)
        return responseReturn(res, 400, { error: "Invalid refund amount" });

      const coverage = await assertSellerRefundCoverage({
        sellerId: returnReq.sellerId.toString(),
        authOrderId: authOrder._id,
        sellerSaleReversed,
      });

      if (!coverage.ok) {
        return responseReturn(res, 400, {
          error: coverage.message,
          code: coverage.code,
          manualReviewRequired: true,
          ...coverage.details,
        });
      }

      let refund = await refundSellerPayment(
        order.paymentIntentId,
        calculatedRefund,
        authOrder,
        sellerSaleReversed,
      );

      if (authOrder.stripeTransferId) {
        try {
          await reverseSellerTransfer(authOrder, sellerSaleReversed);
        } catch (transferErr) {
          console.log("Transfer reversal failed:", transferErr.message);
        }
      }

      if (!refund) {
        return responseReturn(res, 400, { error: "Refund failed" });
      }

      const time = moment(Date.now()).format("l");
      const splitTime = time.split("/");

      await myShopWallet.create({
        amount: -calculatedRefund,
        month: splitTime[0],
        year: splitTime[2],
      });

      await sellerWallet.create({
        sellerId: returnReq.sellerId.toString(),
        amount: -sellerSaleReversed,
        month: splitTime[0],
        year: splitTime[2],
        authOrderId: authOrder._id.toString(),
      });

      await returnModel.findByIdAndUpdate(returnId, {
        status: "refunded",
        refundAmount: calculatedRefund,
        shippingFeeDeducted,
        stripeFeeDeducted,
        sellerSaleReversed,
        walletAdjusted: true,
      });

      const customer = await customerModel.findById(returnReq.customerId);

      emitToCustomer(returnReq.customerId.toString(), "refund_notification", {
        id: `${Date.now()}_${returnId}`,
        type: "refund",
        title: "Refund Processed",
        message: `$${calculatedRefund.toFixed(2)} has been refunded to your original payment method. It may take 5–10 business days to appear on your statement.`,
        returnId: returnId.toString(),
        orderId: order._id.toString(),
        refundAmount: calculatedRefund,
        time: new Date().toISOString(),
        read: false,
      });

      if (customer?.email) {
        try {
          await sendRefundEmail(customer.email, customer.name, {
            returnId,
            orderId: order._id,
            refundAmount: calculatedRefund,
            shippingFeeDeducted,
            stripeFeeDeducted,
          });
        } catch (emailErr) {
          console.log("Refund email failed:", emailErr.message);
        }
      }

      responseReturn(res, 200, {
        message: `Refund of $${calculatedRefund} processed successfully`,
        refundId: refund.id,
      });
    } catch (error) {
      console.log("Refund error:", error.message);
      responseReturn(res, 500, {
        error: error.message || "Refund failed",
      });
    }
  };

  get_all_returns = async (req, res) => {
    try {
      const returns = await returnModel
        .find()
        .populate("orderId", "date price")
        .populate("customerId", "name email")
        .populate("sellerId", "name shopInfo")
        .sort({ createdAt: -1 });
      responseReturn(res, 200, { returns });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  admin_update_return = async (req, res) => {
    const { returnId } = req.params;
    const { status, sellerNote, refundAmount } = req.body;
    try {
      const returnReq = await returnModel.findById(returnId);
      if (!returnReq)
        return responseReturn(res, 404, { error: "Return request not found" });

      const order = await customerOrder.findById(returnReq.orderId);
      const authOrders = await authOrderModel.find({ orderId: returnReq.orderId });
      const authOrder = authOrders.find(
        (ao) => ao.sellerId.toString() === returnReq.sellerId.toString(),
      );

      let updateData = {
        status,
        ...(sellerNote && { sellerNote }),
      };

      if (order && authOrder) {
        const calculated = await calculateReturnRefund(
          order,
          authOrder,
          authOrders,
          returnReq.products,
        );
        updateData.refundAmount = calculated.refundAmount;
        updateData.shippingFeeDeducted = calculated.shippingFeeDeducted;
        updateData.stripeFeeDeducted = calculated.stripeFeeDeducted;
      } else if (refundAmount !== undefined) {
        updateData.refundAmount = Number(refundAmount);
      }

      const updated = await returnModel.findByIdAndUpdate(returnId, updateData, {
        new: true,
      });

      responseReturn(res, 200, {
        returnRequest: updated,
        message: `Return request ${status}`,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };
}

module.exports = new returnController();
