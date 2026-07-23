import React, { useEffect } from "react";
import { MdCurrencyExchange, MdProductionQuantityLimits } from "react-icons/md";
import { FaClipboardList, FaExclamationTriangle } from "react-icons/fa";
import { FaCartShopping } from "react-icons/fa6";
import Chart from "react-apexcharts";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { get_seller_dashboard_data } from "../../store/Reducers/dashboardReducer";
import { get_low_stock_products } from "../../store/Reducers/productReducer";
import moment from "moment";
import customer from "../../assets/demo.jpg";

const SellerDashboard = () => {
  const dispatch = useDispatch();
  const {
    totalSale,
    totalOrder,
    totalProduct,
    totalPendingOrder,
    recentOrder,
    recentMessage,
    chartData,
  } = useSelector((state) => state.dashboard);
  const { lowStockProducts, lowStockCount } = useSelector((state) => state.product);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(get_seller_dashboard_data());
    dispatch(get_low_stock_products());
  }, []);

  const chartOptions = {
    series: [
      { name: "Confirmed Orders", data: chartData.orders },
      { name: "Your Earnings ($)", data: chartData.revenue },
    ],
    options: {
      colors: ["#2d9e5f", "#145a30"],
      chart: {
        background: "transparent",
        foreColor: "#d0d2d6",
        toolbar: { show: false },
      },
      dataLabels: { enabled: false },
      stroke: { curve: "smooth", width: 2 },
      xaxis: {
        categories: chartData.months,
        labels: { style: { colors: "#d0d2d6" } },
      },
      yaxis: { labels: { style: { colors: "#d0d2d6" } } },
      legend: { position: "top", labels: { colors: "#d0d2d6" } },
      grid: { borderColor: "#2d9e5f33" },
      tooltip: { theme: "dark" },
      responsive: [
        {
          breakpoint: 565,
          options: {
            plotOptions: { bar: { horizontal: true } },
            chart: { height: "550px" },
          },
        },
      ],
    },
  };

  return (
    <div className="px-2 md:px-7 py-5">
      {/* STAT CARDS */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-7">
        <div className="flex justify-between items-center p-5 bg-[#fae8e8] rounded-md gap-3">
          <div className="flex flex-col justify-start items-start text-[#5c5a5a]">
            <h2 className="text-3xl font-bold">${totalSale}</h2>
            <span className="text-md font-medium">Total Earnings</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#fa0305] flex justify-center items-center text-xl">
            <MdCurrencyExchange className="text-[#fae8e8] shadow-lg" />
          </div>
        </div>

        <div className="flex justify-between items-center p-5 bg-[#fde2ff] rounded-md gap-3">
          <div className="flex flex-col justify-start items-start text-[#5c5a5a]">
            <h2 className="text-3xl font-bold">{totalProduct}</h2>
            <span className="text-md font-medium">Products</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#760077] flex justify-center items-center text-xl">
            <MdProductionQuantityLimits className="text-[#fae8e8] shadow-lg" />
          </div>
        </div>

        <div className="flex justify-between items-center p-5 bg-[#e9feea] rounded-md gap-3">
          <div className="flex flex-col justify-start items-start text-[#5c5a5a]">
            <h2 className="text-3xl font-bold">{totalOrder}</h2>
            <span className="text-md font-medium">Orders</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#1a6b3c] flex justify-center items-center text-xl">
            <FaCartShopping className="text-[#e9feea] shadow-lg" />
          </div>
        </div>

        <div className="flex justify-between items-center p-5 bg-[#f0faf4] rounded-md gap-3">
          <div className="flex flex-col justify-start items-start text-[#5c5a5a]">
            <h2 className="text-3xl font-bold">{totalPendingOrder}</h2>
            <span className="text-md font-medium">Pending Orders</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#1a6b3c] flex justify-center items-center text-xl">
            <FaClipboardList className="text-[#e9feea] shadow-lg" />
          </div>
        </div>
      </div>

      <div className="w-full flex flex-wrap mt-7">
        {/* CHART */}
        <div className="w-full lg:w-7/12 lg:pr-3">
          <div className="w-full bg-[#1a6b3c] p-4 rounded-md">
            <h2 className="text-white font-semibold text-sm mb-3">
              Last 12 Months — Confirmed Orders & Earnings
            </h2>
            <Chart
              options={chartOptions.options}
              series={chartOptions.series}
              type="bar"
              height={350}
            />
          </div>
        </div>

        {/* RECENT MESSAGES */}
        <div className="w-full lg:w-5/12 lg:pl-4 mt-6 lg:mt-0">
          <div className="w-full bg-[#1a6b3c] p-4 rounded-md text-white">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-lg text-white pb-3">
                Recent Customer Message
              </h2>
              <Link
                to="/seller/dashboard/chat-customer"
                className="font-semibold text-sm text-green-200"
              >
                View All
              </Link>
            </div>

            <div className="flex flex-col gap-2 pt-4">
              <ol className="relative border-l border-[#2d9e5f] ml-4">
                {recentMessage.map((m, i) => (
                  <li className="mb-4 ml-6" key={i}>
                    <div className="flex absolute -left-5 shadow-lg justify-center items-center w-10 h-10 p-[6px] bg-[#145a30] rounded-full z-10 border-2 border-[#2d9e5f]">
                      {m.senderId === userInfo._id ? (
                        <img className="w-full rounded-full h-full shadow-lg" src={userInfo.image} alt="" />
                      ) : (
                        <img className="w-full rounded-full h-full shadow-lg" src={customer} alt="" />
                      )}
                    </div>
                    <div className="p-3 bg-[#145a30] rounded-lg border border-[#2d9e5f] shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-semibold text-white">{m.senderName}</span>
                        <time className="text-xs text-green-200">
                          {moment(m.createdAt).startOf("hour").fromNow()}
                        </time>
                      </div>
                      <div className="p-2 text-xs bg-[#1a6b3c] rounded-lg border border-[#2d9e5f]">
                        {m.message}
                      </div>
                    </div>
                  </li>
                ))}
                {recentMessage.length === 0 && (
                  <li className="ml-6 text-sm text-green-200">No messages yet.</li>
                )}
              </ol>
            </div>
          </div>
        </div>
      </div>

      {/* LOW STOCK ALERT */}
      {lowStockCount > 0 && (
        <div className="w-full mt-6">
          <div className="flex items-center gap-2 mb-3">
            <FaExclamationTriangle className="text-yellow-500 text-lg" />
            <h2 className="font-semibold text-slate-700 text-base">
              Low Stock Alert
              <span className="ml-2 px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {lowStockCount} product{lowStockCount > 1 ? "s" : ""}
              </span>
            </h2>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2 bg-yellow-100 border-b border-yellow-200 flex justify-between items-center">
              <span className="text-yellow-800 text-xs font-semibold uppercase tracking-wide">
                Products with 5 or fewer units remaining
              </span>
              <Link
                to="/seller/dashboard/products"
                className="text-xs text-[#1a6b3c] font-semibold hover:underline"
              >
                View All Products →
              </Link>
            </div>
            <div className="divide-y divide-yellow-100">
              {lowStockProducts.map((p) => (
                <div
                  key={p._id}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-yellow-50/80 transition-colors"
                >
                  <img
                    src={p.images?.[0]}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover border border-yellow-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-slate-700 font-medium text-sm truncate">{p.name}</p>
                    <p className="text-slate-400 text-xs">{p.category} · {p.brand}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        p.stock === 0
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {p.stock === 0 ? "Out of Stock" : `${p.stock} left`}
                    </span>
                    <Link
                      to={`/seller/dashboard/edit-product/${p._id}`}
                      className="px-3 py-1.5 bg-[#1a6b3c] text-white text-xs font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
                    >
                      Restock
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RECENT ORDERS */}
      <div className="w-full p-4 bg-[#1a6b3c] rounded-md mt-6">
        <div className="flex justify-between items-center">
          <h2 className="font-semibold text-lg text-white pb-3">Recent Orders</h2>
          <Link
            to="/seller/dashboard/orders"
            className="font-semibold text-sm text-green-200"
          >
            View All
          </Link>
        </div>

        <div className="relative overflow-x-auto">
          <table className="w-full text-sm text-left text-white">
            <thead className="text-xs uppercase border-b border-[#2d9e5f]">
              <tr>
                <th className="py-3 px-4">Order Id</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4">Order Status</th>
                <th className="py-3 px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrder.map((d, i) => (
                <tr key={i} className="border-b border-[#2d9e5f]/30">
                  <td className="py-3 px-4 font-medium whitespace-nowrap">
                    #{d._id.toString().slice(-8).toUpperCase()}
                  </td>
                  <td className="py-3 px-4 font-medium">${d.price}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      d.payment_status === "paid"
                        ? "bg-green-500/20 text-green-300"
                        : d.payment_status === "cod"
                        ? "bg-blue-500/20 text-blue-200"
                        : "bg-yellow-500/20 text-yellow-300"
                    }`}>
                      {d.payment_status === "cod"
                        ? "COD"
                        : d.payment_status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      d.delivery_status === "delivered" ? "bg-green-500/20 text-green-300" :
                      d.delivery_status === "cancelled" ? "bg-red-500/20 text-red-300" :
                      "bg-blue-500/20 text-blue-300"
                    }`}>
                      {d.delivery_status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <Link
                      to={`/seller/dashboard/orders/details/${d._id}`}
                      className="text-green-300 hover:text-white hover:underline"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
