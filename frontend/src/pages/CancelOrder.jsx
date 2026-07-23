import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import errorImg from "../assets/error.png";

const CancelOrder = () => {
  const [params] = useSearchParams();
  const orderId = params.get("orderId") || localStorage.getItem("orderId") || "";

  return (
    <div className="min-h-screen w-full flex justify-center items-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        <img src={errorImg} alt="" className="mx-auto mb-4 h-20 w-20" />
        <h2 className="text-lg font-semibold text-slate-800">Payment cancelled</h2>
        <p className="mt-2 text-sm text-slate-600">
          Your payment was not completed. You can return to checkout and try again
          when you are ready.
        </p>
        {orderId ? (
          <p className="mt-2 text-xs text-slate-400">Order reference: {orderId}</p>
        ) : null}
        <div className="mt-6 flex flex-col gap-2">
          <Link
            to="/payment"
            state={orderId ? { orderId } : undefined}
            className="rounded bg-green-600 px-4 py-2 text-sm text-white"
          >
            Back to payment
          </Link>
          <Link
            to="/card"
            className="rounded bg-slate-200 px-4 py-2 text-sm text-slate-800"
          >
            Return to cart
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CancelOrder;
