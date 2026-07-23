import homeReducer from "./reducers/homeReducer";
import authReducer from "./reducers/authReducer";
import chatReducer from "./reducers/chatReducer";
import cardReducer from "./reducers/cardReducer";
import dashboardReducer from "./reducers/dashboardReducer";
import orderReducer from "./reducers/orderReducer";
import notificationReducer from "./reducers/notificationReducer";
import addressReducer from "./reducers/addressReducer";
import couponReducer from "./reducers/couponReducer";
import returnReducer from "./reducers/returnReducer";
const rootReducer = {
  home: homeReducer,
  auth: authReducer,
  card: cardReducer,
  order: orderReducer,
  dashboard: dashboardReducer,
  chat: chatReducer,
  notification: notificationReducer,
  address: addressReducer,
  coupon: couponReducer,
  return: returnReducer,
};
export default rootReducer;
