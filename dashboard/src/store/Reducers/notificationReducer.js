import { createSlice } from "@reduxjs/toolkit";

export const notificationReducer = createSlice({
  name: "notification",
  initialState: {
    notifications: [],
    unreadCount: 0,
  },
  reducers: {
    add_notification: (state, { payload }) => {
      state.notifications.unshift(payload);
      state.unreadCount += 1;
    },
    mark_all_read: (state) => {
      state.unreadCount = 0;
      state.notifications = state.notifications.map((n) => ({
        ...n,
        read: true,
      }));
    },
    clear_notifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
    },
  },
});

export const { add_notification, mark_all_read, clear_notifications } =
  notificationReducer.actions;
export default notificationReducer.reducer;
