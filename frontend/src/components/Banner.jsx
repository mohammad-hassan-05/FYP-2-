import React from "react";
import Carousel from "react-multi-carousel";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import "react-multi-carousel/lib/styles.css";

const responsive = {
  superLargeDesktop: { breakpoint: { max: 4000, min: 3000 }, items: 1 },
  desktop: { breakpoint: { max: 3000, min: 1024 }, items: 1 },
  tablet: { breakpoint: { max: 1024, min: 464 }, items: 1 },
  mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
};

const Banner = () => {
  const { featuredProducts } = useSelector((state) => state.home);

  if (!featuredProducts || featuredProducts.length === 0) {
    return (
      <div className="w-full md-lg:mt-6">
        <div className="w-[85%] lg:w-[90%] mx-auto">
          <div className="my-8 h-[300px] bg-[#f0faf4] rounded-lg flex flex-col items-center justify-center gap-3 border-2 border-dashed border-[#d1e8da]">
            <div className="w-16 h-16 bg-[#1a6b3c]/10 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-[#1a6b3c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-[#1a6b3c] font-semibold text-lg">Featured Products</p>
            <p className="text-slate-400 text-sm">No featured products yet. Admin can mark products as featured.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full md-lg:mt-6">
      <div className="w-[85%] lg:w-[90%] mx-auto">
        <div className="w-full flex flex-wrap md-lg:gap-8">
          <div className="w-full">
            <div className="my-8">
              <Carousel
                autoPlay={true}
                infinite={true}
                arrows={true}
                showDots={true}
                autoPlaySpeed={4000}
                responsive={responsive}
              >
                {featuredProducts.map((product) => (
                  <Link key={product._id} to={`/product/detail/${product.slug}`}>
                    <div className="relative w-full overflow-hidden rounded-md h-[220px] sm:h-[300px] md-lg:h-[380px]">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-8 py-6">
                        <span className="inline-block bg-[#1a6b3c] text-white text-xs font-semibold px-3 py-1 rounded-full mb-2">
                          Featured
                        </span>
                        <h2 className="text-white text-2xl font-bold drop-shadow">
                          {product.name}
                        </h2>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-white font-semibold text-lg">
                            ${(product.price - Math.floor((product.price * product.discount) / 100)).toFixed(2)}
                          </span>
                          {product.discount > 0 && (
                            <span className="text-slate-300 line-through text-sm">
                              ${product.price}
                            </span>
                          )}
                          {product.discount > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded">
                              -{product.discount}%
                            </span>
                          )}
                        </div>
                        <p className="text-slate-300 text-sm mt-1">{product.shopName}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </Carousel>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Banner;
