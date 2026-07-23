import React, { useEffect, useState } from "react";
import {
  PaymentElement,
  LinkAuthenticationElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

const getReturnUrl = (orderId) => {
  const base = `${window.location.origin}/order/confirm`;
  return orderId ? `${base}?orderId=${encodeURIComponent(orderId)}` : base;
};

const CheckoutForm = ({
  orderId,
  returnUrl: returnUrlProp,
  onPaymentSuccess,
  isLastStep = true,
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (orderId) {
      localStorage.setItem("orderId", orderId);
    }
  }, [orderId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) {
      setMessage("Payment form is still loading. Please wait a moment.");
      return;
    }

    setIsLoading(true);
    setMessage("Processing payment...");

    const returnUrl = returnUrlProp || getReturnUrl(orderId);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: returnUrl,
        },
        redirect: isLastStep ? "always" : "if_required",
      });

      if (error) {
        if (error.type === "card_error" || error.type === "validation_error") {
          setMessage(error.message || "Payment failed. Please try again.");
        } else {
          setMessage(error.message || "An unexpected error occurred.");
        }
        setIsLoading(false);
        return;
      }

      if (
        paymentIntent?.status === "succeeded" ||
        paymentIntent?.status === "processing"
      ) {
        if (!isLastStep && onPaymentSuccess) {
          setMessage("Payment step complete. Loading next seller payment...");
          onPaymentSuccess(paymentIntent);
          setIsLoading(false);
          return;
        }

        if (isLastStep && paymentIntent.status === "processing") {
          setMessage("Redirecting to confirm your order...");
          window.location.href = returnUrl;
          return;
        }
      }

      setMessage("Redirecting to confirm your order...");
    } catch (err) {
      setMessage(err.message || "An unexpected error occurred.");
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={submit} id="payment-form">
      <LinkAuthenticationElement id="link-authentication-element" />

      <PaymentElement
        id="payment-element"
        options={{
          layout: "tabs",
        }}
      />

      <button
        disabled={isLoading || !stripe || !elements}
        id="submit"
        className="px-10 py-[6px] mt-4 rounded-sm hover:shadow-green-700/30 hover:shadow-lg bg-green-700 text-white disabled:opacity-60"
      >
        {isLoading
          ? "Processing..."
          : isLastStep
            ? "Pay Now"
            : "Pay This Seller"}
      </button>

      {message && (
        <p
          className={`mt-3 text-sm ${
            message.includes("Redirecting") || message.includes("complete")
              ? "text-green-700"
              : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
};

export default CheckoutForm;
