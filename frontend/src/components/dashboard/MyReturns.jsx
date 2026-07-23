import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_customer_returns,
  messageClear,
} from "../../store/reducers/returnReducer";
import { FaUndo, FaCheckCircle, FaTimesCircle, FaClock, FaMoneyBillWave } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import socket from "../../socket";
const REASON_LABELS = {
  damaged_item: "Item arrived damaged",
  wrong_item: "Received wrong item",
  not_as_described: "Not as described",
  missing_parts: "Missing parts / accessories",
  changed_mind: "Changed my mind",
  other: "Other",
};

const statusConfig = {
  pending: {
    label: "Pending Review",
    icon: <FaClock className="text-amber-500" />,
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
  approved: {
    label: "Approved",
    icon: <FaCheckCircle className="text-green-600" />,
    cls: "bg-green-50 text-green-700 border-green-200",
  },
  rejected: {
    label: "Rejected",
    icon: <FaTimesCircle className="text-red-500" />,
    cls: "bg-red-50 text-red-700 border-red-200",
  },
  refunded: {
    label: "Refunded",
    icon: <FaMoneyBillWave className="text-blue-500" />,
    cls: "bg-blue-50 text-blue-700 border-blue-200",
  },
};

const MyReturns = () => {
  const dispatch = useDispatch();
  const { returns, fetchLoader, errorMessage } = useSelector(
    (state) => state.return,
  );

  useEffect(() => {
    dispatch(get_customer_returns());
  }, []);

  useEffect(() => {
    const handleRefund = (data) => {
      dispatch(get_customer_returns());
      toast.success(
        data.message || "Your refund has been processed successfully.",
      );
    };
    socket.on("refund_notification", handleRefund);
    return () => socket.off("refund_notification", handleRefund);
  }, []);

  useEffect(() => {
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [errorMessage]);

  return (
    <div>
      <Toaster position="top-right" />
      <h2 className="text-slate-700 font-bold text-xl mb-5 flex items-center gap-2">
        <FaUndo className="text-[#1a6b3c]" size={16} />
        My Return Requests
      </h2>

      {fetchLoader ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <div className="w-8 h-8 border-4 border-[#1a6b3c] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Loading return requests…</p>
        </div>
      ) : returns.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FaUndo className="text-gray-200 text-5xl mx-auto mb-4" />
          <p className="text-slate-400 mb-2">No return requests yet</p>
          <p className="text-slate-400 text-sm">
            You can request a return from your order details page.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {returns.map((r) => {
            const cfg = statusConfig[r.status] || statusConfig.pending;
            return (
              <div
                key={r._id}
                className="bg-white rounded-xl shadow-sm p-5 border border-gray-100"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="text-xs text-slate-400 mb-0.5">
                      Return Request
                    </p>
                    <p className="font-bold text-slate-700">
                      #{r._id?.toString().slice(-8).toUpperCase()}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Submitted{" "}
                      {new Date(r.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                  <span
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cfg.cls}`}
                  >
                    {cfg.icon}
                    {cfg.label}
                  </span>
                </div>

                <div className="grid grid-cols-3 md-lg:grid-cols-1 gap-3 text-sm mb-3">
                  <div>
                    <p className="text-slate-400 text-xs mb-0.5">Order</p>
                    <p className="text-slate-600 font-medium">
                      #{(r.orderId?._id || r.orderId)?.toString().slice(-8).toUpperCase() || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs mb-0.5">Reason</p>
                    <p className="text-slate-600">
                      {REASON_LABELS[r.reason] || r.reason}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs mb-0.5">
                      {r.status === "refunded" ? "Refunded" : r.status === "approved" ? "Refund Amount" : "Expected Refund"}
                    </p>
                    <p className="text-[#1a6b3c] font-bold">${r.refundAmount}</p>
                  </div>
                </div>

                {r.description && (
                  <p className="text-slate-500 text-sm bg-gray-50 rounded-lg px-3 py-2 mb-3">
                    {r.description}
                  </p>
                )}

                {r.status === "refunded" && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800 mb-3">
                    <p className="font-semibold flex items-center gap-2">
                      <FaMoneyBillWave />
                      Refund of ${Number(r.refundAmount || 0).toFixed(2)} processed
                    </p>
                    <p className="text-blue-700 text-xs mt-1">
                      The money has been sent back to your original payment method.
                      It usually appears on your card or bank statement within 5–10 business days.
                      You should also receive a confirmation email.
                    </p>
                  </div>
                )}

                {r.sellerNote && (
                  <div
                    className={`rounded-lg px-3 py-2 text-sm border mb-3 ${
                      r.status === "approved"
                        ? "bg-green-50 border-green-200 text-green-700"
                        : "bg-red-50 border-red-200 text-red-700"
                    }`}
                  >
                    <span className="font-semibold">Seller note: </span>
                    {r.sellerNote}
                  </div>
                )}

                {/* Products */}
                <div className="flex gap-2 flex-wrap">
                  {r.products?.slice(0, 3).map((p, i) => (
                    <img
                      key={i}
                      src={p.images?.[0]}
                      alt={p.name}
                      className="w-10 h-10 rounded-lg object-cover border border-gray-100"
                      title={p.name}
                    />
                  ))}
                  {r.products?.length > 3 && (
                    <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500 font-semibold">
                      +{r.products.length - 3}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyReturns;
