require("dotenv").config();
const mongoose = require("mongoose");
const myShopWallet = require("../models/myShopWallet");
const sellerWallet = require("../models/sellerWallet");
const sellerModel = require("../models/sellerModel");

(async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce",
  );

  const platform = await myShopWallet.aggregate([
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  const platformTotal = platform[0]?.total || 0;

  const sellers = await sellerWallet.aggregate([
    { $group: { _id: "$sellerId", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);

  const sellerDocs = await sellerModel.find({}, "name email shopInfo").lean();
  const sellerMap = Object.fromEntries(
    sellerDocs.map((s) => [s._id.toString(), s]),
  );

  let sellerGrandTotal = 0;
  const breakdown = sellers.map((row) => {
    sellerGrandTotal += row.total;
    const s = sellerMap[row._id] || {};
    return {
      sellerId: row._id,
      name: s.name || s.shopInfo?.shopName || "Unknown",
      total: Math.round(row.total * 100) / 100,
    };
  });

  console.log(
    JSON.stringify(
      {
        platformWalletTotal: Math.round(platformTotal * 100) / 100,
        allSellersWalletTotal: Math.round(sellerGrandTotal * 100) / 100,
        sellerBreakdown: breakdown,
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
