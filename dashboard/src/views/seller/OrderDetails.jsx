import React, { useEffect, useState } from "react";
import OrderCustomizationDetails from "../../components/OrderCustomizationDetails";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import {
  get_seller_order,
  messageClear,
  seller_order_status_update,
} from "../../store/Reducers/OrderReducer";
import toast from "react-hot-toast";
import OrderTimeline from "../../components/OrderTimeline";

const OrderDetails = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const [status, setStatus] = useState("");

  const { order, errorMessage, successMessage } = useSelector(
    (state) => state.order,
  );

  useEffect(() => {
    if (order?.delivery_status) setStatus(order.delivery_status);
  }, [order]);

  useEffect(() => {
    dispatch(get_seller_order(orderId));
  }, [orderId]);

  const status_update = (e) => {
    dispatch(
      seller_order_status_update({ orderId, info: { status: e.target.value } }),
    );
    setStatus(e.target.value);
  };

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  return (
    <div className="px-2 lg:px-7 pt-5">
      <div className="w-full p-4 bg-[#1a6b3c] rounded-md">

        {/* Header row */}
        <div className="flex justify-between items-center p-4 border-b border-[#2d9e5f]/40 mb-4">
          <h2 className="text-xl text-white font-semibold">Order Details</h2>
          <select
            onChange={status_update}
            value={status}
            className="px-4 py-2 focus:border-[#2d9e5f] outline-none bg-[#145a30] border border-[#2d9e5f]/50 rounded-md text-white text-sm"
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="warehouse">In Warehouse</option>
            <option value="placed">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Timeline */}
        <div className="px-4 mb-2">
          <OrderTimeline status={status || order?.delivery_status} />
        </div>

        {/* Order meta */}
        <div className="px-4">
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-green-200 mb-4">
            <span>
              <span className="text-white/60">Order ID: </span>
              <span className="font-mono">#{order?._id}</span>
            </span>
            <span>
              <span className="text-white/60">Date: </span>{order?.date}
            </span>
            <span>
              <span className="text-white/60">Payment: </span>
              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                order?.payment_status === "paid"
                  ? "bg-green-500/20 text-green-300"
                  : order?.payment_status === "cod"
                  ? "bg-blue-500/20 text-blue-200"
                  : "bg-yellow-500/20 text-yellow-300"
              }`}>
                {order?.payment_status === "cod"
                  ? "Cash on Delivery"
                  : order?.payment_status === "paid"
                  ? "Paid"
                  : order?.payment_status}
              </span>
            </span>
            <span>
              <span className="text-white/60">Total: </span>
              <span className="font-semibold text-white">${order?.price}</span>
            </span>
          </div>

          <div className="flex flex-wrap gap-6">
            {/* Shipping info */}
            <div className="bg-[#145a30] rounded-lg p-4 flex-1 min-w-[200px]">
              <h3 className="text-white font-semibold text-sm mb-2 border-b border-[#2d9e5f]/30 pb-2">
                Shipping Info
              </h3>
              {typeof order?.shippingInfo === "object" && order?.shippingInfo ? (
                <>
                  <p className="text-green-200 text-sm font-semibold">
                    {order.shippingInfo.name}
                  </p>
                  <p className="text-green-200/70 text-xs mt-1">
                    {order.shippingInfo.address}
                    {order.shippingInfo.province &&
                      `, ${order.shippingInfo.province}`}
                    {order.shippingInfo.city && `, ${order.shippingInfo.city}`}
                    {order.shippingInfo.area && `, ${order.shippingInfo.area}`}
                  </p>
                  {order.shippingInfo.phone && (
                    <p className="text-green-200/70 text-xs mt-1">
                      Phone: {order.shippingInfo.phone}
                    </p>
                  )}
                  {order.shippingInfo.post && (
                    <p className="text-green-200/70 text-xs mt-1">
                      Postal: {order.shippingInfo.post}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-green-200 text-sm">
                  {order?.shippingInfo || "—"}
                </p>
              )}
            </div>

            {/* Products */}
            <div className="bg-[#145a30] rounded-lg p-4 flex-1 min-w-[260px]">
              <h3 className="text-white font-semibold text-sm mb-3 border-b border-[#2d9e5f]/30 pb-2">
                Products
              </h3>
              <div className="flex flex-col gap-3">
                {order?.products?.map((p, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <img
                      className="w-12 h-12 rounded-md object-cover border border-[#2d9e5f]/30"
                      src={p.images?.[0]}
                      alt={p.name}
                    />
                    <div className="text-xs flex-1">
                      <p className="text-white font-medium">{p.name}</p>
                      <p className="text-green-200/70">
                        Brand: {p.brand} &nbsp;·&nbsp; Qty: {p.quantity}
                      </p>
                      <OrderCustomizationDetails product={p} compact />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
