import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const get_addresses = createAsyncThunk(
  "address/get_addresses",
  async (customerId, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.get(`/customer/addresses/${customerId}`);
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const add_address = createAsyncThunk(
  "address/add_address",
  async (addressData, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.post("/customer/address/add", addressData);
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const update_address = createAsyncThunk(
  "address/update_address",
  async ({ addressId, ...addressData }, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.put(
        `/customer/address/update/${addressId}`,
        addressData,
      );
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const delete_address = createAsyncThunk(
  "address/delete_address",
  async (addressId, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.delete(
        `/customer/address/delete/${addressId}`,
      );
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const set_default_address = createAsyncThunk(
  "address/set_default_address",
  async ({ addressId, customerId }, { fulfillWithValue, rejectWithValue }) => {
    try {
      const { data } = await api.put(
        `/customer/address/set-default/${addressId}`,
        { customerId },
      );
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const addressReducer = createSlice({
  name: "address",
  initialState: {
    addresses: [],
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
      .addCase(get_addresses.fulfilled, (state, { payload }) => {
        state.addresses = payload.addresses;
      })
      .addCase(add_address.pending, (state) => {
        state.loader = true;
      })
      .addCase(add_address.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.addresses = payload.addresses;
        state.successMessage = payload.message;
      })
      .addCase(add_address.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Failed to add address";
      })
      .addCase(update_address.pending, (state) => {
        state.loader = true;
      })
      .addCase(update_address.fulfilled, (state, { payload }) => {
        state.loader = false;
        state.addresses = state.addresses.map((a) =>
          a._id === payload.address._id ? payload.address : a,
        );
        state.successMessage = payload.message;
      })
      .addCase(update_address.rejected, (state, { payload }) => {
        state.loader = false;
        state.errorMessage = payload?.error || "Failed to update address";
      })
      .addCase(delete_address.fulfilled, (state, { payload }) => {
        state.addresses = payload.addresses;
        state.successMessage = payload.message;
      })
      .addCase(delete_address.rejected, (state, { payload }) => {
        state.errorMessage = payload?.error || "Failed to delete address";
      })
      .addCase(set_default_address.fulfilled, (state, { payload }) => {
        state.addresses = payload.addresses;
        state.successMessage = payload.message;
      });
  },
});

export const { messageClear } = addressReducer.actions;
export default addressReducer.reducer;
