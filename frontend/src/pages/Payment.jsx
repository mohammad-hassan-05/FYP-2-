import React, { useState } from "react";
import Header from "./../components/Header";
import Footer from "./../components/Footer";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Stripe from "../components/Stripe";
import { useDispatch } from "react-redux";
import { confirm_cod_order } from "../store/reducers/orderReducer";
import toast from "react-hot-toast";

const Payment = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const price = state?.price;
  const items = state?.items;
  const orderId = state?.orderId;

  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [codLoading, setCodLoading] = useState(false);

  if (!state || !orderId) {
    return (
      <div>
        <Header />
        <section className="py-20 text-center">
          <h2 className="text-xl font-bold text-slate-700 mb-3">No order found</h2>
          <p className="text-slate-500 mb-6">
            Please complete checkout from your cart first.
          </p>
          <Link
            to="/card"
            className="px-6 py-2 bg-[#1a6b3c] text-white rounded-lg hover:bg-[#155a32]"
          >
            Go to Cart
          </Link>
        </section>
        <Footer />
      </div>
    );
  }

  const handleCodOrder = async () => {
    setCodLoading(true);
    const result = await dispatch(confirm_cod_order(orderId));
    setCodLoading(false);

    if (result.type.endsWith("/fulfilled")) {
      localStorage.removeItem("orderId");
      toast.success("Order placed! Pay cash on delivery.");
      navigate("/order/confirm?method=cod");
    } else {
      toast.error(result.payload?.error || "Could not confirm COD order");
    }
  };

  return (
    <div>
      <Header />

      <section className="bg-[#eeeeee]">
        <div className="w-[85%] lg:w-[90%] md:w-[90%] sm:w-[90%] mx-auto py-8 sm:py-16 mt-4 px-4 sm:px-0">
          <div className="flex flex-wrap md-lg:flex-col-reverse">
            <div className="w-7/12 md-lg:w-full">
              <div className="pr-2 md:pr-0">
                <div className="flex flex-wrap w-full">
                  <div
                    onClick={() => setPaymentMethod("stripe")}
                    className={`flex-1 min-w-[140px] md-lg:min-w-0 md-lg:w-full border-r md-lg:border-r-0 md-lg:border-b cursor-pointer py-4 px-4 sm:py-6 sm:px-8 lg:py-8 lg:px-12 ${paymentMethod === "stripe" ? "bg-white" : "bg-slate-100"} `}
                  >
                    <div className="flex flex-col gap-[3px] justify-center items-center">
                      <img
                        src="http://localhost:3000/images/payment/stripe.png"
                        alt="Stripe"
                      />
                    </div>

                    <span className="text-slate-600">Stripe</span>
                  </div>

                  <div
                    onClick={() => setPaymentMethod("cod")}
                    className={`flex-1 min-w-[140px] md-lg:min-w-0 md-lg:w-full border-r md-lg:border-r-0 cursor-pointer py-4 px-4 sm:py-6 sm:px-8 lg:py-8 lg:px-12 ${paymentMethod === "cod" ? "bg-white" : "bg-slate-100"} `}
                  >
                    <div className="flex flex-col gap-[3px] justify-center items-center">
                      <img
                        src="http://localhost:3000/images/payment/cod.jpg"
                        alt="Cash on Delivery"
                      />
                    </div>

                    <span className="text-slate-600">COD</span>
                  </div>
                </div>

                {paymentMethod === "stripe" && (
                  <div>
                    <Stripe orderId={orderId} price={price} />
                  </div>
                )}

                {paymentMethod === "cod" && (
                  <div className="w-full px-4 py-8 bg-white shadow-sm">
                    <p className="text-slate-600 text-sm mb-4">
                      Pay with cash when your order is delivered. No online payment
                      required now.
                    </p>
                    <button
                      type="button"
                      onClick={handleCodOrder}
                      disabled={codLoading}
                      className="px-10 py-2 rounded-sm hover:shadow-green-500/20 hover:shadow-lg bg-[#1a6b3c] text-white disabled:opacity-60"
                    >
                      {codLoading ? "Confirming..." : "Place COD Order"}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="w-5/12 md-lg:w-full md-lg:mb-6">
              <div className="pl-2 md:pl-0">
                <div className="bg-white shadow p-5 text-slate-600 flex flex-col gap-3">
                  <h2 className="font-bold text-lg">Order Summary</h2>

                  <div className="flex justify-between items-center">
                    <span>{items} Items and Shipping Fee Included</span>
                    <span>${price}</span>
                  </div>

                  <div className="flex justify-between items-center font-semibold">
                    <span>Total Amount</span>
                    <span className="text-lg text-[#1a6b3c]">${price}</span>
                  </div>

                  {paymentMethod === "cod" && (
                    <p className="text-xs text-[#1a6b3c] bg-[#e8f5ee] px-3 py-2 rounded-lg">
                      Payment method: Cash on Delivery
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Payment;
