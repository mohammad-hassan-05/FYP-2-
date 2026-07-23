const authOrderModel = require("../../models/authOrder");
const customerOrder = require("../../models/customerOrder");
const customerModel = require("../../models/customerModel");
const moment = require("moment");
const cardModel = require("../../models/cardModel");
const { responseReturn } = require("../../utiles/response");
const {
  mongo: { ObjectId },
} = require("mongoose");
const myShopWallet = require("../../models/myShopWallet");
const { sendOrderConfirmationEmail } = require("../../utiles/emailService");
const { emitToSeller, emitToCustomer, emitToAdmin } = require("../../utiles/socketManager");
const couponController = require("../dashboard/couponController");
const {
  getProductSubtotal,
  resolveShippingFee,
} = require("../../utiles/refundCalculator");
const {
  productHasCustomization,
  buildOrderProductLine,
  calculateProductsSubtotal,
  assignOrderLineKeys,
  getLineUnitPrice,
  getLineKey,
  resolveLineKey,
  getLineCustomerTotal,
} = require("../../utiles/customizationHelper");
const {
  createOrderPaymentIntents,
} = require("../../utiles/stripePaymentHelper");
const { finalizeStripePaidOrder } = require("../../utiles/orderPaymentService");
const { getOrCreateStripeCustomer } = require("../../utiles/stripeCustomerHelper");
const {
  getPaymentReturnUrl,
  getPaymentCancelUrl,
} = require("../../utiles/stripePaymentUrlHelper");
const { creditWalletsForOrder } = require("../../utiles/sellerWalletHelper");
const returnModel = require("../../models/returnModel");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
class orderController {
  paymentCheck = async (id) => {
    try {
      const order = await customerOrder.findById(id);
      if (order && order.payment_status === "unpaid") {
        await customerOrder.findByIdAndUpdate(id, {
          delivery_status: "cancelled",
        });
        await authOrderModel.updateMany(
          {
            orderId: id,
          },
          {
            delivery_status: "cancelled",
          },
        );
      }
      return true;
    } catch (error) {
      console.log(error);
    }
  };

  // end method
  place_order = async (req, res) => {
    const { price, products, shipping_fee, shippingInfo, userId, couponCode } = req.body;
    let authorOrderData = [];
    let cardId = [];
    const tempDate = moment(Date.now()).format("LLL");
    let customerOrderProduct = [];

    const computedSubtotal = calculateProductsSubtotal(products);
    if (!couponCode && Math.abs(computedSubtotal - Number(price)) > 0.5) {
      return responseReturn(res, 400, {
        error: "Order total does not match product prices",
      });
    }
    if (couponCode && Number(price) > computedSubtotal + 0.5) {
      return responseReturn(res, 400, {
        error: "Invalid discounted order total",
      });
    }

    for (let i = 0; i < products.length; i++) {
      const pro = products[i].products;
      for (let j = 0; j < pro.length; j++) {
        customerOrderProduct.push(buildOrderProductLine(pro[j]));
        if (pro[j]._id) {
          cardId.push(pro[j]._id);
        }
      }
    }
    customerOrderProduct = assignOrderLineKeys(customerOrderProduct);
    try {
      const order = await customerOrder.create({
        customerId: userId,
        shippingInfo,
        products: customerOrderProduct,
        price: price + shipping_fee,
        shipping_fee: shipping_fee || 0,
        payment_status: "unpaid",
        delivery_status: "pending",
        date: tempDate,
      });
      if (couponCode) {
        await couponController.increment_coupon_usage(couponCode);
      }
      for (let i = 0; i < products.length; i++) {
        const pro = products[i].products;
        const pri = products[i].price;
        const sellerId = products[i].sellerId;
        const storePor = customerOrderProduct.filter(
          (line) => line.sellerId?.toString() === sellerId.toString(),
        );

        authorOrderData.push({
          orderId: order.id,
          sellerId,
          products: storePor,
          price: pri,
          payment_status: "unpaid",
          shippingInfo: "Easy Main Warehouse",
          delivery_status: "pending",
          date: tempDate,
        });
      }

      await authOrderModel.insertMany(authorOrderData);
      for (let k = 0; k < cardId.length; k++) {
        await cardModel.findByIdAndDelete(cardId[k]);
      }

      // Notify each seller about their new order
      for (let i = 0; i < authorOrderData.length; i++) {
        emitToSeller(authorOrderData[i].sellerId.toString(), "new_order_notification", {
          id: `${Date.now()}_${i}`,
          type: "new_order",
          title: "New Order!",
          message: `You have a new order worth $${authorOrderData[i].price}`,
          orderId: order.id,
          time: new Date().toISOString(),
          read: false,
        });
      }
      // Notify admin
      emitToAdmin("new_order_notification", {
        id: Date.now().toString(),
        type: "new_order",
        title: "New Order!",
        message: `New order placed worth $${price + shipping_fee}`,
        orderId: order.id,
        time: new Date().toISOString(),
        read: false,
      });

      responseReturn(res, 200, {
        message: "Order Placed Success",
        orderId: order.id,
      });
    } catch (error) {
      console.log(error.message);
    }
  };

