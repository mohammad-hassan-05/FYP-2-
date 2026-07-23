import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Pagination from "../components/Pagination";
import Rating from "../components/Rating";
import {
  get_seller_shop_info,
  get_seller_shop_products,
} from "../store/reducers/homeReducer";
import { IoIosArrowForward } from "react-icons/io";
import { FaStore, FaBoxOpen, FaCalendarAlt, FaSearch } from "react-icons/fa";
import { BsFillGridFill } from "react-icons/bs";
import { FaThList } from "react-icons/fa";
import { FaRegHeart, FaEye } from "react-icons/fa";
import { RiShoppingCartLine } from "react-icons/ri";
import { useDispatch as useDispatchCart } from "react-redux";
import { add_to_card, add_to_wishlist } from "../store/reducers/cardReducer";
import toast, { Toaster } from "react-hot-toast";

const SellerShop = () => {
  const { sellerId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { shopSeller, shopProducts, shopTotalProduct } = useSelector(
    (state) => state.home,
  );
  const { userInfo } = useSelector((state) => state.auth);

  const [page, setPage] = useState(1);
  const [parPage] = useState(12);
  const [sortPrice, setSortPrice] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [styles, setStyles] = useState("grid");

  useEffect(() => {
    if (sellerId) {
      dispatch(get_seller_shop_info(sellerId));
    }
  }, [sellerId]);

  useEffect(() => {
    if (sellerId) {
      dispatch(
        get_seller_shop_products({ sellerId, page, parPage, sortPrice, searchValue }),
      );
    }
  }, [sellerId, page, sortPrice, searchValue]);

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    if (!userInfo) {
      navigate("/login");
      return;
    }
    dispatch(
      add_to_card({
        userId: userInfo.id,
        quantity: 1,
        productId: product._id,
      }),
    );
    toast.success("Added to cart!");
  };

  const handleAddToWishlist = (e, product) => {
    e.preventDefault();
    if (!userInfo) {
      navigate("/login");
      return;
    }
    dispatch(
      add_to_wishlist({
        userId: userInfo.id,
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images?.[0],
        discount: product.discount,
        rating: product.rating,
        slug: product.slug,
      }),
    );
    toast.success("Added to wishlist!");
  };

  const discountedPrice = (price, discount) =>
    price - Math.floor((price * discount) / 100);

  const memberSince = shopSeller?.createdAt
    ? new Date(shopSeller.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div>
      <Toaster position="top-right" />
      <Header />

      {/* Breadcrumb */}
      <div className="w-[85%] lg:w-[90%] mx-auto mt-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Link to="/" className="hover:text-[#1a6b3c]">
            Home
          </Link>
          <IoIosArrowForward size={12} />
          <Link to="/shops" className="hover:text-[#1a6b3c]">
            Shops
          </Link>
          <IoIosArrowForward size={12} />
          <span className="text-slate-700 font-medium">
            {shopSeller?.shopInfo?.shopName || shopSeller?.name || "Shop"}
          </span>
        </div>
      </div>

      {/* Shop Hero */}
      <div className="w-[85%] lg:w-[90%] mx-auto mt-4">
        <div className="bg-gradient-to-r from-[#1a6b3c] to-[#2d9e5f] rounded-2xl p-6 md:p-8 text-white">
          <div className="flex flex-wrap items-center gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-full border-4 border-white/30 overflow-hidden bg-white/10 shrink-0 flex items-center justify-center">
              {shopSeller?.image ? (
                <img
                  src={shopSeller.image}
                  alt={shopSeller.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <FaStore className="text-white text-4xl" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl md:text-3xl font-bold truncate">
                {shopSeller?.shopInfo?.shopName || shopSeller?.name || "Seller Shop"}
              </h1>
              <p className="text-green-200 mt-1">
                {shopSeller?.shopInfo?.division
                  ? `${shopSeller.shopInfo.division}, ${shopSeller.shopInfo.district || ""}`
                  : "Gilgit Baltistan, Pakistan"}
              </p>
              {shopSeller?.shopInfo?.shopAddress && (
                <p className="text-green-100 text-sm mt-1">
                  {shopSeller.shopInfo.shopAddress}
                </p>
              )}
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 shrink-0">
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center gap-2">
                  <FaBoxOpen className="text-green-200" />
                  <span className="text-2xl font-bold">{shopTotalProduct}</span>
                </div>
                <span className="text-green-200 text-xs">Products</span>
              </div>
              {memberSince && (
                <div className="flex flex-col items-center gap-1">
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-green-200" />
                    <span className="text-sm font-semibold">{memberSince}</span>
                  </div>
                  <span className="text-green-200 text-xs">Member Since</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Products section */}
      <div className="w-[85%] lg:w-[90%] mx-auto my-8">
        {/* Controls */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
          {/* Search */}
          <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-[200px] max-w-[320px]">
            <FaSearch className="text-gray-400 shrink-0" size={13} />
            <input
              type="text"
              placeholder="Search in this shop…"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setPage(1);
              }}
              className="outline-none text-sm text-slate-600 w-full bg-transparent"
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Sort */}
            <select
              value={sortPrice}
              onChange={(e) => {
                setSortPrice(e.target.value);
                setPage(1);
              }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-slate-600 outline-none"
            >
              <option value="">Sort By</option>
              <option value="low-to-high">Price: Low to High</option>
              <option value="high-to-low">Price: High to Low</option>
              <option value="top-rated">Top Rated</option>
            </select>

            {/* Grid/List toggle */}
            <div className="flex gap-1">
              <button
                onClick={() => setStyles("grid")}
                className={`p-2 rounded-md transition-colors ${styles === "grid" ? "bg-[#1a6b3c] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
              >
                <BsFillGridFill size={14} />
              </button>
              <button
                onClick={() => setStyles("list")}
                className={`p-2 rounded-md transition-colors ${styles === "list" ? "bg-[#1a6b3c] text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}
              >
                <FaThList size={14} />
              </button>
            </div>
          </div>

          <p className="text-slate-500 text-sm">
            <span className="font-semibold text-slate-700">{shopTotalProduct}</span> products found
          </p>
        </div>

        {/* Product grid */}
        {shopProducts.length === 0 ? (
          <div className="py-20 text-center">
            <FaBoxOpen className="text-gray-200 text-6xl mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No products found</p>
          </div>
        ) : (
          <div
            className={`grid gap-4 ${
              styles === "grid"
                ? "grid-cols-4 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-2"
                : "grid-cols-1"
            }`}
          >
            {shopProducts.map((p) => {
              const finalPrice = discountedPrice(p.price, p.discount);
              return (
                <Link
                  key={p._id}
                  to={`/product/detail/${p.slug}`}
                  className={`group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 ${
                    styles === "list" ? "flex gap-4 items-center p-3" : ""
                  }`}
                >
                  {/* Image */}
                  <div
                    className={`relative overflow-hidden bg-gray-50 ${
                      styles === "grid" ? "h-[220px] w-full" : "h-[100px] w-[100px] rounded-lg shrink-0"
                    }`}
                  >
                    <img
                      src={p.images?.[0]}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {p.discount > 0 && (
                      <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                        -{p.discount}%
                      </span>
                    )}
                    {styles === "grid" && (
                      <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-2 pb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <button
                          onClick={(e) => handleAddToWishlist(e, p)}
                          className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-[#1a6b3c] hover:text-white transition-colors"
                        >
                          <FaRegHeart size={14} />
                        </button>
                        <button
                          onClick={(e) => { e.preventDefault(); navigate(`/product/detail/${p.slug}`); }}
                          className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-[#1a6b3c] hover:text-white transition-colors"
                        >
                          <FaEye size={14} />
                        </button>
                        <button
                          onClick={(e) => handleAddToCart(e, p)}
                          className="w-9 h-9 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-[#1a6b3c] hover:text-white transition-colors"
                        >
                          <RiShoppingCartLine size={14} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className={`${styles === "grid" ? "p-3" : "flex-1 min-w-0"}`}>
                    <p className="text-xs text-[#1a6b3c] font-medium mb-1">{p.category}</p>
                    <h3 className="text-slate-700 font-semibold text-sm leading-snug line-clamp-2">
                      {p.name}
                    </h3>
                    <div className="flex items-center gap-1 mt-1">
                      <Rating ratings={p.rating} />
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[#1a6b3c] font-bold text-base">
                        ${finalPrice}
                      </span>
                      {p.discount > 0 && (
                        <span className="text-gray-400 text-xs line-through">
                          ${p.price}
                        </span>
                      )}
                    </div>
                    {styles === "list" && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={(e) => handleAddToCart(e, p)}
                          className="px-3 py-1.5 bg-[#1a6b3c] text-white text-xs font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
                        >
                          Add to Cart
                        </button>
                        <button
                          onClick={(e) => handleAddToWishlist(e, p)}
                          className="px-3 py-1.5 border border-[#1a6b3c] text-[#1a6b3c] text-xs font-semibold rounded-lg hover:bg-[#f0faf4] transition-colors"
                        >
                          Wishlist
                        </button>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {shopTotalProduct > parPage && (
          <div className="mt-8 flex justify-center">
            <Pagination
              pageNumber={page}
              setPageNumber={setPage}
              totalItem={shopTotalProduct}
              parPage={parPage}
              showItem={5}
            />
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SellerShop;
