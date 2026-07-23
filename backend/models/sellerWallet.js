const { Schema, model } = require("mongoose");

const sellerWalletSchema = new Schema(
  {
    sellerId: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    month: {
      type: Number,
      required: true,
    },
    year: {
      type: Number,
      required: true,
    },
    stripePaid: {
      type: Boolean,
      default: false,
    },
    authOrderId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

module.exports = model("sellerWallets", sellerWalletSchema);
