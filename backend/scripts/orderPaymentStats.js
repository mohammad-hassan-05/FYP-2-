require("dotenv").config();
const mongoose = require("mongoose");
const customerOrder = require("../models/customerOrder");

(async () => {
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/ecommerce",
  );

  const paidStripe = await customerOrder.aggregate([
    { $match: { payment_status: "paid", paymentIntentId: { $exists: true, $ne: "" } } },
    { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$price" } } },
  ]);

  const paidAll = await customerOrder.aggregate([
    { $match: { payment_status: "paid" } },
    { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$price" } } },
  ]);

  const cod = await customerOrder.aggregate([
    { $match: { payment_status: "cod" } },
    { $group: { _id: null, count: { $sum: 1 }, total: { $sum: "$price" } } },
  ]);

  const unpaid = await customerOrder.countDocuments({ payment_status: "unpaid" });

  const recentPaid = await customerOrder
    .find({ payment_status: "paid", paymentIntentId: { $exists: true, $ne: "" } })
    .sort({ createdAt: -1 })
    .limit(10)
    .select("price paymentIntentId platformFeeTotal createdAt")
    .lean();

  console.log(
    JSON.stringify(
      {
        stripePaidOrders: paidStripe[0] || { count: 0, total: 0 },
        allPaidOrders: paidAll[0] || { count: 0, total: 0 },
        codOrders: cod[0] || { count: 0, total: 0 },
        unpaidOrders: unpaid,
        recentStripePaidOrders: recentPaid,
        stripeBalanceNote:
          "Stripe balance ~= successful charges minus Stripe fees minus refunds. App wallet logs every confirmed order including COD.",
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
