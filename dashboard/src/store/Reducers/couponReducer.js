import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const get_coupons = createAsyncThunk(
  "coupon/get_coupons",
  async (_, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.get("/coupons", { withCredentials: true });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const create_coupon = createAsyncThunk(
  "coupon/create_coupon",
  async (couponData, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.post("/coupon/create", couponData, {
        withCredentials: true,
      });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const delete_coupon = createAsyncThunk(
  "coupon/delete_coupon",
  async (couponId, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/coupon/delete/${couponId}`, {
        withCredentials: true,
      });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const toggle_coupon = createAsyncThunk(
  "coupon/toggle_coupon",
  async (couponId, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.put(`/coupon/toggle/${couponId}`, null, {
        withCredentials: true,
      });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const couponReducer = createSlice({
  name: "coupon",
  initialState: {
    coupons: [],
    successMessage: "",
    errorMessage: "",
    loader: false,
  },
  reducers: {
    messageClear: (state) => {
      state.successMessage = "";
      state.errorMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(get_coupons.fulfilled, (state, { payload }) => {
        state.coupons = payload.coupons;
      })
      .addCase(create_coupon.pending, (state) => {
        state.loader = true;
      })
      .addCase(create_coupon.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.coupons = [payload.coupon, ...state.coupons];
        state.successMessage = payload.message;
      })
      .addCase(create_coupon.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Failed to create coupon";
      })
      .addCase(delete_coupon.fulfilled, (state, { payload }) => {
        state.coupons = state.coupons.filter((c) => c._id !== payload.couponId);
        state.successMessage = payload.message;
      })
      .addCase(toggle_coupon.fulfilled, (state, { payload }) => {
        state.coupons = state.coupons.map((c) =>
          c._id === payload.coupon._id ? payload.coupon : c,
        );
        state.successMessage = payload.message;
      });
  },
});

export const { messageClear } = couponReducer.actions;
export default couponReducer.reducer;
