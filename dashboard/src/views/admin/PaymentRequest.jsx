import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  confirm_payment_request,
  get_payment_request,
  messageClear,
} from "../../store/Reducers/PaymentReducer";
import moment from "moment";
import toast from "react-hot-toast";
import { MdCurrencyExchange } from "react-icons/md";
import { FaCheckCircle, FaStore, FaEnvelope } from "react-icons/fa";

const PaymentRequest = () => {
  const dispatch = useDispatch();
  const { successMessage, errorMessage, pendingWithdrows, loader } =
    useSelector((state) => state.payment);
  const [confirmingId, setConfirmingId] = useState("");

  useEffect(() => {
    dispatch(get_payment_request());
  }, []);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setConfirmingId("");
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
      setConfirmingId("");
    }
  }, [successMessage, errorMessage]);

  const confirm_request = (id) => {
    setConfirmingId(id);
    dispatch(confirm_payment_request(id));
  };

  return (
    <div className="px-2 lg:px-7 pt-5">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-slate-700 flex items-center gap-2">
          <MdCurrencyExchange className="text-[#1a6b3c]" />
          Withdrawal Requests
        </h1>
        <span className="text-sm text-slate-500">
          {pendingWithdrows.length} pending
        </span>
      </div>

      {pendingWithdrows.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-16 text-center">
          <MdCurrencyExchange className="text-gray-200 text-5xl mx-auto mb-3" />
          <p className="text-slate-400">No pending withdrawal requests</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#1a6b3c] text-white">
                <tr>
                  {["#", "Seller", "Shop", "Amount", "Requested", "Action"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendingWithdrows.map((w, i) => (
                  <tr
                    key={w._id}
                    className={`border-b ${i % 2 === 0 ? "bg-white" : "bg-[#f8fcf9]"} hover:bg-[#f0faf4] transition-colors`}
                  >
                    <td className="px-4 py-3 text-slate-500 font-medium">
                      {i + 1}
                    </td>

                    {/* Seller info */}
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-700">
                        {w.seller?.name || "—"}
                      </p>
                      <p className="text-slate-400 text-xs flex items-center gap-1 mt-0.5">
                        <FaEnvelope size={9} />
                        {w.seller?.email || "—"}
                      </p>
                    </td>

                    {/* Shop name */}
                    <td className="px-4 py-3">
                      <p className="text-slate-600 flex items-center gap-1">
                        <FaStore size={11} className="text-[#1a6b3c]" />
                        {w.seller?.shopInfo?.shopName || "—"}
                      </p>
                    </td>

                    {/* Amount */}
                    <td className="px-4 py-3">
                      <span className="font-bold text-[#1a6b3c] text-base">
                        ${w.amount}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                      {moment(w.createdAt).format("MMM D, YYYY")}
                    </td>

                    {/* Action */}
                    <td className="px-4 py-3">
                      <button
                        disabled={loader}
                        onClick={() => confirm_request(w._id)}
                        className="flex items-center gap-1.5 px-4 py-1.5 bg-[#1a6b3c] hover:bg-[#145a30] text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-60"
                      >
                        {loader && confirmingId === w._id ? (
                          <>
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Processing…
                          </>
                        ) : (
                          <>
                            <FaCheckCircle size={11} />
                            Confirm Payout
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentRequest;
