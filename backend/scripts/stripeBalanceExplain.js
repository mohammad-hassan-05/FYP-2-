require("dotenv").config();
const mongoose = require("mongoose");
const authOrder = require("../models/authOrder");
const myShopWallet = require("../models/myShopWallet");
const returnModel = require("../models/returnModel");

(async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce",
  );

  const transfers = await authOrder.aggregate([
    { $match: { stripeTransferId: { $exists: true, $ne: "" } } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        transferred: { $sum: "$stripeTransferAmount" },
      },
    },
  ]);

  const walletEntries = await myShopWallet.find().sort({ createdAt: -1 }).lean();
  const refunds = await returnModel.aggregate([
    { $match: { status: "refunded" } },
    { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$refundAmount" } } },
  ]);

  console.log(
    JSON.stringify(
      {
        connectTransfersInDb: transfers[0] || { count: 0, transferred: 0 },
        walletEntryCount: walletEntries.length,
        walletEntries: walletEntries.map((w) => ({
          amount: w.amount,
          month: w.month,
          year: w.year,
          createdAt: w.createdAt,
        })),
        refunds: refunds[0] || { count: 0, total: 0 },
        explanation: {
          appWallet: "Internal MongoDB ledger - not Stripe cash",
          stripeBalance: "Real money in Stripe account after charges, fees, transfers, refunds",
        },
      },
      null,
      2,
    ),
  );

  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
