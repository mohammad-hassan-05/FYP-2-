import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const get_seller_returns = createAsyncThunk(
  "return/get_seller_returns",
  async (_, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.get("/return/seller", {
        withCredentials: true,
      });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const update_return_status = createAsyncThunk(
  "return/update_return_status",
  async ({ returnId, status, sellerNote, refundAmount }, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.put(
        `/return/seller/update/${returnId}`,
        { status, sellerNote, refundAmount },
        { withCredentials: true },
      );
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const get_all_returns = createAsyncThunk(
  "return/get_all_returns",
  async (_, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.get("/return/admin/all", {
        withCredentials: true,
      });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const process_refund = createAsyncThunk(
  "return/process_refund",
  async (returnId, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.post(
        `/return/admin/refund/${returnId}`,
        {},
        { withCredentials: true },
      );
      return fulfillWithValue({ ...data, returnId });
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const admin_update_return = createAsyncThunk(
  "return/admin_update_return",
  async ({ returnId, status, sellerNote, refundAmount }, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.put(
        `/return/admin/update/${returnId}`,
        { status, sellerNote, refundAmount },
        { withCredentials: true },
      );
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const returnReducer = createSlice({
  name: "return",
  initialState: {
    returns: [],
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
      .addCase(get_seller_returns.fulfilled, (state, { payload }) => {
        state.returns = payload.returns;
      })
      .addCase(get_seller_returns.rejected, (state, { payload }) => {
        state.errorMessage = payload?.error || "Failed to load return requests";
      })
      .addCase(get_all_returns.fulfilled, (state, { payload }) => {
        state.returns = payload.returns;
      })
      .addCase(get_all_returns.rejected, (state, { payload }) => {
        state.errorMessage = payload?.error || "Failed to load return requests";
      })
      .addCase(update_return_status.pending, (state) => { state.loader = true; })
      .addCase(update_return_status.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.returns = state.returns.map((r) =>
          r._id === payload.returnRequest._id ? payload.returnRequest : r,
        );
        state.successMessage = payload.message;
      })
      .addCase(update_return_status.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Failed to update";
      })
      .addCase(admin_update_return.fulfilled, (state, { payload }) => {
        state.returns = state.returns.map((r) =>
          r._id === payload.returnRequest._id ? payload.returnRequest : r,
        );
        state.successMessage = payload.message;
      })
      .addCase(process_refund.pending, (state) => {
        state.loader = true;
      })
      .addCase(process_refund.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.successMessage = payload.message;
        state.returns = state.returns.map((r) =>
          r._id === payload.returnId ? { ...r, status: "refunded" } : r,
        );
      })
      .addCase(process_refund.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Refund failed";
      });
  },
});

export const { messageClear } = returnReducer.actions;
export default returnReducer.reducer;
