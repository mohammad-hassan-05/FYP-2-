import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate, Link } from "react-router-dom";
import { get_order_details } from "../../store/reducers/orderReducer";
import {
  create_return_request,
  messageClear,
} from "../../store/reducers/returnReducer";
import toast, { Toaster } from "react-hot-toast";
import { FaUndo, FaArrowLeft } from "react-icons/fa";
import { estimateSelectedRefund } from "../../utils/orderPricing";

const REASONS = [
  { value: "damaged_item", label: "Item arrived damaged" },
  { value: "wrong_item", label: "Received wrong item" },
  { value: "not_as_described", label: "Not as described" },
  { value: "missing_parts", label: "Missing parts / accessories" },
  { value: "changed_mind", label: "Changed my mind" },
  { value: "other", label: "Other" },
];

const ReturnRequest = () => {
  const { orderId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { myOrder } = useSelector((state) => state.order);
  const { successMessage, errorMessage, loader } = useSelector(
    (state) => state.return,
  );

  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [selectedLineKeys, setSelectedLineKeys] = useState([]);

  useEffect(() => {
    dispatch(get_order_details(orderId));
  }, [orderId, dispatch]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setTimeout(() => navigate("/dashboard/my-returns"), 1500);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage, dispatch, navigate]);

  const returnableLines = useMemo(() => {
    if (myOrder.returnableLines?.length) return myOrder.returnableLines;
    return (myOrder.products || []).map((line, index) => {
      const unitPrice =
        line.unitPrice ??
        (line.price -
          Math.floor(((line.discount || 0) * line.price) / 100) +
          (Number(line.customizationCost) || 0));
      return {
        lineKey: line.orderLineKey || `legacy-${index}`,
        name: line.name,
        images: line.images,
        quantity: line.quantity,
        unitPrice,
        lineTotal: unitPrice * (line.quantity || 1),
        sellerId: line.sellerId,
        shopName: line.shopName,
        customizations: line.customizations || [],
        customizationCost: line.customizationCost || 0,
        buyerCustomRequest: line.buyerCustomRequest || "",
        alreadyReturned: false,
      };
    });
  }, [myOrder.returnableLines, myOrder.products]);
  const canReturn =
    myOrder.delivery_status === "delivered" &&
    (myOrder.payment_status === "paid" || myOrder.payment_status === "cod");

  const availableLines = returnableLines.filter((line) => !line.alreadyReturned);

  const groupedLines = useMemo(() => {
    const groups = new Map();
    for (const line of availableLines) {
      const key = line.shopName || line.sellerId || "Seller";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(line);
    }
    return groups;
  }, [availableLines]);

  const toggleLine = (lineKey) => {
    setSelectedLineKeys((prev) =>
      prev.includes(lineKey)
        ? prev.filter((key) => key !== lineKey)
        : [...prev, lineKey],
    );
  };

  const refundEstimate = useMemo(() => {
    const selectedLines = returnableLines.filter((line) =>
      selectedLineKeys.includes(line.lineKey),
    );
    const selectedSubtotal = selectedLines.reduce(
      (sum, line) => sum + (line.lineTotal || 0),
      0,
    );
    const fullProductSubtotal =
      myOrder.customerProductSubtotal ||
      returnableLines.reduce((sum, line) => sum + (line.lineTotal || 0), 0);
    const totalPaid = myOrder.price || 0;
    const DEFAULT_SHIPPING = 10;
    const shippingFee =
      myOrder.shipping_fee > 0
        ? myOrder.shipping_fee
        : totalPaid > fullProductSubtotal
          ? DEFAULT_SHIPPING
          : 0;
    const stripeFee =
      myOrder.payment_status === "paid"
        ? Math.round((totalPaid * 0.029 + 0.3) * 100) / 100
        : 0;

    const estimatedRefund = estimateSelectedRefund({
      selectedSubtotal,
      fullProductSubtotal,
      orderTotal: totalPaid,
      shippingFee,
      stripeFee,
    });

    const orderProductPaid = Math.max(0, totalPaid - shippingFee);
    const weight =
      fullProductSubtotal > 0 ? selectedSubtotal / fullProductSubtotal : 0;
    const paidForSelection = orderProductPaid * weight;
    const stripeShare =
      totalPaid > 0 && paidForSelection > 0
        ? Math.round(stripeFee * (paidForSelection / totalPaid) * 100) / 100
        : 0;

    return { selectedSubtotal, estimatedRefund, stripeShare };
  }, [selectedLineKeys, returnableLines, myOrder]);

  const multiSellerSelection =
    selectedLineKeys.length > 1 &&
    new Set(
      returnableLines
        .filter((l) => selectedLineKeys.includes(l.lineKey))
        .map((l) => l.sellerId),
    ).size > 1;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason) return toast.error("Please select a reason");
    if (selectedLineKeys.length === 0) {
      return toast.error("Select at least one product to return");
    }
    dispatch(
      create_return_request({
        orderId,
        reason,
        description,
        lineKeys: selectedLineKeys,
      }),
    );
  };

  return (
    <div className="bg-white p-5 rounded-xl">
      <Toaster position="top-right" />
      <div className="flex items-center gap-3 mb-5 pb-4 border-b">
        <Link
          to={`/dashboard/order/details/${orderId}`}
          className="text-slate-400 hover:text-[#1a6b3c] transition-colors"
        >
          <FaArrowLeft size={14} />
        </Link>
        <h2 className="text-slate-700 font-bold text-lg flex items-center gap-2">
          <FaUndo className="text-[#1a6b3c]" size={16} />
          Request Return / Refund
        </h2>
      </div>

      {myOrder._id && (
        <div className="bg-[#f8fcf9] border border-[#d4eddf] rounded-xl p-4 mb-5">
          <p className="text-xs text-slate-500 mb-1">Order Reference</p>
          <p className="font-bold text-slate-700">
            #{myOrder._id?.toString().slice(-8).toUpperCase()}
          </p>
          <p className="text-sm text-slate-500 mt-1">
            {myOrder.date} &nbsp;·&nbsp; ${myOrder.price}
          </p>
        </div>
      )}

      {!canReturn && myOrder._id && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-700 text-sm">
          Return requests can only be submitted for delivered and paid (or COD)
          orders.
        </div>
      )}

      {canReturn && availableLines.length === 0 && myOrder._id && (
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-600 text-sm">
          All items in this order already have an active or completed return.
        </div>
      )}

      {canReturn && availableLines.length > 0 && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <h3 className="text-slate-600 font-semibold text-sm mb-1">
              Select products to return *
            </h3>
            <p className="text-xs text-slate-400 mb-3">
              Only the seller of each selected product will receive your return
              request.
            </p>
            <div className="flex flex-col gap-4">
              {[...groupedLines.entries()].map(([shopName, lines]) => (
                <div key={shopName}>
                  <p className="text-xs font-semibold text-[#1a6b3c] uppercase tracking-wide mb-2">
                    {shopName}
                  </p>
                  <div className="flex flex-col gap-2">
                    {lines.map((line) => (
                      <label
                        key={line.lineKey}
                        className={`flex items-start gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                          selectedLineKeys.includes(line.lineKey)
                            ? "border-[#1a6b3c] bg-[#f0faf4]"
                            : "border-gray-100 hover:border-[#c6e8d5]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedLineKeys.includes(line.lineKey)}
                          onChange={() => toggleLine(line.lineKey)}
                          className="mt-1 accent-[#1a6b3c]"
                        />
                        <img
                          src={line.images?.[0]}
                          alt={line.name}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-100"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-slate-700 font-medium text-sm">
                            {line.name}
                          </p>
                          <p className="text-slate-400 text-xs">
                            Qty: {line.quantity} &nbsp;·&nbsp; $
                            {line.lineTotal?.toFixed(2)}
                          </p>
                          {line.customizations?.length > 0 && (
                            <p className="text-[11px] text-slate-500 mt-1">
                              {line.customizations
                                .map(
                                  (c) =>
                                    `${c.optionLabel}: ${c.choiceName}${
                                      c.extraCost > 0 ? ` (+$${c.extraCost})` : ""
                                    }`,
                                )
                                .join(" · ")}
                            </p>
                          )}
                          {line.buyerCustomRequest && (
                            <p className="text-[11px] text-slate-500 italic mt-0.5">
                              Request: {line.buyerCustomRequest}
                            </p>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-slate-600 font-semibold text-sm">
              Reason for Return *
            </label>
            <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-2">
              {REASONS.map((r) => (
                <label
                  key={r.value}
                  className={`flex items-center gap-3 p-3 border-2 rounded-xl cursor-pointer transition-all ${
                    reason === r.value
                      ? "border-[#1a6b3c] bg-[#f0faf4]"
                      : "border-gray-200 hover:border-[#2d9e5f]"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={reason === r.value}
                    onChange={(e) => setReason(e.target.value)}
                    className="accent-[#1a6b3c]"
                  />
                  <span className="text-slate-600 text-sm">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-slate-600 font-semibold text-sm">
              Additional Details{" "}
              <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={500}
              placeholder="Describe the issue in more detail…"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl outline-none focus:border-[#1a6b3c] text-sm text-slate-600 resize-none"
            />
          </div>

          {selectedLineKeys.length > 0 && (
            <div className="bg-[#f0faf4] border border-[#c6e8d5] rounded-xl p-4 text-sm text-slate-600">
              <p className="font-semibold text-[#1a6b3c] mb-3">
                Estimated Refund (selected items)
              </p>
              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Selected items value</span>
                  <span className="font-medium">
                    ${refundEstimate.selectedSubtotal.toFixed(2)}
                  </span>
                </div>
                {myOrder.payment_status === "paid" &&
                  refundEstimate.stripeShare > 0 && (
                    <div className="flex justify-between text-red-500">
                      <span>− Stripe processing fee share</span>
                      <span>−${refundEstimate.stripeShare.toFixed(2)}</span>
                    </div>
                  )}
                <div className="border-t border-[#c6e8d5] pt-2 flex justify-between">
                  <span className="font-semibold text-slate-700">
                    Estimated refund
                  </span>
                  <span className="text-xl font-bold text-[#1a6b3c]">
                    ${refundEstimate.estimatedRefund.toFixed(2)}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Delivery charges are not refunded on partial returns.
                {multiSellerSelection
                  ? " Items from multiple sellers will create separate return requests."
                  : " Only the selected product’s seller will review this return."}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={loader}
            className="w-full py-3 bg-[#1a6b3c] text-white font-bold rounded-xl hover:bg-[#145a30] transition-colors disabled:opacity-60"
          >
            {loader ? "Submitting…" : "Submit Return Request"}
          </button>
        </form>
      )}
    </div>
  );
};

export default ReturnRequest;
