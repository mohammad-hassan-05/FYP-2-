import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import { Range } from "react-range";
import Products from "../components/products/Products";
import { BsFillGridFill } from "react-icons/bs";
import { FaThList } from "react-icons/fa";
import ShopProducts from "../components/products/ShopProducts";
import Pagination from "../components/Pagination";
import RatingFilter from "../components/RatingFilter";
import { useDispatch, useSelector } from "react-redux";
import {
  price_range_product,
  query_products,
} from "../store/reducers/homeReducer";

const Shops = () => {
  const dispatch = useDispatch();
  const {
    products,
    categorys,
    priceRange,
    latest_product,
    totalProduct,
    parPage,
  } = useSelector((state) => state.home);

  useEffect(() => {
    dispatch(price_range_product());
  }, []);
  useEffect(() => {
    setState({
      values: [priceRange.low, priceRange.high],
    });
  }, [priceRange]);
  const [filter, setFilter] = useState(true);

  const [state, setState] = useState({
    values: [priceRange.low, priceRange.high],
  });
  const [rating, setRating] = useState("");
  const [styles, setStyles] = useState("grid");

  const [pageNumber, setPageNumber] = useState(1);
  const [sortPrice, setSortPrice] = useState("");
  const [category, setCategory] = useState("");
  const queryCategory = (e, value) => {
    if (e.target.checked) {
      setCategory(value);
    } else {
      setCategory("");
    }
  };
  useEffect(() => {
    dispatch(
      query_products({
        low: state.values[0],
        high: state.values[1],
        category,
        rating,
        sortPrice,
        pageNumber,
      }),
    );
  }, [
    state.values[0],
    state.values[1],
    category,
    rating,
    sortPrice,
    pageNumber,
  ]);
  const resetRating = () => {
    setRating("");
    dispatch(
      query_products({
        low: state.values[0],
        high: state.values[1],
        category,
        rating: "",
        sortPrice,
        pageNumber,
      }),
    );
  };

  return (
    <div>
      <Header />

      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute left-0 top-0 w-full h-full bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full w-full text-white">
              <h2 className="text-3xl font-bold">Shop Page</h2>
              <div className="flex justify-center items-center gap-2 text-2xl w-full">
                <Link to="/">Home</Link>
                <span className="pt-1">
                  <IoIosArrowForward />
                </span>
                <span>Shop</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
          <div className={`md:block hidden ${!filter ? "mb-6" : "mb-0"}`}>
            <button
              onClick={() => setFilter(!filter)}
              className="text-center w-full py-2.5 px-3 bg-[#1a6b3c] hover:bg-[#155a32] text-white font-semibold rounded-lg transition-colors"
            >
              Filter Product
            </button>
          </div>

          <div className="w-full flex flex-wrap">
            {/* Sidebar */}
            <div
              className={`w-3/12 md-lg:w-4/12 md:w-full pr-8 md-lg:pr-0 ${
                filter
                  ? "md:h-0 md:overflow-hidden md:mb-6"
                  : "md:h-auto md:overflow-auto md:mb-0"
              }`}
            >
              {/* Category */}
              <h2 className="text-3xl font-bold mb-3 text-slate-600">
                Category
              </h2>

              <div className="py-2">
                {categorys.map((c, i) => (
                  <div
                    key={i}
                    className="flex justify-start items-center gap-2 py-1"
                  >
                    <input
                      checked={category === c.name ? true : false}
                      onChange={(e) => queryCategory(e, c.name)}
                      type="checkbox"
                      id={c.name}
                    />
                    <label
                      className="text-slate-600 block cursor-pointer"
                      htmlFor={c.name}
                    >
                      {c.name}
                    </label>
                  </div>
                ))}
              </div>

              {/* Price */}
              <div className="py-2 flex flex-col gap-5">
                <h2 className="text-3xl font-bold mb-3 text-slate-600">
                  Price
                </h2>

                {priceRange.high > priceRange.low && (
                  <Range
                    step={5}
                    min={priceRange.low}
                    max={priceRange.high}
                    values={state.values}
                    onChange={(values) => setState({ values })}
                    renderTrack={({ props, children }) => (
                      <div
                        {...props}
                        className="w-full h-[6px] bg-slate-200 rounded-full cursor-pointer"
                      >
                        {children}
                      </div>
                    )}
                    renderThumb={({ props }) => (
                      <div
                        className="w-[15px] h-[15px] bg-[#1a6b3c] rounded-full"
                        {...props}
                      />
                    )}
                  />
                )}
              </div>

              <span className="text-slate-800 font-bold text-lg">
                ${Math.floor(state.values[0])} - ${Math.floor(state.values[1])}
              </span>

              <RatingFilter
                rating={rating}
                setRating={setRating}
                resetRating={resetRating}
              />

              {/* Latest Product */}
              <div className="py-5 flex flex-col gap-4">
                <Products title="Latest Product" products={latest_product} />
              </div>
            </div>
            <div className="w-9/12 md-lg:w-8/12 md:w-full">
              <div className="pl-8 md:pl-0">
                <div className="py-4 bg-white mb-8 px-4 rounded-xl flex flex-wrap justify-between items-center gap-4 border border-gray-100 shadow-sm">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">
                      {totalProduct} Products
                    </h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      Browse our collection
                    </p>
                  </div>
                  <div className="flex justify-center items-center gap-3 flex-wrap">
                    <select
                      onChange={(e) => setSortPrice(e.target.value)}
                      className="px-3 py-2 border border-gray-200 rounded-lg outline-none text-slate-600 font-medium text-sm focus:border-[#1a6b3c] transition-colors"
                      defaultValue=""
                    >
                      <option value="">Sort By</option>
                      <option value="low-to-high">Low to High Price</option>
                      <option value="high-to-low">High to Low Price</option>
                    </select>
                    <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setStyles("grid")}
                        className={`p-2 rounded-md transition-all ${
                          styles === "grid"
                            ? "bg-[#1a6b3c] text-white shadow-sm"
                            : "text-slate-500 hover:text-[#1a6b3c]"
                        }`}
                        title="Grid view"
                      >
                        <BsFillGridFill />
                      </button>
                      <button
                        type="button"
                        onClick={() => setStyles("list")}
                        className={`p-2 rounded-md transition-all ${
                          styles === "list"
                            ? "bg-[#1a6b3c] text-white shadow-sm"
                            : "text-slate-500 hover:text-[#1a6b3c]"
                        }`}
                        title="List view"
                      >
                        <FaThList />
                      </button>
                    </div>
                  </div>
                </div>
                <div className="pb-8">
                  <ShopProducts products={products} styles={styles} />
                </div>
                <div>
                  {totalProduct > parPage && (
                    <Pagination
                      pageNumber={pageNumber}
                      setPageNumber={setPageNumber}
                      totalItem={totalProduct}
                      parPage={parPage}
                      showItem={Math.floor(totalProduct / parPage)}
                    />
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

export default Shops;
