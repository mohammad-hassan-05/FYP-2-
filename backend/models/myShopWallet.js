const { Schema, model } = require("mongoose");

const myShopWalletSchema = new Schema(
  {
    orderId: {
      type: String,
      default: "",
      index: true,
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
  },
  { timestamps: true },
);

module.exports = model("myShopWallets", myShopWalletSchema);
