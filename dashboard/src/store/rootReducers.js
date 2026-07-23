import OrderReducer from "./Reducers/OrderReducer";
import PaymentReducer from "./Reducers/PaymentReducer";
import authReducer from "./Reducers/authReducer";
import categoryReducer from "./Reducers/categoryReducer";
import chatReducer from "./Reducers/chatReducer";
import dashboardReducer from "./Reducers/dashboardReducer";
import productReducer from "./Reducers/productReducer";
import sellerReducer from "./Reducers/sellerReducer";
import notificationReducer from "./Reducers/notificationReducer";
import couponReducer from "./Reducers/couponReducer";
import returnReducer from "./Reducers/returnReducer";

const rootReducer = {
  auth: authReducer,
  category: categoryReducer,
  product: productReducer,
  seller: sellerReducer,
  chat: chatReducer,
  payment: PaymentReducer,
  dashboard: dashboardReducer,
  order: OrderReducer,
  notification: notificationReducer,
  coupon: couponReducer,
  return: returnReducer,
};
export default rootReducer;