  // End Method
  get_customer_dashboard_data = async (req, res) => {
    const { userId } = req.params;

    try {
      const recentOrders = await customerOrder
        .find({
          customerId: new ObjectId(userId),
        })
        .limit(5);
      const pendingOrder = await customerOrder
        .find({
          customerId: new ObjectId(userId),
          delivery_status: "pending",
        })
        .countDocuments();
      const totalOrder = await customerOrder
        .find({
          customerId: new ObjectId(userId),
        })
        .countDocuments();
      const cancelledOrder = await customerOrder
        .find({
          customerId: new ObjectId(userId),
          delivery_status: "cancelled",
        })
        .countDocuments();
      responseReturn(res, 200, {
        recentOrders,
        pendingOrder,
        totalOrder,
        cancelledOrder,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  get_orders = async (req, res) => {
    const { customerId, status } = req.params;

    try {
      let orders = [];
      if (status !== "all") {
        orders = await customerOrder.find({
          customerId: new ObjectId(customerId),
          delivery_status: status,
        });
      } else {
        orders = await customerOrder.find({
          customerId: new ObjectId(customerId),
        });
      }
      responseReturn(res, 200, {
        orders,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  get_order_details = async (req, res) => {
    const { orderId } = req.params;

    try {
      const order = await customerOrder.findById(orderId);
      if (!order) {
        return responseReturn(res, 404, { error: "Order not found" });
      }

      const authOrders = await authOrderModel.find({ orderId: order._id });
      const productSubtotal = getProductSubtotal(authOrders);
      const shipping_fee = resolveShippingFee(order, authOrders);

      const customerProductSubtotal = (order.products || []).reduce(
        (sum, line) => sum + getLineCustomerTotal(line),
        0,
      );

      const existingReturns = await returnModel.find({
        orderId: order._id,
        customerId: order.customerId,
        status: { $in: ["pending", "approved", "refunded"] },
      });
      const returnedLineKeys = new Set();
      for (const row of existingReturns) {
        if (row.lineKeys?.length) {
          for (const key of row.lineKeys) returnedLineKeys.add(key);
          continue;
        }
        for (const product of row.products || []) {
          if (product.orderLineKey) {
            returnedLineKeys.add(String(product.orderLineKey));
          } else {
            returnedLineKeys.add(getLineKey(product));
          }
        }
      }

      const returnableLines = (order.products || []).map((line, index) => {
        const lineKey = resolveLineKey(line, index);
        return {
          lineKey,
          name: line.name,
          images: line.images,
          quantity: line.quantity,
          unitPrice: getLineUnitPrice(line),
          lineTotal: getLineCustomerTotal(line),
          sellerId: line.sellerId,
          shopName: line.shopName,
          customizations: line.customizations || [],
          customizationCost: line.customizationCost || 0,
          buyerCustomRequest: line.buyerCustomRequest || "",
          alreadyReturned: returnedLineKeys.has(lineKey),
        };
      });

      responseReturn(res, 200, {
        order: {
          ...order.toObject(),
          shipping_fee,
          productSubtotal,
          customerProductSubtotal,
          returnableLines,
        },
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  get_admin_orders = async (req, res) => {
    let { page, searchValue, parPage } = req.query;
    page = parseInt(page);
    parPage = parseInt(parPage);

    const skipPage = parPage * (page - 1);

    try {
      if (searchValue) {
      } else {
        const orders = await customerOrder
          .aggregate([
            {
              $lookup: {
                from: "authororders",
                localField: "_id",
                foreignField: "orderId",
                as: "suborder",
              },
            },
          ])
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });

        const totalOrder = await customerOrder.aggregate([
          {
            $lookup: {
              from: "authororders",
              localField: "_id",
              foreignField: "orderId",
              as: "suborder",
            },
          },
        ]);

        responseReturn(res, 200, { orders, totalOrder: totalOrder.length });
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  get_admin_order = async (req, res) => {
    const { orderId } = req.params;
    try {
      const order = await customerOrder.aggregate([
        {
          $match: { _id: new ObjectId(orderId) },
        },
        {
          $lookup: {
            from: "authororders",
            localField: "_id",
            foreignField: "orderId",
            as: "suborder",
          },
        },
      ]);
      responseReturn(res, 200, { order: order[0] });
    } catch (error) {
      console.log("get admin order details" + error.message);
    }
  };
  // End Method
  admin_order_status_update = async (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    try {
      const order = await customerOrder.findByIdAndUpdate(
        orderId,
        { delivery_status: status },
        { new: true },
      );

      // Notify the customer
      if (order) {
        emitToCustomer(order.customerId.toString(), "order_status_notification", {
          id: Date.now().toString(),
          type: "order_status",
          title: "Order Status Updated",
          message: `Your order status has been updated to: ${status}`,
          orderId,
          status,
          time: new Date().toISOString(),
          read: false,
        });
      }

      responseReturn(res, 200, { message: "order Status change success" });
    } catch (error) {
      console.log("get admin status error" + error.message);
      responseReturn(res, 500, { message: "internal server error" });
    }
  };
  // End Method
  get_seller_orders = async (req, res) => {
    const { sellerId } = req.params;
    let { page, searchValue, parPage } = req.query;
    page = parseInt(page);
    parPage = parseInt(parPage);

    if (req.id.toString() !== sellerId.toString()) {
      return responseReturn(res, 403, { error: "Access denied" });
    }

    const skipPage = parPage * (page - 1);

    try {
      if (searchValue) {
      } else {
        const orders = await authOrderModel
          .find({
            sellerId,
          })
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });
        const totalOrder = await authOrderModel
          .find({
            sellerId,
          })
          .countDocuments();
        responseReturn(res, 200, { orders, totalOrder });
      }
    } catch (error) {
      console.log("get seller Order error" + error.message);
      responseReturn(res, 500, { message: "internal server error" });
    }
  };
  // End Method
  get_seller_order = async (req, res) => {
    const { orderId } = req.params;

    try {
      const order = await authOrderModel.findById(orderId);
      if (!order) {
        return responseReturn(res, 404, { error: "Order not found" });
      }
      if (order.sellerId.toString() !== req.id.toString()) {
        return responseReturn(res, 403, { error: "Access denied" });
      }

      const parentOrder = await customerOrder.findById(order.orderId);
      const orderPayload = order.toObject();
      if (parentOrder?.shippingInfo) {
        orderPayload.shippingInfo = parentOrder.shippingInfo;
      }

      responseReturn(res, 200, { order: orderPayload });
    } catch (error) {
      console.log("get seller details error" + error.message);
      responseReturn(res, 500, { message: "internal server error" });
    }
  };

  get_seller_customization_orders = async (req, res) => {
    const { sellerId } = req.params;
    let { page = 1, parPage = 10 } = req.query;
    page = parseInt(page) || 1;
    parPage = parseInt(parPage) || 10;

    if (req.id.toString() !== sellerId.toString()) {
      return responseReturn(res, 403, { error: "Access denied" });
    }

    try {
      const allOrders = await authOrderModel
        .find({
          sellerId,
          payment_status: { $in: ["paid", "cod"] },
          delivery_status: { $ne: "cancelled" },
        })
        .sort({ createdAt: -1 });

      const filtered = [];
      for (const authOrder of allOrders) {
        const customProducts = (authOrder.products || []).filter(
          productHasCustomization,
        );
        if (!customProducts.length) continue;

        const parentOrder = await customerOrder.findById(authOrder.orderId);
        let buyerName = "Customer";
        if (parentOrder?.customerId) {
          const buyer = await customerModel.findById(parentOrder.customerId);
          if (buyer?.name) buyerName = buyer.name;
        }

        const customerSubtotal = customProducts.reduce(
          (sum, p) => sum + getLineUnitPrice(p) * (p.quantity || 1),
          0,
        );

        filtered.push({
          _id: authOrder._id,
          orderId: authOrder.orderId,
          price: authOrder.price,
          customerSubtotal,
          payment_status: authOrder.payment_status,
          delivery_status: authOrder.delivery_status,
          date: authOrder.date,
          buyerName,
          shippingInfo: parentOrder?.shippingInfo || {},
          products: customProducts,
        });
      }

      const totalOrder = filtered.length;
      const skipPage = parPage * (page - 1);
      const orders = filtered.slice(skipPage, skipPage + parPage);

      responseReturn(res, 200, { orders, totalOrder });
    } catch (error) {
      console.log("get seller customization orders error" + error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };
  // End Method
  seller_order_status_update = async (req, res) => {
    const { orderId } = req.params;
    const { status } = req.body;

    try {
      const existingOrder = await authOrderModel.findById(orderId);
      if (!existingOrder) {
        return responseReturn(res, 404, { error: "Order not found" });
      }
      if (existingOrder.sellerId.toString() !== req.id.toString()) {
        return responseReturn(res, 403, { error: "Access denied" });
      }

      const authOrd = await authOrderModel.findByIdAndUpdate(
        orderId,
        { delivery_status: status },
        { new: true },
      );

      if (authOrd) {
        // Also update the parent customerOrder so the buyer sees the new status
        await customerOrder.findByIdAndUpdate(authOrd.orderId, {
          delivery_status: status,
        });

        // Notify the buyer in real time via socket
        try {
          const parentOrder = await customerOrder.findById(authOrd.orderId);
          if (parentOrder) {
            emitToCustomer(parentOrder.customerId.toString(), "order_status_notification", {
              id: Date.now().toString(),
              type: "order_status",
              title: "Order Status Updated",
              message: `Your order status has been updated to: ${status}`,
              orderId: authOrd.orderId.toString(),
              status,
              time: new Date().toISOString(),
              read: false,
            });
          }
        } catch (emitErr) {
          console.log("Notification emit failed:", emitErr.message);
        }
      }

      responseReturn(res, 200, {
        message: "order status updated successfully",
      });
    } catch (error) {
      console.log("get seller Order error" + error.message);
      responseReturn(res, 500, { message: "internal server error" });
    }
  };
  // End Method
  create_payment = async (req, res) => {
    const { orderId } = req.body;
    const customerId = req.id;

    try {
      if (!orderId) {
        return responseReturn(res, 400, { error: "Order id is required" });
      }

      const order = await customerOrder.findById(orderId);
      if (!order) {
        return responseReturn(res, 404, { error: "Order not found" });
      }
      if (order.customerId.toString() !== customerId.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      if (order.payment_status === "paid" || order.payment_status === "cod") {
        return responseReturn(res, 400, { error: "Order is already paid" });
      }
      if (order.delivery_status === "cancelled") {
        return responseReturn(res, 400, { error: "Order was cancelled" });
      }

      const amount = Number(order.price);
      if (!amount || amount <= 0) {
        return responseReturn(res, 400, { error: "Invalid order amount" });
      }

      const authOrders = await authOrderModel.find({
        orderId: new ObjectId(orderId),
      });
      if (!authOrders.length) {
        return responseReturn(res, 404, { error: "Seller orders not found" });
      }

      const stripeCustomerId = await getOrCreateStripeCustomer(order.customerId);

      if (order.paymentIntentIds?.length) {
        for (const piId of order.paymentIntentIds) {
          try {
            const existingPi = await stripe.paymentIntents.retrieve(piId);
            if (
              existingPi.status !== "succeeded" &&
              existingPi.status !== "canceled"
            ) {
              await stripe.paymentIntents.cancel(piId);
            }
          } catch (cancelErr) {
            console.log("Cancel old payment intent:", cancelErr.message);
          }
        }
      }

      const { paymentIntents, splits } = await createOrderPaymentIntents(
        order,
        authOrders,
        stripeCustomerId,
      );

      if (!paymentIntents.length) {
        return responseReturn(res, 400, {
          error: "Could not initialize payment for this order",
        });
      }

      const platformFeeTotal = splits.reduce(
        (sum, row) => sum + Number(row.platformFee || 0),
        0,
      );
      const paymentIntentIds = paymentIntents.map((row) => row.id);
      const primary = paymentIntents[0];

      await customerOrder.findByIdAndUpdate(orderId, {
        paymentIntentId: primary.id,
        paymentIntentIds,
        platformFeeTotal,
      });

      responseReturn(res, 200, {
        clientSecret: primary.clientSecret,
        amount,
        paymentIntents: paymentIntents.map((row) => ({
          id: row.id,
          clientSecret: row.clientSecret,
          amount: row.amount,
          platformFee: row.platformFee,
          shopName: row.shopName,
          step: row.step,
          totalSteps: row.totalSteps,
        })),
        totalSteps: paymentIntents.length,
        currentStep: 1,
        platformFeeTotal,
        returnUrl: getPaymentReturnUrl(orderId),
        cancelUrl: getPaymentCancelUrl(orderId),
      });
    } catch (error) {
      console.log(error.message);
      const statusCode =
        error.code === "SELLER_CONNECT_REQUIRED" ||
        error.code === "SELLER_CONNECT_NOT_READY" ||
        error.code === "INVALID_PLATFORM_FEE"
          ? 400
          : 500;
      responseReturn(res, statusCode, {
        error: error.message || "Payment initialization failed",
        code: error.code,
      });
    }
  };
  // End Method
  order_confirm = async (req, res) => {
    const { orderId } = req.params;
    const customerId = req.id;

    try {
      const cuOrder = await customerOrder.findById(orderId);
      if (!cuOrder) {
        return responseReturn(res, 404, { error: "Order not found" });
      }

      if (cuOrder.customerId.toString() !== customerId.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }

      const result = await finalizeStripePaidOrder({
        orderId,
        paymentIntentId: cuOrder.paymentIntentId,
        source: "client_confirm",
      });

      if (!result.ok) {
        const statusCode =
          result.code === "NOT_FOUND"
            ? 404
            : result.code === "CANCELLED" ||
                result.code === "NO_PI" ||
                result.code === "PI_MISMATCH" ||
                result.code === "AMOUNT_MISMATCH" ||
                result.code === "METADATA_MISMATCH" ||
                result.code === "PI_NOT_SUCCEEDED"
              ? 400
              : result.code === "PARTIAL_PAYMENT"
                ? 400
                : 500;

        return responseReturn(res, statusCode, {
          error: result.error,
          partial: Boolean(result.partial),
          completed: result.completed,
          total: result.total,
        });
      }

      if (result.processing) {
        return responseReturn(res, 200, {
          message:
            result.message ||
            "Payment is still processing. Please wait a moment and refresh.",
          processing: true,
        });
      }

      responseReturn(res, 200, {
        message: "success",
        alreadyPaid: Boolean(result.alreadyPaid),
        platformFeeTotal: result.platformFeeTotal,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: error.message });
    }
  };

  cancel_order = async (req, res) => {
    const { orderId } = req.params;
    const customerId = req.id;

    try {
      const order = await customerOrder.findById(orderId);
      if (!order) {
        return responseReturn(res, 404, { error: "Order not found" });
      }
      if (order.customerId.toString() !== customerId.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      if (order.delivery_status !== "pending") {
        return responseReturn(res, 400, {
          error: "Only pending orders can be cancelled",
        });
      }
      if (order.delivery_status === "cancelled") {
        return responseReturn(res, 400, { error: "Order is already cancelled" });
      }

      await customerOrder.findByIdAndUpdate(orderId, {
        delivery_status: "cancelled",
      });
      await authOrderModel.updateMany(
        { orderId: new ObjectId(orderId) },
        { delivery_status: "cancelled" },
      );

      responseReturn(res, 200, { message: "Order cancelled successfully" });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
  // End Method

  confirm_cod_order = async (req, res) => {
    const { orderId } = req.params;
    const customerId = req.id;

    try {
      const order = await customerOrder.findById(orderId);
      if (!order) {
        return responseReturn(res, 404, { error: "Order not found" });
      }
      if (order.customerId.toString() !== customerId.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      if (order.payment_status !== "unpaid") {
        return responseReturn(res, 400, { error: "Order already processed" });
      }

      await customerOrder.findByIdAndUpdate(orderId, {
        payment_status: "cod",
      });

      await authOrderModel.updateMany(
        { orderId: new ObjectId(orderId) },
        {
          payment_status: "cod",
          delivery_status: "pending",
        },
      );

      const auOrder = await authOrderModel.find({
        orderId: new ObjectId(orderId),
      });
      const platformFeeTotal = await creditWalletsForOrder(order, auOrder);

      await customerOrder.findByIdAndUpdate(orderId, {
        platformFeeTotal,
      });

      try {
        const customer = await customerModel.findById(order.customerId);
        if (customer && customer.email) {
          await sendOrderConfirmationEmail(customer.email, customer.name, {
            ...order.toObject(),
            payment_status: "cod",
          });
        }
      } catch (emailError) {
        console.log("COD order email failed:", emailError.message);
      }

      responseReturn(res, 200, {
        message: "Cash on delivery order confirmed",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
}

module.exports = new orderController();
