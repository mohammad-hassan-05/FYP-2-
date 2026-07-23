import React from "react";
import { FaEye, FaRegHeart } from "react-icons/fa";
import { RiShoppingCartLine } from "react-icons/ri";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { add_to_card, add_to_wishlist } from "../../store/reducers/cardReducer";
import Rating from "../Rating";
import toast from "react-hot-toast";

const getSalePrice = (price, discount) =>
  discount > 0 ? Math.floor(price - (price * discount) / 100) : price;

const ProductCard = ({ product, variant = "grid" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const salePrice = getSalePrice(product?.price, product?.discount);

  const handleAddToCart = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (!userInfo) {
      navigate("/login");
      return;
    }
    if (product?.customizationEnabled) {
      toast.error("Please open product details to select customization options");
      navigate(`/product/detail/${product.slug}`);
      return;
    }
    dispatch(
      add_to_card({
        userId: userInfo.id,
        quantity: 1,
        productId: product._id,
      }),
    ).then((res) => {
      if (res.type.endsWith("/fulfilled")) {
        toast.success("Added to cart!");
      } else {
        toast.error(res.payload?.error || "Already in cart");
      }
    });
  };

  const handleAddToWishlist = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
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
    ).then((res) => {
      if (res.type.endsWith("/fulfilled")) {
        toast.success("Added to wishlist!");
      } else {
        toast.error(res.payload?.error || "Already in wishlist");
      }
    });
  };

  const actionButtons = (
    <>
      <button
        type="button"
        onClick={handleAddToWishlist}
        className="w-9 h-9 bg-white/95 text-slate-700 rounded-full flex items-center justify-center shadow-md hover:bg-[#1a6b3c] hover:text-white transition-all"
        title="Add to Wishlist"
      >
        <FaRegHeart size={14} />
      </button>
      <Link
        to={`/product/detail/${product?.slug}`}
        className="w-9 h-9 bg-white/95 text-slate-700 rounded-full flex items-center justify-center shadow-md hover:bg-[#1a6b3c] hover:text-white transition-all"
        title="View Details"
      >
        <FaEye size={14} />
      </Link>
      <button
        type="button"
        onClick={handleAddToCart}
        className="w-9 h-9 bg-white/95 text-slate-700 rounded-full flex items-center justify-center shadow-md hover:bg-[#1a6b3c] hover:text-white transition-all"
        title="Add to Cart"
      >
        <RiShoppingCartLine size={16} />
      </button>
    </>
  );

  const priceBlock = (
    <div className="flex items-center gap-2 flex-wrap">
      {product?.discount > 0 ? (
        <>
          <span className="text-base font-bold text-[#1a6b3c]">${salePrice}</span>
          <span className="text-sm text-slate-400 line-through">${product.price}</span>
          <span className="text-xs font-semibold bg-red-50 text-red-500 px-2 py-0.5 rounded-full">
            -{product.discount}%
          </span>
        </>
      ) : (
        <span className="text-base font-bold text-slate-800">${product?.price}</span>
      )}
    </div>
  );

  if (variant === "compact") {
    return (
      <Link
        to={`/product/detail/${product?.slug}`}
        className="flex gap-3 p-3 rounded-xl border border-gray-100 bg-white hover:border-[#1a6b3c]/30 hover:shadow-md transition-all group"
      >
        <div className="relative w-20 h-20 shrink-0 rounded-lg overflow-hidden bg-gray-50">
          <img
            src={product?.images?.[0]}
            alt={product?.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {product?.discount > 0 && (
            <span className="absolute top-1 left-1 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              -{product.discount}%
            </span>
          )}
        </div>
        <div className="flex flex-col justify-center min-w-0 flex-1">
          <h3 className="font-semibold text-slate-800 text-sm truncate group-hover:text-[#1a6b3c] transition-colors">
            {product?.name}
          </h3>
          <div className="mt-1">{priceBlock}</div>
          <div className="mt-1 scale-90 origin-left">
            <Rating ratings={product?.rating} />
          </div>
        </div>
      </Link>
    );
  }

  if (variant === "list") {
    return (
      <div className="flex flex-col sm:flex-row gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg hover:border-[#1a6b3c]/20 transition-all duration-300">
        <Link
          to={`/product/detail/${product?.slug}`}
          className="relative w-full sm:w-40 h-36 sm:h-32 shrink-0 rounded-xl overflow-hidden bg-gray-50 group"
        >
          <img
            src={product?.images?.[0]}
            alt={product?.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product?.discount > 0 && (
            <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow">
              -{product.discount}%
            </span>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </Link>

        <div className="flex-1 flex flex-col justify-between min-w-0 py-1">
          <div>
            {product?.category && (
              <span className="inline-block text-xs font-semibold uppercase tracking-wide text-[#1a6b3c] bg-[#e8f5ee] px-2 py-0.5 rounded-full mb-2">
                {product.category}
              </span>
            )}
            <Link
              to={`/product/detail/${product?.slug}`}
              className="block text-lg font-bold text-slate-800 hover:text-[#1a6b3c] transition-colors line-clamp-2"
            >
              {product?.name}
            </Link>
            {product?.brand && (
              <p className="text-sm text-slate-500 mt-1">Brand: {product.brand}</p>
            )}
            <div className="mt-2">
              <Rating ratings={product?.rating} />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            {priceBlock}
            {product?.stock === 0 ? (
              <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-1 rounded-full">
                Out of stock
              </span>
            ) : (
              <span className="text-xs font-semibold text-[#1a6b3c] bg-[#e8f5ee] px-2 py-1 rounded-full">
                In stock
              </span>
            )}
          </div>
        </div>

        <div className="flex sm:flex-col justify-center gap-2 sm:pr-2">
          {actionButtons}
        </div>
      </div>
    );
  }

  return (
    <div className="group bg-white rounded-xl border border-gray-200 overflow-hidden shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
      <div className="relative h-[190px] sm:h-[200px] overflow-hidden bg-gray-50">
        <Link to={`/product/detail/${product?.slug}`}>
          <img
            src={product?.images?.[0]}
            alt={product?.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {product?.discount > 0 && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg">
            -{product.discount}%
          </span>
        )}

        {product?.category && (
          <span className="absolute top-3 right-3 bg-white/90 backdrop-blur text-[#1a6b3c] text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full">
            {product.category}
          </span>
        )}

        <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 pb-4 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
          {actionButtons}
        </div>
      </div>

      <div className="p-3">
        <Link
          to={`/product/detail/${product?.slug}`}
          className="font-semibold text-sm text-slate-800 hover:text-[#1a6b3c] transition-colors line-clamp-2 min-h-[2.5rem]"
        >
          {product?.name}
        </Link>
        <div className="mt-2">{priceBlock}</div>
        <div className="mt-2 flex items-center justify-between">
          <Rating ratings={product?.rating} />
          {product?.stock === 0 ? (
            <span className="text-[10px] font-bold text-red-500">Sold out</span>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
