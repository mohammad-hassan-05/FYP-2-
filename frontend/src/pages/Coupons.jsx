import React, { useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link, useNavigate } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { get_public_coupons } from "../store/reducers/couponReducer";
import toast, { Toaster } from "react-hot-toast";
import {
  FaTag,
  FaCopy,
  FaShoppingCart,
  FaPercent,
  FaDollarSign,
} from "react-icons/fa";

const formatDiscount = (coupon) => {
  if (coupon.discountType === "percentage") {
    const cap =
      coupon.maxDiscount > 0 ? ` (max $${coupon.maxDiscount})` : "";
    return `${coupon.discountValue}% off${cap}`;
  }
  return `$${coupon.discountValue} off`;
};

const formatExpiry = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const Coupons = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { publicCoupons, publicLoader } = useSelector((state) => state.coupon);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(get_public_coupons());
  }, []);

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success(`Coupon code "${code}" copied!`);
  };

  const goToCartWithCoupon = (code) => {
    if (!userInfo) {
      toast.error("Please login to use a coupon");
      navigate("/login");
      return;
    }
    navigate("/card", { state: { couponCode: code } });
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <Toaster position="top-right" />
      <Header />

      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute inset-0 bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full text-white">
              <h1 className="text-3xl font-bold">Coupons & Offers</h1>
              <div className="flex items-center gap-2 text-lg">
                <Link to="/" className="hover:text-[#a8e6c1] transition-colors">
                  Home
                </Link>
                <IoIosArrowForward className="text-sm" />
                <span>Coupons</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="text-center mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#1a6b3c] bg-[#e8f5ee] px-3 py-1 rounded-full mb-3">
              Save More
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-2">
              Available Coupons
            </h2>
            <p className="text-slate-500 max-w-xl mx-auto text-sm">
              Copy a code or click &quot;Use Now&quot; to apply it at checkout.
              Add items to your cart first, then apply the coupon on the cart page.
            </p>
          </div>

          {publicLoader ? (
            <div className="flex justify-center py-20">
              <div className="w-10 h-10 border-4 border-[#1a6b3c] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : publicCoupons.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
              <FaTag className="text-gray-200 text-5xl mx-auto mb-4" />
              <p className="text-slate-500 font-medium">No coupons available right now</p>
              <p className="text-slate-400 text-sm mt-2">
                Check back soon for new offers and discounts.
              </p>
              <Link
                to="/shops"
                className="inline-block mt-6 px-6 py-2.5 bg-[#1a6b3c] text-white rounded-lg font-semibold hover:bg-[#145a30] transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-3 md-lg:grid-cols-2 md:grid-cols-1 gap-5">
              {publicCoupons.map((coupon) => (
                <div
                  key={coupon._id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="bg-gradient-to-r from-[#1a6b3c] to-[#2d9e5f] px-5 py-4 text-white flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {coupon.discountType === "percentage" ? (
                        <FaPercent size={18} />
                      ) : (
                        <FaDollarSign size={18} />
                      )}
                      <span className="font-bold text-lg">
                        {formatDiscount(coupon)}
                      </span>
                    </div>
                    <FaTag className="opacity-60" />
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-400 mb-1">Coupon Code</p>
                        <p className="font-mono font-bold text-xl text-[#1a6b3c] tracking-wider truncate">
                          {coupon.code}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCode(coupon.code)}
                        className="shrink-0 flex items-center gap-1.5 px-3 py-2 border border-[#1a6b3c] text-[#1a6b3c] rounded-lg text-xs font-semibold hover:bg-[#f0faf4] transition-colors"
                      >
                        <FaCopy size={11} />
                        Copy
                      </button>
                    </div>

                    <ul className="text-xs text-slate-500 space-y-1.5 mb-5">
                      {coupon.minOrderAmount > 0 && (
                        <li>Min. order: ${coupon.minOrderAmount}</li>
                      )}
                      <li>Valid until: {formatExpiry(coupon.expiryDate)}</li>
                      {coupon.usageLimit > 0 && (
                        <li>
                          {Math.max(0, coupon.usageLimit - coupon.usedCount)} uses
                          remaining
                        </li>
                      )}
                    </ul>

                    <button
                      type="button"
                      onClick={() => goToCartWithCoupon(coupon.code)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#1a6b3c] text-white rounded-xl text-sm font-semibold hover:bg-[#145a30] transition-colors"
                    >
                      <FaShoppingCart size={13} />
                      Use Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Coupons;
