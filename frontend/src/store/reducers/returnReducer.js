import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const create_return_request = createAsyncThunk(
  "return/create_return_request",
  async (returnData, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.post("/return/create", returnData);
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const estimate_return_refund = createAsyncThunk(
  "return/estimate_return_refund",
  async ({ orderId, lineKeys }, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.post("/return/estimate", { orderId, lineKeys });
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const get_customer_returns = createAsyncThunk(
  "return/get_customer_returns",
  async (_, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.get("/return/customer");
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
    fetchLoader: false,
  },
  reducers: {
    messageClear: (state) => {
      state.successMessage = "";
      state.errorMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(create_return_request.pending, (state) => {
        state.loader = true;
      })
      .addCase(create_return_request.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.successMessage = payload.message;
        // Don't add to list here — let get_customer_returns fetch populated data
      })
      .addCase(create_return_request.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Failed to submit return request";
      })
      .addCase(get_customer_returns.pending, (state) => {
        state.fetchLoader = true;
      })
      .addCase(get_customer_returns.fulfilled, (state, { payload }) => {
        state.fetchLoader = false;
        state.returns = payload.returns;
      })
      .addCase(get_customer_returns.rejected, (state, { payload }) => {
        state.fetchLoader = false;
        state.errorMessage = payload?.error || "Failed to load return requests";
      });
  },
});

export const { messageClear } = returnReducer.actions;
export default returnReducer.reducer;
