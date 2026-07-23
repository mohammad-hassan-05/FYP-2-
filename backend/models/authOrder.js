const { Schema, model } = require("mongoose");

const authSchema = new Schema(
  {
    orderId: {
      type: Schema.ObjectId,
      required: true,
    },
    sellerId: {
      type: Schema.ObjectId,
      required: true,
    },
    products: {
      type: Array,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    payment_status: {
      type: String,
      required: true,
    },
    shippingInfo: {
      type: String,
      required: true,
    },
    delivery_status: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    stripeTransferId: {
      type: String,
      default: "",
    },
    stripeTransferAmount: {
      type: Number,
      default: 0,
    },
    stripeTransferReversed: {
      type: Number,
      default: 0,
    },
    platformFee: {
      type: Number,
      default: 0,
    },
    paymentIntentId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

module.exports = model("authorOrders", authSchema);
