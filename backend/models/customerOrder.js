const { Schema, model } = require("mongoose");

const customerOrder = new Schema(
  {
    customerId: {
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
      type: Object,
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
    shipping_fee: {
      type: Number,
      default: 0,
    },
    paymentIntentId: {
      type: String,
      default: "",
    },
    paymentIntentIds: {
      type: [String],
      default: [],
    },
    platformFeeTotal: {
      type: Number,
      default: 0,
    },
    confirmationEmailSentAt: {
      type: Date,
    },
    refunded: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

module.exports = model("customerOrders", customerOrder);
