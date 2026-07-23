/**
 * Backfill negative wallet rows for refunds processed before walletAdjusted tracking.
 * Run once from backend/: node scripts/backfillLegacyRefundWallets.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const moment = require("moment");
const returnModel = require("../models/returnModel");
const authOrderModel = require("../models/authOrder");
const myShopWallet = require("../models/myShopWallet");
const sellerWallet = require("../models/sellerWallet");

const run = async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce",
  );

  const legacyReturns = await returnModel.find({
    status: "refunded",
    walletAdjusted: { $ne: true },
  });

  if (!legacyReturns.length) {
    console.log("No legacy refunds to backfill.");
    await mongoose.disconnect();
    return;
  }

  for (const ret of legacyReturns) {
    const refundAmount = Number(ret.refundAmount) || 0;
    if (refundAmount <= 0) {
      console.log(`Skip return ${ret._id}: invalid refund amount`);
      continue;
    }

    let sellerReversal = Number(ret.sellerSaleReversed) || 0;
    if (sellerReversal <= 0) {
      const authOrder = await authOrderModel.findOne({
        orderId: ret.orderId,
        sellerId: ret.sellerId,
      });
      sellerReversal = authOrder ? Number(authOrder.price) : refundAmount;
    }

    const stamp = moment(ret.updatedAt || ret.createdAt || Date.now()).format(
      "l",
    );
    const splitTime = stamp.split("/");

    await myShopWallet.create({
      amount: -refundAmount,
      month: Number(splitTime[0]),
      year: Number(splitTime[2]),
    });

    await sellerWallet.create({
      sellerId: ret.sellerId.toString(),
      amount: -sellerReversal,
      month: Number(splitTime[0]),
      year: Number(splitTime[2]),
      authOrderId: "",
      stripePaid: false,
    });

    await returnModel.findByIdAndUpdate(ret._id, {
      walletAdjusted: true,
      sellerSaleReversed: sellerReversal,
    });

    console.log(
      `Backfilled return ${ret._id}: admin -$${refundAmount}, seller -$${sellerReversal}`,
    );
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
