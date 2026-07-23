import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/api";

export const place_order = createAsyncThunk(
  "order/place_order",
      async ({
    price,
    products,
    shipping_fee,
    items,
    shippingInfo,
    userId,
    navigate,
    couponCode,
  }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/home/order/place-order", {
        price,
        products,
        shipping_fee,
        items,
        shippingInfo,
        userId,
        couponCode,
      });
      navigate("/payment", {
        state: {
          price: price + shipping_fee,
          items,
          orderId: data.orderId,
        },
      });
    } catch (error) {
      return rejectWithValue(
        error.response?.data || { error: "Failed to place order" },
      );
    }
  },
);
// End Method

export const confirm_cod_order = createAsyncThunk(
  "order/confirm_cod_order",
  async (orderId, { rejectWithValue, fulfillWithValue }) => {
    try {
      const { data } = await api.post(`/order/confirm-cod/${orderId}`);
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);

export const get_orders = createAsyncThunk(
  "order/get_orders",
  async ({ customerId, status }, { rejectWithValue, fulfillWithValue }) => {
    try {
      const { data } = await api.get(
        `/home/coustomer/get-orders/${customerId}/${status}`,
      );
      // console.log(data)
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  },
);
// End Method
export const get_order_details = createAsyncThunk(
  "order/get_order_details",
  async (orderId, { rejectWithValue, fulfillWithValue }) => {
    try {
      const { data } = await api.get(
        `/home/coustomer/get-order-details/${orderId}`,
      );
      // console.log(data)
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response.data);
    }
  },
);
// End Method

export const cancel_order = createAsyncThunk(
  "order/cancel_order",
  async (orderId, { rejectWithValue, fulfillWithValue }) => {
    try {
      const { data } = await api.put(`/order/cancel/${orderId}`);
      return fulfillWithValue(data);
    } catch (error) {
      return rejectWithValue(error.response?.data);
    }
  },
);
// End Method

export const orderReducer = createSlice({
  name: "order",
  initialState: {
    myOrders: [],
    errorMessage: "",
    successMessage: "",
    myOrder: {},
    cancelLoader: false,
  },
  reducers: {
    messageClear: (state, _) => {
      state.errorMessage = "";
      state.successMessage = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(get_orders.fulfilled, (state, { payload }) => {
        state.myOrders = payload.orders;
      })
      .addCase(get_order_details.fulfilled, (state, { payload }) => {
        state.myOrder = payload.order;
      })
      .addCase(cancel_order.pending, (state) => {
        state.cancelLoader = true;
      })
      .addCase(cancel_order.fulfilled, (state, { payload }) => {
        state.cancelLoader = false;
        state.successMessage = payload.message;
        if (state.myOrder._id) {
          state.myOrder = { ...state.myOrder, delivery_status: "cancelled" };
        }
      })
      .addCase(cancel_order.rejected, (state, { payload }) => {
        state.cancelLoader = false;
        state.errorMessage = payload?.error || "Failed to cancel order";
      });
  },
});
export const { messageClear } = orderReducer.actions;
export default orderReducer.reducer;
