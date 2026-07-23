const { Schema, model } = require("mongoose");

const returnSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "customerOrders", required: true },
    customerId: { type: Schema.Types.ObjectId, ref: "customers", required: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "sellers", required: true },
    products: { type: Array, required: true },
    lineKeys: { type: [String], default: [] },
    reason: {
      type: String,
      enum: [
        "damaged_item",
        "wrong_item",
        "not_as_described",
        "missing_parts",
        "changed_mind",
        "other",
      ],
      required: true,
    },
    description: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "refunded"],
      default: "pending",
    },
    refundAmount: { type: Number, default: 0 },
    shippingFeeDeducted: { type: Number, default: 0 },
    stripeFeeDeducted: { type: Number, default: 0 },
    sellerSaleReversed: { type: Number, default: 0 },
    walletAdjusted: { type: Boolean, default: false },
    sellerNote: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = model("returns", returnSchema);
