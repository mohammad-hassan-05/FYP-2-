import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_coupons,
  create_coupon,
  delete_coupon,
  toggle_coupon,
  messageClear,
} from "../../store/Reducers/couponReducer";
import { FaTag, FaTrash, FaToggleOn, FaToggleOff, FaPlus } from "react-icons/fa";
import toast from "react-hot-toast";

const EMPTY = {
  code: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "",
  maxDiscount: "",
  expiryDate: "",
  usageLimit: "",
};

const Coupons = () => {
  const dispatch = useDispatch();
  const { coupons, successMessage, errorMessage, loader } = useSelector(
    (state) => state.coupon,
  );

  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    dispatch(get_coupons());
  }, []);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setShowForm(false);
      setForm(EMPTY);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  const inputHandle = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { code, discountType, discountValue, expiryDate } = form;
    if (!code || !discountType || !discountValue || !expiryDate) {
      toast.error("Code, type, value and expiry date are required");
      return;
    }
    if (Number(discountValue) <= 0) {
      toast.error("Discount value must be greater than 0");
      return;
    }
    if (discountType === "percentage" && Number(discountValue) > 100) {
      toast.error("Percentage discount cannot exceed 100%");
      return;
    }
    dispatch(create_coupon(form));
  };

  const handleDelete = (id) => {
    dispatch(delete_coupon(id));
    setDeleteConfirm(null);
  };

  const isExpired = (date) => new Date(date) < new Date();

  const statusBadge = (coupon) => {
    if (isExpired(coupon.expiryDate))
      return <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-500">Expired</span>;
    if (!coupon.isActive)
      return <span className="px-2 py-0.5 text-xs rounded-full bg-red-100 text-red-600">Inactive</span>;
    return <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">Active</span>;
  };

  return (
    <div className="px-4 md:px-7 py-5">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <FaTag className="text-[#1a6b3c]" />
          Coupon Management
        </h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a6b3c] text-white text-sm font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
        >
          <FaPlus size={11} />
          Create Coupon
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-slate-700 font-semibold mb-4">New Coupon</h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-slate-600 text-sm">
              <div className="flex flex-col gap-1">
                <label className="font-medium">Coupon Code *</label>
                <input
                  name="code"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SAVE20"
                  className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] uppercase"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">Discount Type *</label>
                <select
                  name="discountType"
                  value={form.discountType}
                  onChange={inputHandle}
                  className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c]"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">
                  Discount Value * {form.discountType === "percentage" ? "(%)" : "($)"}
                </label>
                <input
                  name="discountValue"
                  type="number"
                  min="1"
                  value={form.discountValue}
                  onChange={inputHandle}
                  placeholder={form.discountType === "percentage" ? "e.g. 15" : "e.g. 10"}
                  className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">Min. Order Amount ($)</label>
                <input
                  name="minOrderAmount"
                  type="number"
                  min="0"
                  value={form.minOrderAmount}
                  onChange={inputHandle}
                  placeholder="0 = no minimum"
                  className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c]"
                />
              </div>

              {form.discountType === "percentage" && (
                <div className="flex flex-col gap-1">
                  <label className="font-medium">Max Discount Cap ($)</label>
                  <input
                    name="maxDiscount"
                    type="number"
                    min="0"
                    value={form.maxDiscount}
                    onChange={inputHandle}
                    placeholder="0 = no cap"
                    className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c]"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="font-medium">Expiry Date *</label>
                <input
                  name="expiryDate"
                  type="date"
                  value={form.expiryDate}
                  onChange={inputHandle}
                  min={new Date().toISOString().split("T")[0]}
                  className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-medium">Usage Limit</label>
                <input
                  name="usageLimit"
                  type="number"
                  min="0"
                  value={form.usageLimit}
                  onChange={inputHandle}
                  placeholder="0 = unlimited"
                  className="px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c]"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                type="submit"
                disabled={loader}
                className="px-5 py-2 bg-[#1a6b3c] text-white text-sm font-semibold rounded-lg hover:bg-[#145a30] transition-colors disabled:opacity-60"
              >
                {loader ? "Creating…" : "Create Coupon"}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setForm(EMPTY); }}
                className="px-5 py-2 border border-gray-200 text-slate-600 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Coupons table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {coupons.length === 0 ? (
          <div className="text-center py-16">
            <FaTag className="text-gray-200 text-5xl mx-auto mb-3" />
            <p className="text-gray-400">No coupons created yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#1a6b3c] text-white">
                <tr>
                  {["Code", "Type", "Value", "Min Order", "Expiry", "Usage", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {coupons.map((c, i) => (
                  <tr key={c._id} className={`border-b ${i % 2 === 0 ? "bg-white" : "bg-[#f8fcf9]"} hover:bg-[#f0faf4] transition-colors`}>
                    <td className="px-4 py-3 font-bold text-slate-700 tracking-wide">{c.code}</td>
                    <td className="px-4 py-3 text-slate-500 capitalize">{c.discountType}</td>
                    <td className="px-4 py-3 font-semibold text-[#1a6b3c]">
                      {c.discountType === "percentage" ? `${c.discountValue}%` : `$${c.discountValue}`}
                      {c.discountType === "percentage" && c.maxDiscount > 0 && (
                        <span className="text-xs text-gray-400 ml-1">(max ${c.maxDiscount})</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {c.minOrderAmount > 0 ? `$${c.minOrderAmount}` : "-"}
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {new Date(c.expiryDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {c.usedCount}{c.usageLimit > 0 ? ` / ${c.usageLimit}` : " / ∞"}
                    </td>
                    <td className="px-4 py-3">{statusBadge(c)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => dispatch(toggle_coupon(c._id))}
                          title={c.isActive ? "Deactivate" : "Activate"}
                          className={`text-xl transition-colors ${c.isActive ? "text-[#1a6b3c] hover:text-gray-400" : "text-gray-300 hover:text-[#1a6b3c]"}`}
                        >
                          {c.isActive ? <FaToggleOn /> : <FaToggleOff />}
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(c._id)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                        >
                          <FaTrash size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Summary stats */}
      {coupons.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
          {[
            { label: "Total Coupons", value: coupons.length, color: "text-slate-700" },
            { label: "Active", value: coupons.filter((c) => c.isActive && !isExpired(c.expiryDate)).length, color: "text-[#1a6b3c]" },
            { label: "Total Redemptions", value: coupons.reduce((s, c) => s + c.usedCount, 0), color: "text-blue-600" },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-white rounded-xl shadow-sm p-4 text-center">
              <p className={`text-2xl font-bold ${color}`}>{value}</p>
              <p className="text-slate-500 text-sm mt-1">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Delete modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-[320px] text-center">
            <FaTrash className="text-red-400 text-3xl mx-auto mb-3" />
            <h3 className="text-slate-700 font-bold text-lg mb-1">Delete Coupon?</h3>
            <p className="text-slate-500 text-sm mb-5">This action cannot be undone.</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-5 py-2 bg-red-500 text-white text-sm font-semibold rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-5 py-2 border border-gray-200 text-slate-600 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Coupons;
