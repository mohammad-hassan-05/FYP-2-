import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaEye, FaPalette } from "react-icons/fa";
import Pagination from "../Pagination";
import { get_seller_customization_orders } from "../../store/Reducers/OrderReducer";
import OrderCustomizationDetails from "../../components/OrderCustomizationDetails";

const CustomizationOrders = () => {
  const dispatch = useDispatch();
  const { customizationOrders, totalCustomizationOrders } = useSelector(
    (state) => state.order,
  );
  const { userInfo } = useSelector((state) => state.auth);
  const [currentPage, setCurrentPage] = useState(1);
  const [parPage, setParPage] = useState(5);

  useEffect(() => {
    if (!userInfo?._id) return;
    dispatch(
      get_seller_customization_orders({
        sellerId: userInfo._id,
        page: currentPage,
        parPage,
      }),
    );
  }, [userInfo?._id, currentPage, parPage, dispatch]);

  return (
    <div className="px-2 lg:px-7 pt-5">
      <div className="flex items-center gap-2 mb-3">
        <FaPalette className="text-[#1a6b3c]" />
        <h1 className="text-[#000000] font-semibold text-lg">
          Customization Orders
        </h1>
      </div>
      <p className="text-slate-500 text-sm mb-4">
        Paid and confirmed orders that include customization choices or buyer
        custom requests.
      </p>

      <div className="w-full p-4 bg-[#1a6b3c] rounded-md">
        {customizationOrders.length === 0 ? (
          <div className="text-center py-16 text-green-200/70">
            <FaPalette className="text-4xl mx-auto mb-3 opacity-40" />
            <p>No customization orders yet</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {customizationOrders.map((order) => (
              <div
                key={order._id}
                className="bg-[#145a30] rounded-xl p-4 border border-[#2d9e5f]/30"
              >
                <div className="flex flex-wrap justify-between gap-3 mb-3">
                  <div>
                    <p className="text-white font-semibold text-sm">
                      Order #{order._id?.slice(-8)}
                    </p>
                    <p className="text-green-200/70 text-xs mt-0.5">
                      Buyer: {order.buyerName} · {order.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        order.payment_status === "paid"
                          ? "bg-green-500/20 text-green-300"
                          : "bg-yellow-500/20 text-yellow-300"
                      }`}
                    >
                      {order.payment_status}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 capitalize">
                      {order.delivery_status}
                    </span>
                    <div className="text-right">
                      <span className="text-white font-bold text-sm">
                        ${order.customerSubtotal ?? order.price}
                      </span>
                      {order.customerSubtotal != null &&
                        order.customerSubtotal !== order.price && (
                          <p className="text-green-200/50 text-[10px]">
                            Your earnings: ${order.price}
                          </p>
                        )}
                    </div>
                    <Link
                      to={`/seller/dashboard/orders/details/${order._id}`}
                      className="p-2 bg-[#2d9e5f] hover:bg-[#3db87a] rounded-lg text-white transition-colors"
                      title="View order"
                    >
                      <FaEye size={14} />
                    </Link>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {order.products?.map((p, i) => (
                    <div
                      key={i}
                      className="flex gap-3 items-start bg-[#0f3d22]/50 rounded-lg p-3"
                    >
                      <img
                        src={p.images?.[0]}
                        alt={p.name}
                        className="w-14 h-14 rounded-lg object-cover border border-[#2d9e5f]/30"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm">{p.name}</p>
                        <p className="text-green-200/60 text-xs">
                          Qty: {p.quantity}
                        </p>
                        <OrderCustomizationDetails product={p} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {totalCustomizationOrders > parPage && (
          <div className="w-full flex justify-end mt-4">
            <Pagination
              pageNumber={currentPage}
              setPageNumber={setCurrentPage}
              totalItem={totalCustomizationOrders}
              parPage={parPage}
              showItem={3}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomizationOrders;
