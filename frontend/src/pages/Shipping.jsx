import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { place_order } from "../store/reducers/orderReducer";
import { getLineUnitPrice, getLineTotal } from "../utils/orderPricing";
import {
  get_addresses,
  add_address,
  messageClear,
} from "../store/reducers/addressReducer";
import { FaMapMarkerAlt, FaPlus, FaCheck } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";

const EMPTY_FORM = {
  name: "",
  address: "",
  phone: "",
  post: "",
  province: "",
  city: "",
  area: "",
};

const Shipping = () => {
  const { state } = useLocation();
  const {
    products = [],
    price = 0,
    subtotal = 0,
    discountAmount = 0,
    shipping_fee = 0,
    items = 0,
    couponCode = null,
  } = state || {};
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { userInfo } = useSelector((state) => state.auth);
  const { addresses, successMessage, errorMessage, loader } = useSelector(
    (state) => state.address,
  );

  const [selectedId, setSelectedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formState, setFormState] = useState(EMPTY_FORM);

  useEffect(() => {
    if (!products.length) {
      navigate("/card");
    }
  }, [products.length, navigate]);

  useEffect(() => {
    if (userInfo?.id) {
      dispatch(get_addresses(userInfo.id));
    }
  }, [userInfo]);

  useEffect(() => {
    if (addresses.length > 0 && !selectedId) {
      const def = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedId(def._id);
    }
  }, [addresses]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setShowForm(false);
      setFormState(EMPTY_FORM);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  const inputHandle = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  const saveAddress = (e) => {
    e.preventDefault();
    if (!userInfo?.id) {
      toast.error("Please login to save an address");
      navigate("/login");
      return;
    }
    const { name, address, phone, post, province, city, area } = formState;
    if (name && address && phone && post && province && city && area) {
      dispatch(add_address({ customerId: userInfo.id, ...formState }));
    } else {
      toast.error("Please fill in all fields");
    }
  };

  const selectedAddress = addresses.find((a) => a._id === selectedId);

  const placeOrder = async () => {
    if (!selectedAddress) {
      toast.error("Please select a delivery address");
      return;
    }
    const result = await dispatch(
      place_order({
        price,
        products,
        shipping_fee,
        items,
        shippingInfo: selectedAddress,
        userId: userInfo.id,
        navigate,
        couponCode: couponCode || null,
      }),
    );
    if (result.type.endsWith("/rejected")) {
      toast.error(result.payload?.error || "Failed to place order");
    }
  };

  return (
    <div>
      <Toaster position="top-right" />
      <Header />

      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute left-0 top-0 w-full h-full bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full w-full text-white">
              <h2 className="text-3xl font-bold">Shipping</h2>
              <div className="flex justify-center items-center gap-2 text-2xl w-full">
                <Link to="/">Home</Link>
                <span className="pt-1">
                  <IoIosArrowForward />
                </span>
                <span>Shipping</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#eeeeee]">
        <div className="w-[85%] mx-auto py-8 sm:py-16 px-2 sm:px-0">
          <div className="w-full flex flex-wrap gap-6">
            {/* LEFT */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col gap-4">
                {/* Saved Addresses */}
                <div className="bg-white p-6 shadow-sm rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-slate-700 font-bold text-lg flex items-center gap-2">
                      <FaMapMarkerAlt className="text-[#1a6b3c]" />
                      Delivery Address
                    </h2>
                    {addresses.length < 5 && (
                      <button
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center gap-1 text-sm text-[#1a6b3c] font-semibold border border-[#1a6b3c] px-3 py-1.5 rounded-lg hover:bg-[#f0faf4] transition-colors"
                      >
                        <FaPlus size={11} />
                        Add New
                      </button>
                    )}
                  </div>

                  {addresses.length === 0 && !showForm && (
                    <div className="text-center py-8">
                      <FaMapMarkerAlt className="text-gray-300 text-4xl mx-auto mb-3" />
                      <p className="text-slate-500 mb-3">No saved addresses yet</p>
                      <button
                        onClick={() => setShowForm(true)}
                        className="px-4 py-2 bg-[#1a6b3c] text-white rounded-lg text-sm font-semibold hover:bg-[#145a30] transition-colors"
                      >
                        Add Your First Address
                      </button>
                    </div>
                  )}

                  {/* Address Cards */}
                  {addresses.length > 0 && (
                    <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-3 mb-4">
                      {addresses.map((addr) => (
                        <div
                          key={addr._id}
                          onClick={() => setSelectedId(addr._id)}
                          className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                            selectedId === addr._id
                              ? "border-[#1a6b3c] bg-[#f0faf4]"
                              : "border-gray-200 hover:border-[#2d9e5f]"
                          }`}
                        >
                          {selectedId === addr._id && (
                            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#1a6b3c] flex items-center justify-center">
                              <FaCheck className="text-white text-[9px]" />
                            </span>
                          )}
                          {addr.isDefault && (
                            <span className="inline-block text-[10px] font-bold bg-[#1a6b3c] text-white px-2 py-0.5 rounded-full mb-2">
                              Default
                            </span>
                          )}
                          <p className="font-semibold text-slate-700">
                            {addr.name}
                          </p>
                          <p className="text-slate-500 text-sm mt-0.5">
                            {addr.phone}
                          </p>
                          <p className="text-slate-500 text-sm">
                            {addr.address}, {addr.area}
                          </p>
                          <p className="text-slate-500 text-sm">
                            {addr.city}, {addr.province} {addr.post}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Address Form */}
                  {showForm && (
                    <div className="border-t pt-4 mt-2">
                      <h3 className="text-slate-600 font-semibold mb-3">
                        New Address ({addresses.length}/5)
                      </h3>
                      <form onSubmit={saveAddress}>
                        <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-4 text-slate-600">
                          {[
                            { label: "Full Name", name: "name" },
                            { label: "Phone", name: "phone" },
                            { label: "Address", name: "address" },
                            { label: "Area", name: "area" },
                            { label: "City", name: "city" },
                            { label: "Province", name: "province" },
                            { label: "Postal Code", name: "post" },
                          ].map(({ label, name }) => (
                            <div key={name} className="flex flex-col gap-1">
                              <label className="text-sm font-medium">
                                {label}
                              </label>
                              <input
                                name={name}
                                value={formState[name]}
                                onChange={inputHandle}
                                className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-[#1a6b3c] rounded-lg text-sm"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-3 mt-4">
                          <button
                            type="submit"
                            disabled={loader}
                            className="px-5 py-2 bg-[#1a6b3c] text-white text-sm font-semibold rounded-lg hover:bg-[#145a30] transition-colors disabled:opacity-60"
                          >
                            {loader ? "Saving…" : "Save Address"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setShowForm(false);
                              setFormState(EMPTY_FORM);
                            }}
                            className="px-5 py-2 border border-gray-200 text-slate-600 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>

                {/* Products list */}
                {products.map((p, i) => (
                  <div key={i} className="bg-white p-4 rounded-xl shadow-sm">
                    <h2 className="text-slate-700 font-bold mb-3 pb-2 border-b">
                      {p.shopName}
                    </h2>
                    {p.products.map((pt, j) => {
                      const unitPrice = getLineUnitPrice(pt);
                      const lineTotal = getLineTotal(pt);
                      return (
                      <div
                        key={j}
                        className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0"
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <img
                            className="w-16 h-16 object-cover rounded-lg shrink-0"
                            src={pt.productInfo.images[0]}
                            alt=""
                          />
                          <div className="text-slate-600 min-w-0">
                            <p className="font-semibold text-sm">
                              {pt.productInfo.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              Brand: {pt.productInfo.brand} · Qty: {pt.quantity}
                            </p>
                            {pt.customizations?.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {pt.customizations.map((c, ci) => (
                                  <span
                                    key={ci}
                                    className="inline-flex items-center gap-1 text-[10px] bg-[#e8f5ee] text-[#1a6b3c] px-1.5 py-0.5 rounded-full"
                                  >
                                    {c.choiceImage && (
                                      <img
                                        src={c.choiceImage}
                                        alt=""
                                        className="w-4 h-4 rounded-full object-cover"
                                      />
                                    )}
                                    {c.optionLabel}: {c.choiceName}
                                    {c.extraCost > 0 && ` (+$${c.extraCost})`}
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
                        <div className="text-right text-slate-600 shrink-0 ml-2">
                          <p className="font-bold text-[#1a6b3c]">
                            ${lineTotal}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            ${unitPrice} each
                          </p>
                          {(pt.customizationCost || 0) > 0 && (
                            <p className="text-[10px] text-[#1a6b3c]">
                              incl. +${pt.customizationCost} custom
                            </p>
                          )}
                        </div>
                      </div>
                    );})}
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT — Order Summary */}
            <div className="w-[300px] md-lg:w-full shrink-0">
              <div className="bg-white p-5 rounded-xl shadow-sm sticky top-4">
                <h2 className="text-xl font-bold text-slate-700 mb-4">
                  Order Summary
                </h2>

                {selectedAddress && (
                  <div className="mb-4 p-3 bg-[#f0faf4] rounded-lg border border-[#c6e8d5]">
                    <p className="text-xs font-semibold text-[#1a6b3c] mb-1">
                      Delivering to
                    </p>
                    <p className="text-sm font-semibold text-slate-700">
                      {selectedAddress.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedAddress.address}, {selectedAddress.city}
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-3 text-slate-600 text-sm">
                  {discountAmount > 0 && (
                    <>
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>${subtotal || price + discountAmount}</span>
                      </div>
                      <div className="flex justify-between text-[#1a6b3c] font-semibold">
                        <span>Coupon ({couponCode})</span>
                        <span>- ${discountAmount}</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between">
                    <span>Items Total</span>
                    <span>${price}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span>${shipping_fee}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t">
                    <span>Total</span>
                    <span className="text-[#1a6b3c]">
                      ${price + shipping_fee}
                    </span>
                  </div>
                </div>

                <button
                  onClick={placeOrder}
                  disabled={!selectedAddress}
                  className={`w-full mt-5 py-3 rounded-xl text-sm font-bold uppercase tracking-wide transition-all ${
                    selectedAddress
                      ? "bg-[#1a6b3c] text-white hover:bg-[#145a30] hover:shadow-lg"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  Place Order
                </button>

                {!selectedAddress && (
                  <p className="text-xs text-center text-red-400 mt-2">
                    Select a delivery address to continue
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Shipping;
