import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const get_public_coupons = createAsyncThunk(
  "coupon/get_public_coupons",
  async (_, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.get("/coupons/public");
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const apply_coupon = createAsyncThunk(
  "coupon/apply_coupon",
  async ({ code, orderAmount }, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.post("/coupon/apply", { code, orderAmount });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const couponReducer = createSlice({
  name: "coupon",
  initialState: {
    publicCoupons: [],
    publicLoader: false,
    couponCode: "",
    discountAmount: 0,
    discountType: "",
    discountValue: 0,
    successMessage: "",
    errorMessage: "",
    loader: false,
  },
  reducers: {
    messageClear: (state) => {
      state.successMessage = "";
      state.errorMessage = "";
    },
    remove_coupon: (state) => {
      state.couponCode = "";
      state.discountAmount = 0;
      state.discountType = "";
      state.discountValue = 0;
      state.successMessage = "";
      state.errorMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(get_public_coupons.pending, (state) => {
        state.publicLoader = true;
      })
      .addCase(get_public_coupons.fulfilled, (state, { payload }) => {
        state.publicLoader = false;
        state.publicCoupons = payload.coupons || [];
      })
      .addCase(get_public_coupons.rejected, (state) => {
        state.publicLoader = false;
        state.publicCoupons = [];
      })
      .addCase(apply_coupon.pending, (state) => {
        state.loader = true;
        state.errorMessage = "";
      })
      .addCase(apply_coupon.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.couponCode = payload.code;
        state.discountAmount = payload.discountAmount;
        state.discountType = payload.discountType;
        state.discountValue = payload.discountValue;
        state.successMessage = payload.message;
      })
      .addCase(apply_coupon.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Failed to apply coupon";
        state.couponCode = "";
        state.discountAmount = 0;
      });
  },
});

export const { messageClear, remove_coupon } = couponReducer.actions;
export default couponReducer.reducer;
