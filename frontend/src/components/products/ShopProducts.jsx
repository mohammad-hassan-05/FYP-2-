import React from "react";
import ProductCard from "./ProductCard";

const ShopProducts = ({ styles, products }) => {
  if (!products?.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 bg-white rounded-2xl border border-dashed border-gray-200">
        <div className="w-16 h-16 rounded-full bg-[#e8f5ee] flex items-center justify-center text-3xl mb-4">
          🛍️
        </div>
        <h3 className="text-lg font-bold text-slate-700">No products found</h3>
        <p className="text-slate-500 text-sm mt-1 text-center">
          Try adjusting your filters or search criteria.
        </p>
      </div>
    );
  }

  if (styles === "list") {
    return (
      <div className="flex flex-col gap-4">
        {products.map((p) => (
          <ProductCard key={p._id} product={p} variant="list" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-4 md-lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-4">
      {products.map((p) => (
        <ProductCard key={p._id} product={p} variant="grid" />
      ))}
    </div>
  );
};

export default ShopProducts;
