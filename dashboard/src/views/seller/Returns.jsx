import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_seller_returns,
  update_return_status,
  messageClear,
} from "../../store/Reducers/returnReducer";
import { FaUndo, FaCheckCircle, FaTimesCircle, FaClock } from "react-icons/fa";
import toast from "react-hot-toast";

const REASON_LABELS = {
  damaged_item: "Item arrived damaged",
  wrong_item: "Received wrong item",
  not_as_described: "Not as described",
  missing_parts: "Missing parts / accessories",
  changed_mind: "Changed my mind",
  other: "Other",
};

const statusBadge = (status) => {
  const map = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded-full font-semibold capitalize ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
};

const Returns = () => {
  const dispatch = useDispatch();
  const { returns, successMessage, errorMessage, loader } = useSelector(
    (state) => state.return,
  );

  const [activeReturn, setActiveReturn] = useState(null);
  const [form, setForm] = useState({ status: "", sellerNote: "", refundAmount: "" });
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    dispatch(get_seller_returns());
  }, []);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setActiveReturn(null);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  const openModal = (r) => {
    setActiveReturn(r);
    setForm({ status: r.status, sellerNote: r.sellerNote || "", refundAmount: r.refundAmount || "" });
  };

  const handleUpdate = () => {
    if (!form.status) return toast.error("Select a status");
    dispatch(
      update_return_status({
        returnId: activeReturn._id,
        status: form.status,
        sellerNote: form.sellerNote,
        refundAmount: form.refundAmount,
      }),
    );
  };

  const filtered = filterStatus === "all" ? returns : returns.filter((r) => r.status === filterStatus);

  return (
    <div className="px-4 md:px-7 py-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <h1 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <FaUndo className="text-[#1a6b3c]" />
          Return Requests
        </h1>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        {[
          { label: "Total", value: returns.length, color: "text-slate-700", icon: <FaUndo /> },
          { label: "Pending", value: returns.filter((r) => r.status === "pending").length, color: "text-amber-600", icon: <FaClock /> },
          { label: "Approved", value: returns.filter((r) => r.status === "approved").length, color: "text-green-600", icon: <FaCheckCircle /> },
        ].map(({ label, value, color, icon }) => (
          <div key={label} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3">
            <span className={`text-2xl ${color}`}>{icon}</span>
            <div>
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-slate-500 text-sm">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <FaUndo className="text-gray-200 text-5xl mx-auto mb-3" />
            <p className="text-gray-400">No return requests</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#1a6b3c] text-white">
                <tr>
                  {["Request ID", "Customer", "Reason", "Refund", "Date", "Status", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r._id} className={`border-b ${i % 2 === 0 ? "bg-white" : "bg-[#f8fcf9]"} hover:bg-[#f0faf4] transition-colors`}>
                    <td className="px-4 py-3 font-bold text-slate-700">#{r._id?.toString().slice(-6).toUpperCase()}</td>
                    <td className="px-4 py-3 text-slate-600">{r.customerId?.name || "—"}</td>
                    <td className="px-4 py-3 text-slate-500">{REASON_LABELS[r.reason] || r.reason}</td>
                    <td className="px-4 py-3 font-semibold text-[#1a6b3c]">${r.refundAmount}</td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">{statusBadge(r.status)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openModal(r)}
                        className="px-3 py-1 bg-[#1a6b3c] text-white text-xs font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {activeReturn && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-700 font-bold text-lg">Review Return Request</h3>
                <button onClick={() => setActiveReturn(null)} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
              </div>

              {/* Request info */}
              <div className="bg-gray-50 rounded-xl p-4 mb-4 text-sm text-slate-600 space-y-1.5">
                <p><span className="font-semibold">Customer:</span> {activeReturn.customerId?.name} ({activeReturn.customerId?.email})</p>
                <p><span className="font-semibold">Reason:</span> {REASON_LABELS[activeReturn.reason] || activeReturn.reason}</p>
                {activeReturn.description && (
                  <p><span className="font-semibold">Description:</span> {activeReturn.description}</p>
                )}
                <p><span className="font-semibold">Order Date:</span> {activeReturn.orderId?.date}</p>
              </div>

              {/* Products */}
              <div className="mb-4">
                <p className="text-xs text-slate-500 font-semibold mb-2">Products</p>
                <div className="flex flex-col gap-2">
                  {activeReturn.products?.map((p, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <img src={p.images?.[0]} alt={p.name} className="w-10 h-10 rounded-lg object-cover border" />
                      <div>
                        <p className="font-medium text-slate-700">{p.name}</p>
                        <p className="text-slate-400 text-xs">Qty: {p.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form */}
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Decision *</label>
                  <div className="flex gap-3">
                    {["approved", "rejected"].map((s) => (
                      <label key={s} className={`flex-1 flex items-center justify-center gap-2 p-3 border-2 rounded-xl cursor-pointer transition-all capitalize text-sm font-semibold ${
                        form.status === s
                          ? s === "approved" ? "border-green-500 bg-green-50 text-green-700" : "border-red-400 bg-red-50 text-red-600"
                          : "border-gray-200 text-slate-400"
                      }`}>
                        <input type="radio" name="status" value={s} checked={form.status === s} onChange={(e) => setForm({ ...form, status: e.target.value })} className="hidden" />
                        {s === "approved" ? <FaCheckCircle /> : <FaTimesCircle />}
                        {s}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">
                    Refund Amount ($)
                  </label>
                  <input
                    type="number"
                    value={form.refundAmount}
                    readOnly
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none bg-gray-50 text-sm"
                  />
                  {(activeReturn.shippingFeeDeducted > 0 || activeReturn.stripeFeeDeducted > 0) && (
                    <div className="mt-2 text-xs text-slate-500 space-y-1">
                      <p>Delivery charges deducted: −${Number(activeReturn.shippingFeeDeducted || 0).toFixed(2)}</p>
                      {activeReturn.stripeFeeDeducted > 0 && (
                        <p>Stripe fee deducted: −${Number(activeReturn.stripeFeeDeducted || 0).toFixed(2)}</p>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">
                    Note to Customer (optional)
                  </label>
                  <textarea
                    value={form.sellerNote}
                    onChange={(e) => setForm({ ...form, sellerNote: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm resize-none"
                    placeholder="Explain your decision…"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={handleUpdate}
                    disabled={loader}
                    className="flex-1 py-2.5 bg-[#1a6b3c] text-white text-sm font-semibold rounded-xl hover:bg-[#145a30] transition-colors disabled:opacity-60"
                  >
                    {loader ? "Saving…" : "Save Decision"}
                  </button>
                  <button
                    onClick={() => setActiveReturn(null)}
                    className="flex-1 py-2.5 border border-gray-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Returns;
