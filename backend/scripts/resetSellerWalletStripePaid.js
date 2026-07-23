/**
 * One-time fix: older orders set stripePaid:true when buyer paid via Stripe,
 * even though no Connect transfer happened. Withdrawals now use withdrowRequest
 * totals instead; this keeps legacy rows consistent.
 *
 * Usage (from backend/): node scripts/resetSellerWalletStripePaid.js
 */
require("dotenv").config();
const mongoose = require("mongoose");
const sellerWallet = require("../models/sellerWallet");

const run = async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce",
  );
  const result = await sellerWallet.updateMany(
    { stripePaid: true },
    { $set: { stripePaid: false } },
  );
  console.log(
    `Updated ${result.modifiedCount} sellerWallet row(s) (matched ${result.matchedCount}).`,
  );
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
