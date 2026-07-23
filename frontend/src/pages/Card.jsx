import React, { useEffect, useRef, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import {
  get_card_products,
  delete_card_product,
  messageClear,
  quantity_inc,
  quantity_dec,
} from "../store/reducers/cardReducer";
import {
  apply_coupon,
  remove_coupon,
  messageClear as couponClear,
} from "../store/reducers/couponReducer";
import toast from "react-hot-toast";
import { FaTag, FaTimes } from "react-icons/fa";
import { getLineUnitPrice, getLineTotal } from "../utils/orderPricing";

const Card = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);
  const {
    card_products,
    successMessage,
    price,
    buy_product_item,
    shipping_fee,
    outofstock_products,
  } = useSelector((state) => state.card);
  const {
    couponCode,
    discountAmount,
    successMessage: couponSuccess,
    errorMessage: couponError,
    loader: couponLoader,
  } = useSelector((state) => state.coupon);

  const [couponInput, setCouponInput] = useState("");
  const [pendingAutoApply, setPendingAutoApply] = useState(null);
  const lastAppliedRef = useRef({ code: "", amount: 0 });

  useEffect(() => {
    if (userInfo?.id) {
      dispatch(get_card_products(userInfo.id));
    }
  }, [userInfo?.id]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      dispatch(get_card_products(userInfo.id));
    }
  }, [successMessage]);

  useEffect(() => {
    if (couponSuccess) {
      toast.success(couponSuccess);
      dispatch(couponClear());
    }
    if (couponError) {
      toast.error(couponError);
      dispatch(couponClear());
    }
  }, [couponSuccess, couponError]);

  useEffect(() => {
    if (location.state?.couponCode) {
      setCouponInput(location.state.couponCode);
      setPendingAutoApply(location.state.couponCode);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state?.couponCode, location.pathname, navigate]);

  useEffect(() => {
    if (!pendingAutoApply || !userInfo?.id || price <= 0) return;
    dispatch(
      apply_coupon({ code: pendingAutoApply, orderAmount: price }),
    ).finally(() => setPendingAutoApply(null));
  }, [pendingAutoApply, price, userInfo?.id]);

  useEffect(() => {
    if (!couponCode || price <= 0) return;
    if (
      lastAppliedRef.current.code === couponCode &&
      lastAppliedRef.current.amount === price
    ) {
      return;
    }
    lastAppliedRef.current = { code: couponCode, amount: price };
    dispatch(apply_coupon({ code: couponCode, orderAmount: price }));
  }, [price, couponCode]);

  const inc = (quantity, stock, card_id) => {
    if (quantity + 1 <= stock) dispatch(quantity_inc(card_id));
  };
  const dec = (quantity, card_id) => {
    if (quantity - 1 !== 0) dispatch(quantity_dec(card_id));
  };

  const handleApplyCoupon = () => {
    if (!userInfo?.id) {
      toast.error("Please login to apply a coupon");
      navigate("/login");
      return;
    }
    if (!couponInput.trim()) return toast.error("Enter a coupon code");
    lastAppliedRef.current = {
      code: couponInput.trim(),
      amount: price,
    };
    dispatch(apply_coupon({ code: couponInput.trim(), orderAmount: price }));
  };

  const handleRemoveCoupon = () => {
    dispatch(remove_coupon());
    setCouponInput("");
    lastAppliedRef.current = { code: "", amount: 0 };
  };

  const finalPrice = Math.max(0, price - discountAmount);

  const redirect = () => {
    navigate("/shipping", {
      state: {
        products: card_products,
        price: finalPrice,
        subtotal: price,
        discountAmount,
        shipping_fee,
        items: buy_product_item,
        couponCode: couponCode || null,
      },
    });
  };

  return (
    <div>
      <Header />

      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute left-0 top-0 w-full h-full bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full w-full text-white">
              <h2 className="text-3xl font-bold">Shopping Cart</h2>
              <div className="flex justify-center items-center gap-2 text-2xl w-full">
                <Link to="/">Home</Link>
                <span className="pt-1"><IoIosArrowForward /></span>
                <span>Cart</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#eeeeee]">
        <div className="w-[85%] lg:w-[90%] md:w-[90%] sm:w-[90%] mx-auto py-8 sm:py-16 px-2 sm:px-0">
          {card_products.length > 0 || outofstock_products.length > 0 ? (
            <div className="flex flex-wrap gap-6">
              {/* Left — products */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-col gap-3">
                  <div className="bg-white p-4 rounded-xl shadow-sm">
                    <h2 className="text-md text-[#1a6b3c] font-semibold">
                      In Stock ({card_products.length} shop{card_products.length !== 1 ? "s" : ""})
                    </h2>
                  </div>

                  {card_products.map((p, i) => (
                    <div key={i} className="bg-white p-4 rounded-xl shadow-sm flex flex-col gap-3">
                      <h2 className="text-slate-700 font-bold border-b pb-2">{p.shopName}</h2>

                      {p.products.map((pt, j) => (
                        <div key={j} className="w-full flex flex-wrap items-center gap-3">
                          <div className="flex gap-3 flex-1 min-w-0 items-center">
                            <img className="w-[70px] h-[70px] rounded-lg object-cover" src={pt.productInfo.images[0]} alt="" />
                            <div className="text-slate-600 min-w-0">
                              <h2 className="font-semibold text-sm truncate">{pt.productInfo.name}</h2>
                              <span className="text-xs text-slate-400">Brand: {pt.productInfo.brand}</span>
                              {pt.customizations?.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {pt.customizations.map((c, ci) => (
                                    <span key={ci} className="inline-flex items-center gap-1 text-[10px] bg-[#e8f5ee] text-[#1a6b3c] px-1.5 py-0.5 rounded-full font-medium">
                                      {c.choiceImage && (
                                        <img src={c.choiceImage} alt="" className="w-4 h-4 rounded-full object-cover" />
                                      )}
                                      {c.optionLabel}: {c.choiceName}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {pt.buyerCustomRequest && (
                                <p className="text-[10px] text-slate-500 mt-1 italic line-clamp-2">
                                  Request: {pt.buyerCustomRequest}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-[#1a6b3c] font-bold">
                              ${getLineTotal(pt)}
                            </p>
                            <p className="text-xs text-slate-400">
                              ${getLineUnitPrice(pt)} × {pt.quantity}
                            </p>
                            {pt.productInfo.discount > 0 && (
                              <p className="text-xs line-through text-slate-400">${pt.productInfo.price}</p>
                            )}
                            {(pt.customizationCost || 0) > 0 && (
                              <p className="text-xs text-[#1a6b3c]">+${pt.customizationCost} custom / unit</p>
                            )}
                          </div>

                            <div className="flex bg-slate-100 rounded-lg h-[32px] items-center text-sm">
                              <button onClick={() => dec(pt.quantity, pt._id)} className="px-3 hover:bg-slate-200 h-full rounded-l-lg">-</button>
                              <span className="px-3">{pt.quantity}</span>
                              <button onClick={() => inc(pt.quantity, pt.productInfo.stock, pt._id)} className="px-3 hover:bg-slate-200 h-full rounded-r-lg">+</button>
                            </div>

                            <button
                              onClick={() => dispatch(delete_card_product(pt._id))}
                              className="text-red-400 hover:text-red-600 transition-colors text-xs font-semibold"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}

                  {outofstock_products.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        <h2 className="text-red-500 font-semibold">Out of Stock ({outofstock_products.length})</h2>
                      </div>
                      <div className="bg-white p-4 rounded-xl shadow-sm">
                        {outofstock_products.map((p, i) => (
                          <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0">
                            <img className="w-[60px] h-[60px] rounded-lg object-cover opacity-60" src={p.products[0].images[0]} alt="" />
                            <div className="text-slate-400">
                              <p className="font-semibold text-sm">{p.products[0].name}</p>
                              <p className="text-xs">Out of stock</p>
                            </div>
                            <button onClick={() => dispatch(delete_card_product(p._id))} className="ml-auto text-red-400 hover:text-red-600 text-xs font-semibold">Remove</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right — order summary */}
              <div className="w-[300px] md-lg:w-full shrink-0">
                {card_products.length > 0 && (
                  <div className="bg-white p-5 rounded-xl shadow-sm sticky top-4 flex flex-col gap-4">
                    <h2 className="text-xl font-bold text-slate-700">Order Summary</h2>

                    <div className="flex flex-col gap-2 text-sm text-slate-600">
                      <div className="flex justify-between">
                        <span>Subtotal ({buy_product_item} items)</span>
                        <span>${price}</span>
                      </div>
                      {discountAmount > 0 && (
                        <div className="flex justify-between text-[#1a6b3c] font-semibold">
                          <span className="flex items-center gap-1">
                            <FaTag size={11} /> Coupon ({couponCode})
                          </span>
                          <span>- ${discountAmount}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Shipping Fee</span>
                        <span>${shipping_fee}</span>
                      </div>
                      <div className="flex justify-between font-bold text-base pt-2 border-t">
                        <span>Total</span>
                        <span className="text-[#1a6b3c]">${finalPrice + shipping_fee}</span>
                      </div>
                    </div>

                    {/* Coupon */}
                    {couponCode ? (
                      <div className="flex items-center justify-between bg-[#f0faf4] border border-[#c6e8d5] rounded-lg px-3 py-2">
                        <div className="flex items-center gap-2 text-[#1a6b3c] text-sm font-semibold">
                          <FaTag size={12} />
                          <span>{couponCode} applied</span>
                        </div>
                        <button onClick={handleRemoveCoupon} className="text-gray-400 hover:text-red-500 transition-colors">
                          <FaTimes size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                          onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                          className="flex-1 px-3 py-2 border border-slate-200 outline-none focus:border-[#1a6b3c] rounded-lg text-sm"
                          type="text"
                          placeholder="Enter coupon code"
                        />
                        <button
                          onClick={handleApplyCoupon}
                          disabled={couponLoader}
                          className="px-4 py-2 bg-[#1a6b3c] text-white rounded-lg text-sm font-semibold hover:bg-[#145a30] transition-colors disabled:opacity-60 uppercase"
                        >
                          {couponLoader ? "…" : "Apply"}
                        </button>
                      </div>
                    )}

                    <button
                      onClick={redirect}
                      className="w-full py-3 rounded-xl bg-[#1a6b3c] text-sm text-white font-bold uppercase hover:bg-[#145a30] hover:shadow-lg transition-all"
                    >
                      Proceed to Checkout ({buy_product_item})
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-slate-400 mb-4">Your cart is empty</p>
              <Link className="px-5 py-2 bg-[#1a6b3c] text-white rounded-lg font-semibold hover:bg-[#145a30] transition-colors" to="/shops">
                Shop Now
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Card;
