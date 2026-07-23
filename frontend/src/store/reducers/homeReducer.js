import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const get_category = createAsyncThunk(
  "product/get_category",
  async (_, { fulfillWithValue }) => {
    try {
      const { data } = await api.get("/home/get-categorys");
      // console.log(data)
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.respone);
    }
  },
);
// End Method
export const get_products = createAsyncThunk(
  "product/get_products",
  async (_, { fulfillWithValue }) => {
    try {
      const { data } = await api.get("/home/get-products");
      console.log(data);
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.respone);
    }
  },
);
// End Method

export const price_range_product = createAsyncThunk(
  "product/price_range_product",
  async (_, { fulfillWithValue }) => {
    try {
      const { data } = await api.get("/home/price-range-latest-product");
      console.log(data);
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.respone);
    }
  },
);
// End Method

export const query_products = createAsyncThunk(
  "product/query_products",
  async (query, { fulfillWithValue }) => {
    try {
      const { data } = await api.get(
        `/home/query-products?category=${query.category}&&rating=${query.rating}&&lowPrice=${query.low}&&highPrice=${query.high}&&sortPrice=${query.sortPrice}&&pageNumber=${query.pageNumber}&&searchValue=${query.searchValue ? query.searchValue : ""} `,
      );
      //  console.log(data)
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.respone);
    }
  },
);
// End Method

export const product_details = createAsyncThunk(
  "product/product_details",
  async (slug, { rejectWithValue, fulfillWithValue }) => {
    try {
      const { data } = await api.get(`/home/product-details/${slug}`);
      if (!data?.product) {
        return rejectWithValue({ error: "Product not found" });
      }
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { error: "Failed to load product" },
      );
    }
  },
);
// End Method

export const customer_review = createAsyncThunk(
  "review/customer_review",
  async (info, { fulfillWithValue }) => {
    try {
      const { data } = await api.post("/home/customer/submit-review", info);
      //  console.log(data)
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.respone);
    }
  },
);
// End Method
export const get_featured_products = createAsyncThunk(
  "product/get_featured_products",
  async (_, { fulfillWithValue }) => {
    try {
      const { data } = await api.get("/home/get-featured-products");
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.response);
    }
  },
);
// End Method

export const get_seller_shop_info = createAsyncThunk(
  "product/get_seller_shop_info",
  async (sellerId, { fulfillWithValue }) => {
    try {
      const { data } = await api.get(`/home/shop/${sellerId}`);
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.response);
    }
  },
);
// End Method

export const get_seller_shop_products = createAsyncThunk(
  "product/get_seller_shop_products",
  async ({ sellerId, page, parPage, sortPrice, searchValue }, { fulfillWithValue }) => {
    try {
      const { data } = await api.get(
        `/home/shop-products/${sellerId}?page=${page}&parPage=${parPage}&sortPrice=${sortPrice || ""}&searchValue=${searchValue || ""}`,
      );
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.response);
    }
  },
);
// End Method

export const search_suggestions = createAsyncThunk(
  "product/search_suggestions",
  async (value, { fulfillWithValue }) => {
    try {
      const { data } = await api.get(
        `/home/search-suggestions?value=${encodeURIComponent(value)}`,
      );
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.response);
    }
  },
);
// End Method

export const get_reviews = createAsyncThunk(
  "review/get_reviews",
  async ({ productId, pageNumber }, { fulfillWithValue }) => {
    try {
      const { data } = await api.get(
        `/home/customer/get-reviews/${productId}?pageNo=${pageNumber}`,
      );
      //  console.log(data)
      return fulfillWithValue(data);
    } catch (error) {
      console.log(error.respone);
    }
  },
);
// End Method

export const homeReducer = createSlice({
  name: "home",
  initialState: {
    categorys: [],
    products: [],
    totalProduct: 0,
    parPage: 3,
    latest_product: [],
    topRated_product: [],
    discount_product: [],
    priceRange: {
      low: 0,
      high: 100,
    },
    product: {},
    relatedProducts: [],
    moreProducts: [],
    errorMessage: "",
    successMessage: "",
    totalReview: 0,
    rating_review: [],
    reviews: [],
    featuredProducts: [],
    suggestions: [],
    shopSeller: null,
    shopProducts: [],
    shopTotalProduct: 0,
  },
  reducers: {
    messageClear: (state, _) => {
      state.errorMessage = "";
      state.successMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(get_category.fulfilled, (state, { payload }) => {
        state.categorys = payload.categorys;
      })
      .addCase(get_products.fulfilled, (state, { payload }) => {
        state.products = payload.products;
        state.latest_product = payload.latest_product;
        state.topRated_product = payload.topRated_product;
        state.discount_product = payload.discount_product;
      })
      .addCase(price_range_product.fulfilled, (state, { payload }) => {
        state.latest_product = payload.latest_product;
        state.priceRange = payload.priceRange;
      })
      .addCase(query_products.fulfilled, (state, { payload }) => {
        state.products = payload.products;
        state.totalProduct = payload.totalProduct;
        state.parPage = payload.parPage;
      })

      .addCase(product_details.fulfilled, (state, { payload }) => {
        if (!payload) return;
        state.product = payload.product || {};
        state.relatedProducts = payload.relatedProducts || [];
        state.moreProducts = payload.moreProducts || [];
        state.errorMessage = "";
      })
      .addCase(product_details.rejected, (state, { payload }) => {
        state.product = {};
        state.relatedProducts = [];
        state.moreProducts = [];
        state.errorMessage = payload?.error || "Failed to load product";
      })

      .addCase(customer_review.fulfilled, (state, { payload }) => {
        state.successMessage = payload.message;
      })

      .addCase(get_reviews.fulfilled, (state, { payload }) => {
        state.reviews = payload.reviews;
        state.totalReview = payload.totalReview;
        state.rating_review = payload.rating_review;
      })
      .addCase(get_featured_products.fulfilled, (state, { payload }) => {
        state.featuredProducts = payload.featuredProducts;
      })
      .addCase(search_suggestions.fulfilled, (state, { payload }) => {
        state.suggestions = payload?.suggestions || [];
      })
      .addCase(get_seller_shop_info.fulfilled, (state, { payload }) => {
        state.shopSeller = payload?.seller || null;
        state.shopTotalProduct = payload?.totalProduct || 0;
      })
      .addCase(get_seller_shop_products.fulfilled, (state, { payload }) => {
        state.shopProducts = payload?.products || [];
        state.shopTotalProduct = payload?.totalProduct || 0;
      });
  },
});
export const { messageClear } = homeReducer.actions;
export default homeReducer.reducer;
