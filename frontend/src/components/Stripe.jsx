import React, { useState } from "react";

import { loadStripe } from "@stripe/stripe-js";

import { Elements } from "@stripe/react-stripe-js";

import CheckoutForm from "./CheckoutForm";

import api from "../api/api";



const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);



const Stripe = ({ price, orderId }) => {

  const [clientSecret, setClientSecret] = useState("");

  const [paymentSteps, setPaymentSteps] = useState([]);

  const [currentStep, setCurrentStep] = useState(0);

  const [platformFeeTotal, setPlatformFeeTotal] = useState(0);

  const [returnUrl, setReturnUrl] = useState("");

  const [paymentError, setPaymentError] = useState("");

  const [starting, setStarting] = useState(false);



  const appearance = {

    theme: "stripe",

  };



  const options = {

    appearance,

    clientSecret,

  };



  const activeStep = paymentSteps[currentStep];

  const totalSteps = paymentSteps.length || 1;



  const create_payment = async () => {

    setStarting(true);

    setPaymentError("");

    try {

      const { data } = await api.post("/order/create-payment", { orderId });



      if (!data.clientSecret) {

        throw new Error("Could not start payment. Please try again.");

      }



      const steps = data.paymentIntents?.length

        ? data.paymentIntents

        : [

            {

              clientSecret: data.clientSecret,

              amount: data.amount,

              platformFee: data.platformFeeTotal,

              shopName: "Order total",

              step: 1,

              totalSteps: 1,

            },

          ];



      setPaymentSteps(steps);

      setCurrentStep(0);

      setClientSecret(steps[0].clientSecret);

      setPlatformFeeTotal(data.platformFeeTotal || 0);

      setReturnUrl(

        data.returnUrl ||

          `${window.location.origin}/order/confirm?orderId=${encodeURIComponent(orderId)}`,

      );

    } catch (error) {

      setPaymentError(

        error.response?.data?.error ||

          error.message ||

          "Could not start payment.",

      );

    } finally {

      setStarting(false);

    }

  };



  const handlePaymentSuccess = () => {

    const nextStep = currentStep + 1;

    if (nextStep < paymentSteps.length) {

      setCurrentStep(nextStep);

      setClientSecret(paymentSteps[nextStep].clientSecret);

      return;

    }



    window.location.href = returnUrl;

  };



  return (

    <div className="mt-4">

      {clientSecret ? (

        <>

          {totalSteps > 1 && (

            <p className="text-sm font-medium text-slate-700 mb-2">

              Payment {currentStep + 1} of {totalSteps}

              {activeStep?.shopName ? ` - ${activeStep.shopName}` : ""}

            </p>

          )}

          <p className="text-xs text-slate-500 mb-3 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">

            {totalSteps > 1 ? (

              <>

                This step amount:{" "}

                <strong>${Number(activeStep?.amount || 0).toFixed(2)}</strong>

                {Number(activeStep?.platformFee || 0) > 0 && (

                  <>

                    {" "}

                    (includes ${Number(activeStep.platformFee).toFixed(2)} platform

                    fee collected by Stripe)

                  </>

                )}

                . Order total:{" "}

                <strong>${Number(price || 0).toFixed(2)}</strong>.

              </>

            ) : (

              <>

                Order total:{" "}

                <strong>${Number(price || 0).toFixed(2)}</strong>

                {platformFeeTotal > 0 && (

                  <>

                    {" "}

                    (includes ${platformFeeTotal.toFixed(2)} platform fee collected

                    by Stripe)

                  </>

                )}

                .

              </>

            )}

          </p>

          <Elements key={`${currentStep}-${clientSecret}`} options={options} stripe={stripePromise}>

            <CheckoutForm

              orderId={orderId}

              returnUrl={returnUrl}

              onPaymentSuccess={handlePaymentSuccess}

              isLastStep={currentStep + 1 >= totalSteps}

            />

          </Elements>

        </>

      ) : (

        <>

          <button

            onClick={create_payment}

            disabled={starting}

            className="px-10 py-[6px] rounded-sm hover:shadow-green-700/30 hover:shadow-lg bg-green-700 text-white disabled:opacity-60"

          >

            {starting ? "Starting..." : "Start Payment"}

          </button>

          {paymentError && (

            <p className="mt-2 text-sm text-red-600">{paymentError}</p>

          )}

        </>

      )}

    </div>

  );

};



export default Stripe;


