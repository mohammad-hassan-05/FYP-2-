import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_all_returns,
  admin_update_return,
  process_refund,
  messageClear,
} from "../../store/Reducers/returnReducer";
import { FaUndo, FaCheckCircle, FaTimesCircle, FaClock, FaMoneyBillWave } from "react-icons/fa";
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
    pending:  "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    refunded: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`px-2 py-0.5 text-xs rounded-full font-semibold capitalize ${map[status] || "bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
};

const AdminReturns = () => {
  const dispatch = useDispatch();
  const { returns, successMessage, errorMessage, loader } = useSelector(
    (state) => state.return,
  );

  const [activeReturn, setActiveReturn] = useState(null);
  const [form, setForm] = useState({ status: "", sellerNote: "", refundAmount: "" });
  const [filterStatus, setFilterStatus] = useState("all");
  const [refundTarget, setRefundTarget] = useState(null);

  useEffect(() => {
    dispatch(get_all_returns());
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
    dispatch(admin_update_return({ returnId: activeReturn._id, status: form.status, sellerNote: form.sellerNote, refundAmount: form.refundAmount }));
  };

  const handleRefund = () => {
    if (!refundTarget) return;
    dispatch(process_refund(refundTarget._id));
    setRefundTarget(null);
  };

  const filtered = filterStatus === "all" ? returns : returns.filter((r) => r.status === filterStatus);

  return (
    <div className="px-4 md:px-7 py-5">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <FaUndo className="text-[#1a6b3c]" />
          All Return Requests
        </h1>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
        {[
          { label: "Total Requests", value: returns.length, color: "text-slate-700", icon: <FaUndo /> },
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
            <p className="text-gray-400">No return requests found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#1a6b3c] text-white">
                <tr>
                  {["ID", "Customer", "Seller", "Reason", "Refund", "Date", "Status", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, i) => (
                  <tr key={r._id} className={`border-b ${i % 2 === 0 ? "bg-white" : "bg-[#f8fcf9]"} hover:bg-[#f0faf4]`}>
                    <td className="px-4 py-3 font-bold text-slate-700">#{r._id?.toString().slice(-6).toUpperCase()}</td>
                    <td className="px-4 py-3 text-slate-600">{r.customerId?.name || "—"}</td>
                    <td className="px-4 py-3 text-slate-500">{r.sellerId?.shopInfo?.shopName || r.sellerId?.name || "—"}</td>
                    <td className="px-4 py-3 text-slate-500">{REASON_LABELS[r.reason] || r.reason}</td>
                    <td className="px-4 py-3 font-semibold text-[#1a6b3c]">${r.refundAmount}</td>
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{new Date(r.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">{statusBadge(r.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openModal(r)}
                          className="px-3 py-1 bg-[#1a6b3c] text-white text-xs font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
                        >
                          Review
                        </button>
                        {r.status === "approved" && (
                          <button
                            onClick={() => setRefundTarget(r)}
                            disabled={loader}
                            className="flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                          >
                            <FaMoneyBillWave size={10} />
                            Refund
                          </button>
                        )}
                        {r.status === "refunded" && (
                          <span className="flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-lg border border-blue-200">
                            <FaCheckCircle size={10} />
                            Refunded
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Refund Confirmation Modal */}
      {refundTarget && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                <FaMoneyBillWave className="text-blue-600" size={16} />
              </div>
              <h3 className="text-slate-700 font-bold text-base">Process Refund</h3>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-4 text-sm text-slate-600 space-y-1">
              <p><span className="font-semibold">Customer:</span> {refundTarget.customerId?.name}</p>
              <p><span className="font-semibold">Return ID:</span> #{refundTarget._id?.toString().slice(-6).toUpperCase()}</p>
              <p><span className="font-semibold">Amount paid:</span> ${refundTarget.orderId?.price || "—"}</p>
              {(refundTarget.shippingFeeDeducted > 0 || refundTarget.stripeFeeDeducted > 0) && (
                <>
                  <p><span className="font-semibold">Delivery charges (non-refundable):</span>{" "}
                    <span className="text-red-500">−${Number(refundTarget.shippingFeeDeducted || 0).toFixed(2)}</span>
                  </p>
                  {refundTarget.stripeFeeDeducted > 0 && (
                    <p><span className="font-semibold">Stripe fee (non-refundable):</span>{" "}
                      <span className="text-red-500">−${Number(refundTarget.stripeFeeDeducted || 0).toFixed(2)}</span>
                    </p>
                  )}
                </>
              )}
              <p><span className="font-semibold">Refund Amount:</span>{" "}
                <span className="text-blue-600 font-bold">${Number(refundTarget.refundAmount || 0).toFixed(2)}</span>
              </p>
            </div>

            <p className="text-slate-500 text-sm mb-5">
              This will issue a <strong>${Number(refundTarget.refundAmount || 0).toFixed(2)}</strong> Stripe refund to the customer's original payment method. Delivery and Stripe fees are not refunded. This cannot be undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleRefund}
                disabled={loader}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors disabled:opacity-60"
              >
                {loader ? "Processing…" : "Confirm Refund"}
              </button>
              <button
                onClick={() => setRefundTarget(null)}
                className="flex-1 py-2.5 border border-gray-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {activeReturn && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-slate-700 font-bold text-lg">Review Return Request</h3>
                <button onClick={() => setActiveReturn(null)} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 mb-4 text-sm text-slate-600 space-y-1.5">
                <p><span className="font-semibold">Customer:</span> {activeReturn.customerId?.name} ({activeReturn.customerId?.email})</p>
                <p><span className="font-semibold">Seller:</span> {activeReturn.sellerId?.shopInfo?.shopName || activeReturn.sellerId?.name}</p>
                <p><span className="font-semibold">Reason:</span> {REASON_LABELS[activeReturn.reason] || activeReturn.reason}</p>
                {activeReturn.description && <p><span className="font-semibold">Description:</span> {activeReturn.description}</p>}
              </div>
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Decision *</label>
                  <div className="flex gap-3">
                    {["approved", "rejected"].map((s) => (
                      <label key={s} className={`flex-1 flex items-center justify-center gap-2 p-3 border-2 rounded-xl cursor-pointer capitalize text-sm font-semibold transition-all ${
                        form.status === s ? (s === "approved" ? "border-green-500 bg-green-50 text-green-700" : "border-red-400 bg-red-50 text-red-600") : "border-gray-200 text-slate-400"
                      }`}>
                        <input type="radio" name="astatus" value={s} checked={form.status === s} onChange={(e) => setForm({ ...form, status: e.target.value })} className="hidden" />
                        {s === "approved" ? <FaCheckCircle /> : <FaTimesCircle />} {s}
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Refund Amount ($)</label>
                  <input type="number" value={form.refundAmount} readOnly className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none bg-gray-50 text-sm" />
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
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Note (optional)</label>
                  <textarea value={form.sellerNote} onChange={(e) => setForm({ ...form, sellerNote: e.target.value })} rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={handleUpdate} disabled={loader} className="flex-1 py-2.5 bg-[#1a6b3c] text-white text-sm font-semibold rounded-xl hover:bg-[#145a30] transition-colors disabled:opacity-60">
                    {loader ? "Saving…" : "Save Decision"}
                  </button>
                  <button onClick={() => setActiveReturn(null)} className="flex-1 py-2.5 border border-gray-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors">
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

export default AdminReturns;
