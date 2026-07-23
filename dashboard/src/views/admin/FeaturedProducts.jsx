import React, { useState, useEffect } from "react";
import { FaStar, FaRegStar } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import Pagination from "../Pagination";
import Search from "../components/Search";
import {
  admin_get_all_products,
  toggle_featured,
  messageClear,
} from "../../store/Reducers/productReducer";

const FeaturedProducts = () => {
  const dispatch = useDispatch();
  const { allProducts, allProductsTotal, successMessage, errorMessage } =
    useSelector((state) => state.product);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const [parPage, setParPage] = useState(10);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    dispatch(
      admin_get_all_products({
        parPage: parseInt(parPage),
        page: parseInt(currentPage),
        searchValue,
      })
    );
  }, [searchValue, currentPage, parPage]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setTogglingId(null);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
      setTogglingId(null);
    }
  }, [successMessage, errorMessage]);

  const handleToggle = async (productId) => {
    setTogglingId(productId);
    dispatch(toggle_featured(productId));
  };

  const featuredCount = allProducts.filter((p) => p.isFeatured).length;

  return (
    <div className="px-2 lg:px-7 pt-5">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h1 className="text-slate-700 font-bold text-xl">Featured Products</h1>
          <p className="text-slate-500 text-sm mt-1">
            Toggle which products appear on the homepage banner.{" "}
            <span className="text-[#1a6b3c] font-semibold">
              {featuredCount} featured
            </span>{" "}
            on this page.
          </p>
        </div>
      </div>

      <div className="w-full p-4 bg-[#1a6b3c] rounded-md">
        <Search
          setParPage={setParPage}
          setSearchValue={setSearchValue}
          searchValue={searchValue}
        />

        <div className="relative overflow-x-auto mt-4">
          <table className="w-full text-sm text-left text-white">
            <thead className="uppercase border-b border-[#2d9e5f]">
              <tr>
                <th className="py-3 px-4">Image</th>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Shop</th>
                <th className="py-3 px-4">Price</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-center">Featured</th>
              </tr>
            </thead>
            <tbody>
              {allProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    No products found.
                  </td>
                </tr>
              ) : (
                allProducts.map((product) => (
                  <tr
                    key={product._id}
                    className={`border-b border-[#2d9e5f]/30 transition-colors ${
                      product.isFeatured ? "bg-white/5" : ""
                    }`}
                  >
                    <td className="py-2 px-4">
                      <img
                        className="w-[50px] h-[50px] rounded object-cover"
                        src={product.images?.[0]}
                        alt={product.name}
                      />
                    </td>
                    <td className="py-2 px-4 font-medium max-w-[200px]">
                      <p className="truncate">{product.name}</p>
                    </td>
                    <td className="py-2 px-4 text-slate-300">
                      {product.shopName}
                    </td>
                    <td className="py-2 px-4">
                      <span className="text-white font-semibold">
                        ${(product.price - Math.floor((product.price * product.discount) / 100)).toFixed(2)}
                      </span>
                      {product.discount > 0 && (
                        <span className="text-xs text-red-400 ml-1">
                          -{product.discount}%
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-4 text-slate-300">
                      {product.category}
                    </td>
                    <td className="py-2 px-4 text-center">
                      <button
                        onClick={() => handleToggle(product._id)}
                        disabled={togglingId === product._id}
                        title={
                          product.isFeatured
                            ? "Remove from banner"
                            : "Add to banner"
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all disabled:opacity-60 ${
                          product.isFeatured
                            ? "bg-yellow-400 text-yellow-900 hover:bg-yellow-300"
                            : "bg-white/10 text-slate-300 hover:bg-white/20 border border-white/20"
                        }`}
                      >
                        {product.isFeatured ? (
                          <>
                            <FaStar size={11} />
                            Featured
                          </>
                        ) : (
                          <>
                            <FaRegStar size={11} />
                            Set Featured
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end mt-4">
          <Pagination
            pageNumber={currentPage}
            setPageNumber={setCurrentPage}
            totalItem={allProductsTotal}
            parPage={parPage}
            showItem={4}
          />
        </div>
      </div>
    </div>
  );
};

export default FeaturedProducts;
