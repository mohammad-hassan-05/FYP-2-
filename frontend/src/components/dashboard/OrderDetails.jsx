import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import {
  get_order_details,
  cancel_order,
  messageClear,
} from "../../store/reducers/orderReducer";
import socket from "../../socket";
import toast, { Toaster } from "react-hot-toast";
import { FaBan } from "react-icons/fa";
import {
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiTruck,
  FiHome,
  FiXCircle,
} from "react-icons/fi";
import { FaDownload, FaUndo } from "react-icons/fa";
import { generateInvoice } from "../../utils/generateInvoice";

const STEPS = [
  { key: "pending",    label: "Order Placed",  Icon: FiClock },
  { key: "processing", label: "Confirmed",     Icon: FiCheckCircle },
  { key: "warehouse",  label: "In Warehouse",  Icon: FiPackage },
  { key: "placed",     label: "Shipped",       Icon: FiTruck },
  { key: "delivered",  label: "Delivered",     Icon: FiHome },
];

const OrderTimeline = ({ status }) => {
  const isCancelled = status === "cancelled";
  const current = isCancelled ? -1 : STEPS.findIndex((s) => s.key === status);

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-5 py-4 mb-6">
        <FiXCircle className="text-red-500 shrink-0" size={22} />
        <div>
          <p className="text-red-700 font-semibold text-sm">Order Cancelled</p>
          <p className="text-red-500 text-xs mt-0.5">
            This order has been cancelled.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {/* Desktop — wide screens only */}
      <div className="hidden md-lg:flex items-center w-full">
        {STEPS.map(({ key, label, Icon }, i) => {
          const done = i <= current;
          const active = i === current;
          return (
            <React.Fragment key={key}>
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    done
                      ? "bg-[#1a6b3c] border-[#1a6b3c] text-white shadow-md"
                      : "bg-white border-gray-200 text-gray-300"
                  } ${active ? "ring-2 ring-[#1a6b3c]/30 ring-offset-2" : ""}`}
                >
                  <Icon size={16} />
                </div>
                <span
                  className={`text-[10px] font-semibold whitespace-nowrap ${
                    active ? "text-[#1a6b3c]" : done ? "text-[#1a6b3c]/70" : "text-gray-300"
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 mx-1 mb-4">
                  <div className={`h-full ${i < current ? "bg-[#1a6b3c]" : "bg-gray-200"}`} />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile / tablet */}
      <div className="flex md-lg:hidden flex-col gap-0">
        {STEPS.map(({ key, label, Icon }, i) => {
          const done = i <= current;
          const active = i === current;
          return (
            <div key={key} className="flex items-stretch gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 ${
                    done
                      ? "bg-[#1a6b3c] border-[#1a6b3c] text-white"
                      : "bg-white border-gray-200 text-gray-300"
                  } ${active ? "ring-2 ring-[#1a6b3c]/30 ring-offset-1" : ""}`}
                >
                  <Icon size={13} />
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`w-0.5 flex-1 min-h-[20px] my-0.5 ${i < current ? "bg-[#1a6b3c]" : "bg-gray-200"}`} />
                )}
              </div>
              <div className="pb-4 pt-1">
                <p className={`text-xs font-semibold ${
                  active ? "text-[#1a6b3c]" : done ? "text-[#1a6b3c]/70" : "text-gray-400"
                }`}>
                  {label}
                </p>
                {active && (
                  <p className="text-[10px] text-gray-400 mt-0.5">Current status</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const OrderDetails = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const [showConfirm, setShowConfirm] = useState(false);

  const { userInfo } = useSelector((state) => state.auth);
  const { myOrder, cancelLoader, successMessage, errorMessage } = useSelector(
    (state) => state.order,
  );

  useEffect(() => {
    dispatch(get_order_details(orderId));
  }, [orderId]);

  useEffect(() => {
    const handleStatusUpdate = (data) => {
      if (data.orderId === orderId) {
        dispatch(get_order_details(orderId));
      }
    };
    socket.on("order_status_notification", handleStatusUpdate);
    return () => socket.off("order_status_notification", handleStatusUpdate);
  }, [orderId]);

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

  const handleCancel = () => {
    dispatch(cancel_order(orderId));
    setShowConfirm(false);
  };

  const canCancel =
    myOrder.delivery_status === "pending" &&
    myOrder.payment_status !== "paid";

  return (
    <div className="bg-white p-5 rounded-md">
      <Toaster position="top-right" />

      {/* Cancel Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full mx-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <FaBan className="text-red-500" size={16} />
              </div>
              <h3 className="text-slate-700 font-bold text-base">Cancel Order?</h3>
            </div>
            <p className="text-slate-500 text-sm mb-5">
              Are you sure you want to cancel this order? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCancel}
                disabled={cancelLoader}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
              >
                {cancelLoader ? "Cancelling…" : "Yes, Cancel"}
              </button>
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 border border-gray-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Keep Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Header */}
      <div className="flex flex-wrap justify-between items-start gap-3 mb-5 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-slate-700 font-bold text-lg">
            Order #{myOrder._id?.toString().slice(-8).toUpperCase()}
          </h2>
          <p className="text-slate-400 text-xs mt-1">{myOrder.date}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            myOrder.payment_status === "paid"
              ? "bg-green-100 text-green-700"
              : myOrder.payment_status === "cod"
              ? "bg-blue-100 text-blue-700"
              : "bg-yellow-100 text-yellow-700"
          }`}>
            {myOrder.payment_status === "cod"
              ? "Cash on Delivery"
              : myOrder.payment_status === "paid"
              ? "Paid"
              : myOrder.payment_status}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            {myOrder.delivery_status}
          </span>
          {myOrder.payment_status === "paid" && (
            <button
              onClick={() => generateInvoice(myOrder, userInfo?.email)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1a6b3c] text-white hover:bg-[#145a30] transition-colors ml-1"
            >
              <FaDownload size={10} />
              Download Invoice
            </button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-[#f0faf4] rounded-xl p-4 mb-5">
        <h3 className="text-[#1a6b3c] font-semibold text-sm mb-4">
          Order Tracking
        </h3>
        <OrderTimeline status={myOrder.delivery_status} />
      </div>

      {/* Shipping + price info */}
      <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-4 mb-5">
        <div className="bg-gray-50 rounded-xl p-4">
          <h3 className="text-slate-600 font-semibold text-sm mb-2">
            Deliver To
          </h3>
          <p className="text-slate-700 font-medium text-sm">
            {myOrder.shippingInfo?.name}
          </p>
          <p className="text-slate-500 text-xs mt-1">
            {myOrder.shippingInfo?.address}
            {myOrder.shippingInfo?.province && `, ${myOrder.shippingInfo.province}`}
            {myOrder.shippingInfo?.city && `, ${myOrder.shippingInfo.city}`}
          </p>
          <p className="text-slate-500 text-xs mt-2">{userInfo.email}</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4">
          <h3 className="text-slate-600 font-semibold text-sm mb-2">
            Order Summary
          </h3>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Total (incl. shipping)</span>
            <span className="text-slate-700 font-semibold">${myOrder.price}</span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span className="text-slate-500">Payment</span>
            <span className={`font-semibold ${
              myOrder.payment_status === "paid"
                ? "text-[#1a6b3c]"
                : myOrder.payment_status === "cod"
                ? "text-blue-600"
                : "text-yellow-600"
            }`}>
              {myOrder.payment_status === "cod"
                ? "Cash on Delivery"
                : myOrder.payment_status === "paid"
                ? "Paid"
                : myOrder.payment_status}
            </span>
          </div>
        </div>
      </div>

      {/* Products */}
      <div>
        <h3 className="text-slate-600 font-bold text-sm mb-3">
          Items Ordered ({myOrder.products?.length || 0})
        </h3>
        <div className="flex flex-col gap-3">
          {myOrder.products?.map((p, i) => {
            const discounted = p.price - Math.floor((p.price * p.discount) / 100);
            return (
              <div
                key={i}
                className="flex gap-4 items-center p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition"
              >
                <img
                  className="w-14 h-14 rounded-lg object-cover border border-gray-100"
                  src={p.images?.[0]}
                  alt={p.name}
                />
                <div className="flex-1 min-w-0">
                  <Link className="text-slate-700 font-medium text-sm truncate block hover:text-[#1a6b3c]">
                    {p.name}
                  </Link>
                  <p className="text-slate-400 text-xs mt-0.5">
                    Brand: {p.brand} &nbsp;·&nbsp; Qty: {p.quantity}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[#1a6b3c] font-semibold text-sm">${discounted}</p>
                  {p.discount > 0 && (
                    <>
                      <p className="text-slate-400 text-xs line-through">${p.price}</p>
                      <p className="text-red-400 text-xs">-{p.discount}%</p>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action footer */}
      {(myOrder.payment_status === "paid" || myOrder.payment_status === "cod") && (
        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            {myOrder.payment_status === "paid" && (
              <button
                onClick={() => generateInvoice(myOrder, userInfo?.email)}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#1a6b3c] text-white text-sm font-semibold rounded-xl hover:bg-[#145a30] transition-colors shadow-sm"
              >
                <FaDownload size={13} />
                Download Invoice
              </button>
            )}
            {myOrder.delivery_status === "delivered" && (
              <Link
                to={`/dashboard/return/${myOrder._id}`}
                className="flex items-center gap-2 px-4 py-2.5 border-2 border-[#1a6b3c] text-[#1a6b3c] text-sm font-semibold rounded-xl hover:bg-[#f0faf4] transition-colors"
              >
                <FaUndo size={13} />
                Request Return / Refund
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Cancel Order */}
      {canCancel && (
        <div className="mt-5 pt-4 border-t border-gray-100">
          <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-sm font-semibold text-red-700">Cancel this order</p>
              <p className="text-xs text-red-400 mt-0.5">
                You can cancel orders that have not yet been processed.
              </p>
            </div>
            <button
              onClick={() => setShowConfirm(true)}
              disabled={cancelLoader}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
            >
              <FaBan size={12} />
              Cancel Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
