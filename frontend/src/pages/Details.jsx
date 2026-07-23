import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link, useNavigate, useParams } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import Rating from "../components/Rating";
import { FaHeart, FaFacebookF, FaTwitter, FaLinkedin, FaGithub, FaChevronDown, FaCheck } from "react-icons/fa";
import Reviews from "../components/Reviews";
import { useDispatch, useSelector } from "react-redux";
import { product_details } from "../store/reducers/homeReducer";
import toast from "react-hot-toast";
import {
  add_to_card,
  messageClear,
  add_to_wishlist,
} from "../store/reducers/cardReducer";
import { add_friend } from "../store/reducers/chatReducer";
import ProductCard from "../components/products/ProductCard";
import { getChoiceExtraCost, getDiscountedBasePrice } from "../utils/orderPricing";

const Details = () => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { product, relatedProducts, moreProducts, errorMessage: homeErrorMessage } = useSelector(
    (state) => state.home,
  );

  const { userInfo } = useSelector((state) => state.auth);
  const { errorMessage, successMessage } = useSelector((state) => state.card);
  useEffect(() => {
    dispatch(product_details(slug));
  }, [slug, dispatch]);

  useEffect(() => {
    if (product && userInfo) {
      dispatch(
        add_friend({
          sellerId: product.sellerId || "",
          userId: userInfo.id,
        }),
      );
    }
  }, [product, userInfo]);

  useEffect(() => {
    if (homeErrorMessage) {
      toast.error(homeErrorMessage);
    }
  }, [homeErrorMessage]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage, dispatch]);
  const [image, setImage] = useState("");
  const [state, setState] = useState("reviews");  const [quantity, setQuantity] = useState(1);

  // Customization: { [optionLabel]: { choiceName, extraCost } }
  const [selectedCustomizations, setSelectedCustomizations] = useState({});
  const [buyerCustomRequest, setBuyerCustomRequest] = useState("");
  const [openCustomizationDropdown, setOpenCustomizationDropdown] = useState(null);

  useEffect(() => {
    setOpenCustomizationDropdown(null);
    setSelectedCustomizations({});
    setBuyerCustomRequest("");
  }, [slug]);

  const customizationCost = Object.values(selectedCustomizations).reduce(
    (sum, c) => sum + (Number(c?.extraCost) || 0),
    0,
  );

  const customizationList = Object.entries(selectedCustomizations)
    .filter(([, v]) => v)
    .map(([optionLabel, { choiceName, extraCost, choiceImage }]) => ({
      optionLabel,
      choiceName,
      extraCost,
      choiceImage: choiceImage || "",
    }));

  const handleChoiceSelect = (optionLabel, choiceName, extraCost, choiceImage = "") => {
    setSelectedCustomizations((prev) => {
      const isAlreadySelected =
        prev[optionLabel]?.choiceName === choiceName;
      if (isAlreadySelected) {
        const next = { ...prev };
        delete next[optionLabel];
        return next;
      }
      return {
        ...prev,
        [optionLabel]: {
          choiceName,
          extraCost: Number(extraCost) || 0,
          choiceImage,
        },
      };
    });
    setOpenCustomizationDropdown(null);
  };

  const clearCustomizationOption = (optionLabel) => {
    setSelectedCustomizations((prev) => {
      const next = { ...prev };
      delete next[optionLabel];
      return next;
    });
    setOpenCustomizationDropdown(null);
  };

  useEffect(() => {
    const closeDropdown = (e) => {
      if (!e.target.closest("[data-customization-dropdown]")) {
        setOpenCustomizationDropdown(null);
      }
    };
    document.addEventListener("click", closeDropdown);
    return () => document.removeEventListener("click", closeDropdown);
  }, []);

  const inc = () => {
    if (quantity >= product.stock) {
      toast.error("Out of Stock");
    } else {
      setQuantity(quantity + 1);
    }
  };

  const dec = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };
  const add_card = () => {
    if (userInfo) {
      dispatch(
        add_to_card({
          userId: userInfo.id,
          quantity,
          productId: product._id,
          customizations: customizationList,
          customizationCost,
          buyerCustomRequest: buyerCustomRequest.trim(),
        }),
      );
    } else {
      navigate("/login");
    }
  };
  const add_wishlist = () => {
    if (userInfo) {
      dispatch(
        add_to_wishlist({
          userId: userInfo.id,
          productId: product._id,
          name: product.name,
          price: product.price,
          image: product.images[0],
          discount: product.discount,
          rating: product.rating,
          slug: product.slug,
        }),
      );
    } else {
      navigate("/login");
    }
  };
  const buynow = () => {
    const finalUnitPrice = getDiscountedBasePrice(product) + customizationCost;

    const obj = [
      {
        sellerId: product.sellerId,
        shopName: product.shopName,
        price: quantity * finalUnitPrice,
        products: [
          {
            quantity,
            productInfo: {
              ...product,
              customizations: customizationList,
              customizationCost,
              buyerCustomRequest: buyerCustomRequest.trim(),
            },
            customizations: customizationList,
            customizationCost,
            buyerCustomRequest: buyerCustomRequest.trim(),
          },
        ],
      },
    ];

    navigate("/shipping", {
      state: {
        products: obj,
        price: finalUnitPrice * quantity,
        shipping_fee: 10,
        items: 1,
      },
    });
  };
  useEffect(() => {
    if (product?.images?.[0]) {
      setImage(product.images[0]);
    }
  }, [product]);

  const salePrice = getDiscountedBasePrice(product);

  if (!product?._id) {
    return (
      <div className="bg-slate-50 min-h-screen">
        <Header />
        <div className="flex flex-col items-center justify-center py-32 text-slate-500">
          {homeErrorMessage ? (
            <>
              <p className="text-lg font-semibold text-slate-700">
                {homeErrorMessage}
              </p>
              <Link
                to="/shop"
                className="mt-4 text-[#1a6b3c] font-semibold hover:underline"
              >
                Back to shop
              </Link>
            </>
          ) : (
            <p>Loading product...</p>
          )}
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-slate-50">
      <Header />
      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute left-0 top-0 w-full h-full bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full w-full text-white">
              <h2 className="text-3xl font-bold">Product Details</h2>
              <div className="flex justify-center items-center gap-2 text-2xl w-full">
                <Link to="/">Home</Link>
                <span className="pt-1">
                  <IoIosArrowForward />
                </span>
                <span>Product Details</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="bg-[#f8faf9] py-4 border-b border-gray-100">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <Link to="/" className="hover:text-[#1a6b3c] transition-colors">
              Home
            </Link>
            <IoIosArrowForward className="text-xs" />
            <Link to="/shop" className="hover:text-[#1a6b3c] transition-colors">
              Shop
            </Link>
            <IoIosArrowForward className="text-xs" />
            <span className="text-[#1a6b3c] font-medium truncate">
              {product?.name}
            </span>
          </div>
        </div>
      </section>

      <section className="bg-[#eef5f1] border-b border-[#d4e8dc]">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto py-8 sm:py-10 pb-12 sm:pb-16 px-4 sm:px-0">
          <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-6 md-lg:gap-8">
            <div className="space-y-3 w-full mx-auto">
              <div className="bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden p-3">
                <div className="h-[280px] sm:h-[320px] rounded-lg overflow-hidden bg-[#f0faf4] border border-[#d4e8dc]">
                  <img
                    className="w-full h-full object-contain p-2"
                    src={image || product.images?.[0]}
                    alt={product?.name}
                  />
                </div>
              </div>
              {product.images?.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 px-1">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setImage(img)}
                      className={`shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 bg-white shadow-sm transition-all ${
                        (image || product.images[0]) === img
                          ? "border-[#1a6b3c] ring-2 ring-[#1a6b3c]/25"
                          : "border-gray-200 hover:border-[#1a6b3c]/40"
                      }`}
                    >
                      <img
                        className="w-full h-full object-cover"
                        src={img}
                        alt={`${product.name} ${i + 1}`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-md p-6 md:p-8 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2">
                {product?.category && (
                  <span className="text-xs font-bold uppercase tracking-wide text-[#1a6b3c] bg-[#e8f5ee] px-3 py-1 rounded-full">
                    {product.category}
                  </span>
                )}
                {product?.discount > 0 && (
                  <span className="text-xs font-bold text-red-500 bg-red-50 px-3 py-1 rounded-full">
                    Save {product.discount}%
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-slate-800 leading-tight">
                {product?.name}
              </h1>

              <div className="flex items-center gap-3">
                <Rating ratings={product?.rating || 0} />
                <span className="text-sm text-slate-500">
                  ({product?.rating || 0} rating)
                </span>
              </div>

              <div className="py-4 border-y border-gray-200 bg-[#f8faf9] -mx-6 md:-mx-8 px-6 md:px-8">
                {product?.discount > 0 ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <span className="text-3xl font-bold text-[#1a6b3c]">
                      ${salePrice + customizationCost}
                    </span>
                    <span className="text-lg text-slate-400 line-through">
                      ${product.price}
                    </span>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-[#1a6b3c]">
                    ${(product?.price || 0) + customizationCost}
                  </span>
                )}
                {customizationCost > 0 && (
                  <p className="text-sm text-[#1a6b3c] font-medium mt-2">
                    Includes +${customizationCost} customization
                  </p>
                )}
              </div>

              <p className="text-slate-600 leading-relaxed">{product?.description}</p>

              <p className="text-sm text-slate-600">
                Sold by{" "}
                <Link
                  to={`/shop/${product.sellerId}`}
                  className="font-semibold text-[#1a6b3c] hover:underline"
                >
                  {product.shopName}
                </Link>
              </p>                {/* ── Customization Picker ── */}
                {product.customizationEnabled &&
                  product.customizationOptions?.length > 0 && (
                    <div className="my-4 flex flex-col gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-[#1a6b3c] bg-[#e8f5ee] px-2 py-0.5 rounded-full">
                          Customizable
                        </span>
                        <span className="text-xs text-slate-500">
                          Pick one, some, or all — optional
                        </span>
                        {customizationCost > 0 && (
                          <span className="text-xs text-slate-500">
                            +${customizationCost} selected
                          </span>
                        )}
                      </div>

                      {product.customizationOptions.map((opt, oi) => {
                        const selected = selectedCustomizations[opt.label];
                        const isOpen = openCustomizationDropdown === opt.label;

                        return (
                          <div
                            key={oi}
                            className="relative"
                            data-customization-dropdown
                          >
                            <label className="text-slate-700 font-semibold text-sm mb-2 block">
                              {opt.label}
                              <span className="text-slate-400 font-normal text-xs ml-2">
                                (optional)
                              </span>
                            </label>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenCustomizationDropdown(
                                  isOpen ? null : opt.label,
                                );
                              }}
                              className={`w-full flex items-center justify-between gap-3 px-4 py-3 border-2 rounded-xl bg-white transition-all text-left ${
                                isOpen || selected
                                  ? "border-[#1a6b3c] shadow-sm"
                                  : "border-gray-200 hover:border-[#1a6b3c]/50"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                {selected?.choiceImage ? (
                                  <img
                                    src={selected.choiceImage}
                                    alt={selected.choiceName}
                                    className="w-11 h-11 rounded-lg object-cover border border-[#c6e8d5] shrink-0"
                                  />
                                ) : selected ? (
                                  <span className="w-11 h-11 rounded-lg bg-[#1a6b3c] text-white flex items-center justify-center text-sm font-bold shrink-0">
                                    {selected.choiceName.charAt(0)}
                                  </span>
                                ) : (
                                  <span className="w-11 h-11 rounded-lg bg-gray-100 text-slate-400 flex items-center justify-center text-xs shrink-0">
                                    —
                                  </span>
                                )}
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-slate-700 truncate">
                                    {selected
                                      ? selected.choiceName
                                      : `Select ${opt.label}`}
                                  </p>
                                  {selected?.extraCost > 0 && (
                                    <p className="text-xs text-[#1a6b3c] font-semibold">
                                      +${selected.extraCost}
                                    </p>
                                  )}
                                  {!selected && (
                                    <p className="text-xs text-slate-400">
                                      Click to view options
                                    </p>
                                  )}
                                </div>
                              </div>
                              <FaChevronDown
                                className={`text-slate-400 shrink-0 transition-transform duration-200 ${
                                  isOpen ? "rotate-180 text-[#1a6b3c]" : ""
                                }`}
                              />
                            </button>

                            {isOpen && (
                              <div className="absolute z-30 top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden">
                                <div className="max-h-64 overflow-y-auto">
                                  {opt.choices.map((ch, ci) => {
                                    const isSelected =
                                      selected?.choiceName === ch.name;
                                    return (
                                      <button
                                        key={ci}
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleChoiceSelect(
                                            opt.label,
                                            ch.name,
                                            getChoiceExtraCost(ch),
                                            ch.image,
                                          );
                                        }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors border-b border-gray-50 last:border-0 ${
                                          isSelected
                                            ? "bg-[#e8f5ee]"
                                            : "hover:bg-[#f8fcf9]"
                                        }`}
                                      >
                                        {ch.image ? (
                                          <img
                                            src={ch.image}
                                            alt={ch.name}
                                            className="w-14 h-14 rounded-lg object-cover border border-gray-100 shrink-0"
                                          />
                                        ) : (
                                          <span className="w-14 h-14 rounded-lg bg-gray-100 text-slate-600 flex items-center justify-center text-sm font-semibold shrink-0">
                                            {ch.name.charAt(0)}
                                          </span>
                                        )}
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-semibold text-slate-800">
                                            {ch.name}
                                          </p>
                                          {getChoiceExtraCost(ch) > 0 ? (
                                            <p className="text-xs text-[#1a6b3c] font-medium mt-0.5">
                                              +${getChoiceExtraCost(ch)} extra
                                            </p>
                                          ) : (
                                            <p className="text-xs text-slate-400 mt-0.5">
                                              No extra charge
                                            </p>
                                          )}
                                        </div>
                                        {isSelected && (
                                          <FaCheck className="text-[#1a6b3c] shrink-0" />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                                {selected && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      clearCustomizationOption(opt.label);
                                    }}
                                    className="w-full py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 border-t border-gray-100"
                                  >
                                    Clear selection
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Selection summary */}
                      {customizationList.length > 0 && (
                        <div className="bg-[#f0faf4] border border-[#c6e8d5] rounded-lg px-3 py-2 text-xs text-slate-600">
                          <span className="font-semibold text-[#1a6b3c]">
                            Your customization:{" "}
                          </span>
                          {customizationList
                            .map((c) => `${c.optionLabel}: ${c.choiceName}`)
                            .join(" · ")}
                          {customizationCost > 0 && (
                            <span className="ml-2 font-bold text-[#1a6b3c]">
                              (+${customizationCost})
                            </span>
                          )}
                        </div>
                      )}

                      {product.allowCustomRequest !== false && (
                        <div>
                          <p className="text-slate-700 font-semibold text-sm mb-2">
                            Your custom request
                            <span className="text-slate-400 font-normal text-xs ml-2">
                              (optional)
                            </span>
                          </p>
                          <textarea
                            value={buyerCustomRequest}
                            onChange={(e) => setBuyerCustomRequest(e.target.value)}
                            placeholder='e.g. "I want my initials S.K embroidered inside the coat"'
                            rows={3}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm text-slate-600 resize-none"
                          />
                        </div>
                      )}
                    </div>
                  )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {product.stock ? (
                    <>
                      <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden h-12">
                        <button
                          type="button"
                          onClick={dec}
                          className="px-4 h-full hover:bg-gray-200 transition-colors font-bold text-lg"
                        >
                          -
                        </button>
                        <span className="px-5 font-semibold text-slate-800 min-w-[3rem] text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={inc}
                          className="px-4 h-full hover:bg-gray-200 transition-colors font-bold text-lg"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={add_card}
                        className="px-6 h-12 rounded-xl font-semibold bg-[#1a6b3c] text-white hover:bg-[#155a32] hover:shadow-lg hover:shadow-green-500/20 transition-all"
                      >
                        Add To Cart
                      </button>
                    </>
                  ) : (
                    <span className="text-red-500 font-semibold bg-red-50 px-4 py-2 rounded-xl">
                      Out of Stock
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={add_wishlist}
                    className="h-12 w-12 rounded-xl flex items-center justify-center bg-[#e8f5ee] text-[#1a6b3c] hover:bg-[#1a6b3c] hover:text-white transition-all"
                  >
                    <FaHeart />
                  </button>
                </div>

              <div className="grid grid-cols-2 xs:grid-cols-1 gap-4 py-4 border-t border-gray-100 text-sm">
                <div>
                  <p className="text-slate-500 mb-1">Availability</p>
                  <p
                    className={`font-semibold ${product.stock ? "text-[#1a6b3c]" : "text-red-500"}`}
                  >
                    {product.stock
                      ? `In Stock (${product.stock})`
                      : "Out Of Stock"}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 mb-2">Share</p>
                  <ul className="flex gap-2">
                    {[FaFacebookF, FaTwitter, FaLinkedin, FaGithub].map(
                      (Icon, idx) => (
                        <li key={idx}>
                          <a
                            href="#"
                            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-slate-600 hover:bg-[#1a6b3c] hover:text-white transition-all"
                          >
                            <Icon size={14} />
                          </a>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {product.stock ? (
                  <button
                    type="button"
                    onClick={buynow}
                    className="px-8 py-3 rounded-xl font-semibold bg-[#247462] text-white hover:bg-[#1a6b3c] hover:shadow-lg transition-all"
                  >
                    Buy Now
                  </button>
                ) : null}
                <Link
                  to={`/dashboard/chat/${product.sellerId}`}
                  className="px-8 py-3 rounded-xl font-semibold border-2 border-[#1a6b3c] text-[#1a6b3c] hover:bg-[#1a6b3c] hover:text-white transition-all text-center"
                >
                  Chat Seller
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white border-y border-gray-200">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto pb-12 sm:pb-16 pt-8 px-4 sm:px-0">
          <div className="flex flex-wrap gap-8">
            <div className="w-[68%] lg:w-full">
              <div className="bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden">
                <div className="flex border-b border-gray-200 bg-[#f8faf9]">
                  <button
                    type="button"
                    onClick={() => setState("reviews")}
                    className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                      state === "reviews"
                        ? "bg-[#1a6b3c] text-white"
                        : "text-slate-600 hover:bg-gray-50"
                    }`}
                  >
                    Reviews
                  </button>
                  <button
                    type="button"
                    onClick={() => setState("description")}
                    className={`flex-1 py-4 text-sm font-semibold transition-colors ${
                      state === "description"
                        ? "bg-[#1a6b3c] text-white"
                        : "text-slate-600 hover:bg-gray-50"
                    }`}
                  >
                    Description
                  </button>
                </div>
                <div className="p-6">
                  {state === "reviews" ? (
                    <Reviews product={product} />
                  ) : (
                    <p className="text-slate-600 leading-relaxed">
                      {product.description}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="w-[28%] lg:w-full">
              <div className="bg-white rounded-xl border border-gray-200 shadow-md overflow-hidden sticky top-6">
                <div className="px-5 py-4 bg-[#e8f5ee] flex items-center justify-between">
                  <h2 className="font-bold text-[#1a6b3c] text-sm">
                    From {product.shopName}
                  </h2>
                  <Link
                    to={`/shop/${product.sellerId}`}
                    className="text-xs text-[#1a6b3c] font-semibold hover:underline"
                  >
                    Visit Shop →
                  </Link>
                </div>
                <div className="p-3 flex flex-col gap-2 bg-[#f8faf9]">
                  {moreProducts.map((p) => (
                    <ProductCard key={p._id} product={p} variant="compact" />
                  ))}
                  {!moreProducts?.length && (
                    <p className="text-sm text-slate-500 text-center py-6">
                      No other products from this shop.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#eef5f1] border-t border-[#d4e8dc]">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto py-12 pb-16 px-4 sm:px-0">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                Related Products
              </h2>
              <p className="text-slate-600 text-sm mt-1">
                You might also like these items
              </p>
            </div>
          </div>
          {relatedProducts?.length ? (
            <div className="grid grid-cols-5 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-2 gap-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p._id} product={p} variant="grid" />
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-center py-10 bg-white border border-gray-200 rounded-xl shadow-sm">
              No related products found.
            </p>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Details;
