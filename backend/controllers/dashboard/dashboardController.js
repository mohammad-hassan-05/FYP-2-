const { responseReturn } = require("../../utiles/response");
const myShopWallet = require("../../models/myShopWallet");
const productModel = require("../../models/productModel");
const customerOrder = require("../../models/customerOrder");
const sellerModel = require("../../models/sellerModel");
const adminSellerMessage = require("../../models/chat/adminSellerMessage");
const sellerWallet = require("../../models/sellerWallet");
const authOrder = require("../../models/authOrder");
const sellerCustomerMessage = require("../../models/chat/sellerCustomerMessage");
const {
  mongo: { ObjectId },
} = require("mongoose");

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const PAID_STATUSES = ["paid", "cod"];

const roundMoney = (value) => Math.round(Number(value || 0) * 100) / 100;

const getLast12Months = () => {
  const now = new Date();
  const months = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      label: MONTH_NAMES[d.getMonth()],
    });
  }
  return months;
};

const buildMonthlyArray = (rawData, months, valueKey = "count") => {
  const moneyKeys = new Set(["revenue", "commission"]);
  return months.map(({ month, year }) => {
    const found = rawData.find(
      (row) => row._id.month === month && row._id.year === year,
    );
    const value = found ? Number(found[valueKey] || 0) : 0;
    return moneyKeys.has(valueKey) ? roundMoney(value) : value;
  });
};

const sumWalletTotal = async (Model, match = {}) => {
  const pipeline = [{ $group: { _id: null, totalAmount: { $sum: "$amount" } } }];
  if (Object.keys(match).length) {
    pipeline.unshift({ $match: match });
  }
  const result = await Model.aggregate(pipeline);
  return roundMoney(result[0]?.totalAmount || 0);
};

const aggregateWalletRevenueByMonth = async (Model, startDate, match = {}) => {
  return Model.aggregate([
    { $match: { ...match, createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: {
          month: { $month: "$createdAt" },
          year: { $year: "$createdAt" },
        },
        revenue: { $sum: "$amount" },
      },
    },
  ]);
};

const aggregatePaidOrderCountByMonth = async (Model, startDate, match = {}) => {
  return Model.aggregate([
    {
      $match: {
        ...match,
        createdAt: { $gte: startDate },
        payment_status: { $in: PAID_STATUSES },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: "$createdAt" },
          year: { $year: "$createdAt" },
        },
        count: { $sum: 1 },
      },
    },
  ]);
};

const aggregatePlatformCommissionByMonth = async (startDate) => {
  return authOrder.aggregate([
    {
      $match: {
        payment_status: { $in: PAID_STATUSES },
        updatedAt: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: "$updatedAt" },
          year: { $year: "$updatedAt" },
        },
        commission: { $sum: { $ifNull: ["$platformFee", 0] } },
      },
    },
  ]);
};

const sumPlatformCommissionTotal = async () => {
  const result = await authOrder.aggregate([
    { $match: { payment_status: { $in: PAID_STATUSES } } },
    {
      $group: {
        _id: null,
        total: { $sum: { $ifNull: ["$platformFee", 0] } },
      },
    },
  ]);

  return roundMoney(result[0]?.total || 0);
};

class dashboardController {
  get_admin_dashboard_data = async (req, res) => {
    try {
      const totalSale = await sumWalletTotal(myShopWallet);
      const totalPlatformCommission = await sumPlatformCommissionTotal();
      const totalProduct = await productModel.find({}).countDocuments();
      const totalOrder = await customerOrder.find({}).countDocuments();
      const totalSeller = await sellerModel.find({}).countDocuments();
      const messages = await adminSellerMessage.find({}).limit(3);
      const recentOrders = await customerOrder.find({}).limit(5);

      const months = getLast12Months();
      const startDate = new Date(months[0].year, months[0].month - 1, 1);

      const [monthlyWalletRevenue, monthlyPaidOrders, monthlySellers, monthlyCommission] =
        await Promise.all([
          aggregateWalletRevenueByMonth(myShopWallet, startDate),
          aggregatePaidOrderCountByMonth(customerOrder, startDate),
          sellerModel.aggregate([
            { $match: { createdAt: { $gte: startDate } } },
            {
              $group: {
                _id: {
                  month: { $month: "$createdAt" },
                  year: { $year: "$createdAt" },
                },
                count: { $sum: 1 },
              },
            },
          ]),
          aggregatePlatformCommissionByMonth(startDate),
        ]);

      const chartData = {
        months: months.map((m) => m.label),
        orders: buildMonthlyArray(monthlyPaidOrders, months, "count"),
        revenue: buildMonthlyArray(monthlyWalletRevenue, months, "revenue"),
        commission: buildMonthlyArray(monthlyCommission, months, "commission"),
        sellers: buildMonthlyArray(monthlySellers, months, "count"),
      };

      responseReturn(res, 200, {
        totalProduct,
        totalOrder,
        totalSeller,
        messages,
        recentOrders,
        totalSale,
        totalPlatformCommission,
        chartData,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { message: "Internal Server Error" });
    }
  };

  get_seller_dashboard_data = async (req, res) => {
    const { id } = req;
    try {
      const totalSale = await sumWalletTotal(sellerWallet, { sellerId: id });
      const totalProduct = await productModel
        .find({ sellerId: new ObjectId(id) })
        .countDocuments();

      const totalOrder = await authOrder
        .find({ sellerId: new ObjectId(id) })
        .countDocuments();

      const totalPendingOrder = await authOrder
        .find({
          $and: [
            { sellerId: { $eq: new ObjectId(id) } },
            { delivery_status: { $eq: "pending" } },
          ],
        })
        .countDocuments();

      const messages = await sellerCustomerMessage
        .find({
          $or: [{ senderId: { $eq: id } }, { receverId: { $eq: id } }],
        })
        .limit(3);

      const recentOrders = await authOrder
        .find({ sellerId: new ObjectId(id) })
        .limit(5);

      const months = getLast12Months();
      const startDate = new Date(months[0].year, months[0].month - 1, 1);

      const [monthlyWalletRevenue, monthlyPaidOrders] = await Promise.all([
        aggregateWalletRevenueByMonth(sellerWallet, startDate, {
          sellerId: id,
        }),
        aggregatePaidOrderCountByMonth(authOrder, startDate, {
          sellerId: new ObjectId(id),
        }),
      ]);

      const chartData = {
        months: months.map((m) => m.label),
        orders: buildMonthlyArray(monthlyPaidOrders, months, "count"),
        revenue: buildMonthlyArray(monthlyWalletRevenue, months, "revenue"),
      };

      responseReturn(res, 200, {
        totalProduct,
        totalOrder,
        totalPendingOrder,
        messages,
        recentOrders,
        totalSale,
        chartData,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { message: "Internal Server Error" });
    }
  };
}

module.exports = new dashboardController();
