import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./rootReducers";

const store = configureStore({
  reducer: rootReducer,
  middleware: (getdefaultMidddleware) => {
    return getdefaultMidddleware({
      serializableCheck: false,
    });
  },
  devTools: true,
});

export default store;
