const { Schema, model } = require("mongoose");

const stripeWebhookEventSchema = new Schema(
  {
    stripeEventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
    },
    paymentIntentId: {
      type: String,
      default: "",
    },
    orderId: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["processing", "processed", "failed"],
      default: "processing",
    },
    errorMessage: {
      type: String,
      default: "",
    },
    processedAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

module.exports = model("stripeWebhookEvents", stripeWebhookEventSchema);
