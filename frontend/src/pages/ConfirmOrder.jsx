import React, { useEffect, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import errorImg from "../assets/error.png";
import successImg from "../assets/success.png";
import { Link } from "react-router-dom";
import api from "../api/api";

const getReturnUrl = (orderId) => {
  const base = `${window.location.origin}/order/confirm`;
  return orderId ? `${base}?orderId=${encodeURIComponent(orderId)}` : base;
};

const ConfirmOrder = () => {
  const [status, setStatus] = useState({
    type: "loading",
    text: "Processing your payment...",
  });

  useEffect(() => {
    let cancelled = false;

    const fail = (text) => {
      if (!cancelled) {
        setStatus({ type: "error", text });
      }
    };

    const succeed = (text = "Order placed successfully.") => {
      if (!cancelled) {
        localStorage.removeItem("orderId");
        setStatus({ type: "success", text });
      }
    };

    const timeoutId = window.setTimeout(() => {
      fail(
        "Payment is taking too long. Check My Orders for status, or try checkout again.",
      );
    }, 25000);

    const run = async () => {
      const params = new URLSearchParams(window.location.search);
      const isCod = params.get("method") === "cod";
      const redirectStatus = params.get("redirect_status");
      const orderId =
        params.get("orderId") || localStorage.getItem("orderId") || "";
      const clientSecret = params.get("payment_intent_client_secret");
      const returnUrl = getReturnUrl(orderId);

      if (isCod) {
        window.clearTimeout(timeoutId);
        succeed();
        return;
      }

      if (redirectStatus === "canceled") {
        window.clearTimeout(timeoutId);
        setStatus({
          type: "cancelled",
          text: "Payment was cancelled. You can try again when ready.",
        });
        return;
      }

      if (redirectStatus === "failed") {
        window.clearTimeout(timeoutId);
        fail("Payment failed. Please try again.");
        return;
      }

      if (!orderId) {
        window.clearTimeout(timeoutId);
        fail("Order not found. Please go back to your cart and try again.");
        return;
      }

      try {
        if (clientSecret) {
          const stripePublicKey = process.env.REACT_APP_STRIPE_PUBLIC_KEY;
          if (!stripePublicKey) {
            throw new Error("Stripe is not configured on this site.");
          }

          setStatus({ type: "loading", text: "Verifying payment with Stripe..." });

          const stripe = await loadStripe(stripePublicKey);
          if (!stripe) {
            throw new Error("Could not load Stripe. Please refresh and try again.");
          }

          const { paymentIntent, error } =
            await stripe.retrievePaymentIntent(clientSecret);

          if (error) {
            throw new Error(error.message);
          }

          if (paymentIntent.status === "requires_action") {
            setStatus({
              type: "loading",
              text: "Completing bank verification...",
            });

            const confirmResult = await stripe.confirmPayment({
              clientSecret,
              confirmParams: { return_url: returnUrl },
            });

            if (confirmResult.error) {
              throw new Error(confirmResult.error.message);
            }

            if (
              confirmResult.paymentIntent?.status !== "succeeded" &&
              confirmResult.paymentIntent?.status !== "processing"
            ) {
              return;
            }
          } else if (
            paymentIntent.status !== "succeeded" &&
            paymentIntent.status !== "processing"
          ) {
            throw new Error("Payment was not completed. Please try again.");
          }
        }

        setStatus({ type: "loading", text: "Confirming your order..." });

        const response = await api.get(`/order/confirm/${orderId}`);
        const data = response.data;

        if (data.partial) {
          window.clearTimeout(timeoutId);
          setStatus({
            type: "cancelled",
            text:
              data.error ||
              `Completed ${data.completed || 0} of ${data.total || 0} payments. Return to checkout to finish payment.`,
          });
          return;
        }

        if (data.processing) {
          throw new Error(
            data.message || "Payment is still processing. Please wait and refresh.",
          );
        }

        window.clearTimeout(timeoutId);
        succeed(data.message === "success" ? undefined : data.message);
      } catch (err) {
        window.clearTimeout(timeoutId);
        fail(
          err.response?.data?.error ||
            err.message ||
            "Could not confirm your order. Please try again.",
        );
      }
    };

    run();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, []);

  return (
    <div className="min-h-screen w-full flex justify-center items-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm text-center">
        {status.type === "loading" && (
          <>
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-600 border-t-transparent" />
            <h2 className="text-lg font-semibold text-slate-800">Please wait</h2>
            <p className="mt-2 text-sm text-slate-600">{status.text}</p>
          </>
        )}

        {(status.type === "error" || status.type === "cancelled") && (
          <>
            <img src={errorImg} alt="" className="mx-auto mb-4 h-20 w-20" />
            <h2 className="text-lg font-semibold text-red-600">
              {status.type === "cancelled" ? "Payment cancelled" : "Payment issue"}
            </h2>
            <p className="mt-2 text-sm text-slate-700">{status.text}</p>
            <div className="mt-6 flex flex-col gap-2">
              <Link
                to="/payment"
                className="rounded bg-green-600 px-4 py-2 text-sm text-white"
              >
                Try payment again
              </Link>
              <Link
                to="/dashboard/my-orders"
                className="rounded bg-slate-200 px-4 py-2 text-sm text-slate-800"
              >
                My Orders
              </Link>
            </div>
          </>
        )}

        {status.type === "success" && (
          <>
            <img src={successImg} alt="" className="mx-auto mb-4 h-20 w-20" />
            <h2 className="text-lg font-semibold text-green-700">Success</h2>
            <p className="mt-2 text-sm text-slate-700">{status.text}</p>
            <Link
              to="/dashboard/my-orders"
              className="mt-6 inline-block rounded bg-green-600 px-4 py-2 text-sm text-white"
            >
              View my orders
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default ConfirmOrder;
