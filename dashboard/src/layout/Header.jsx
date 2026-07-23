import React, { useEffect, useRef, useState } from "react";
import { FaList, FaBell } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { socket } from "../utils/utils";
import { add_notification, mark_all_read } from "../store/Reducers/notificationReducer";

const Header = ({ showSidebar, setShowSidebar }) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { notifications, unreadCount } = useSelector(
    (state) => state.notification,
  );

  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    socket.on("new_order_notification", (data) => {
      dispatch(add_notification(data));
    });
    return () => socket.off("new_order_notification");
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full py-5 px-2 lg:px-7 z-40">
      <div className="ml-0 lg:ml-[260px] rounded-md h-[65px] flex justify-between items-center bg-[#1a6b3c] px-5 transition-all text-white">
        <div
          onClick={() => setShowSidebar(!showSidebar)}
          className="w-[35px] flex lg:hidden h-[35px] rounded-sm bg-[#145a30] shadow-lg hover:shadow-green-700/50 justify-center items-center cursor-pointer"
        >
          <FaList />
        </div>

        <div className="hidden md:block">
          <input
            className="px-3 py-2 outline-none border bg-transparent border-[#2d9e5f] rounded-md text-white placeholder-green-200 focus:border-white"
            type="text"
            name="search"
            placeholder="search"
          />
        </div>

        <div className="flex justify-center items-center gap-5 relative">
          {/* Bell icon */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                if (!showNotifications) dispatch(mark_all_read());
              }}
              className="relative w-[38px] h-[38px] rounded-full bg-[#145a30] border border-[#2d9e5f]/50 flex items-center justify-center hover:bg-[#0f4a28] transition-colors"
            >
              <FaBell className="text-white text-base" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute top-[50px] right-0 w-[320px] max-w-[calc(100vw-2rem)] bg-white shadow-2xl rounded-xl border border-gray-100 z-[9999] overflow-hidden">
                <div className="flex justify-between items-center px-4 py-3 bg-[#1a6b3c]">
                  <h3 className="font-semibold text-white text-sm">
                    Notifications
                  </h3>
                  {notifications.length > 0 && (
                    <span className="text-xs text-white bg-white/20 px-2 py-0.5 rounded-full">
                      {notifications.length}
                    </span>
                  )}
                </div>

                <div className="max-h-[360px] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center">
                      <FaBell className="text-gray-200 text-3xl mx-auto mb-2" />
                      <p className="text-gray-400 text-sm">No notifications yet</p>
                    </div>
                  ) : (
                    notifications.map((n, i) => (
                      <div
                        key={n.id || i}
                        className={`flex gap-3 px-4 py-3 border-b border-gray-50 hover:bg-[#f0faf4] transition-colors ${
                          !n.read ? "bg-[#f7fdf9]" : "bg-white"
                        }`}
                      >
                        <div className="w-9 h-9 rounded-full bg-[#e8f5ee] flex items-center justify-center shrink-0 mt-0.5">
                          <FaBell className="text-[#1a6b3c] text-xs" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-700">
                            {n.title}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {n.time
                              ? new Date(n.time).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </p>
                        </div>
                        {!n.read && (
                          <div className="w-2 h-2 rounded-full bg-[#1a6b3c] mt-2 shrink-0" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User info */}
          <div className="flex justify-center items-center gap-3 min-w-0">
            <div className="flex justify-center items-center flex-col text-end min-w-0 hidden sm:flex">
              <h2 className="text-md font-bold truncate max-w-[120px] md:max-w-none">{userInfo.name}</h2>
              <span className="text-[14px] w-full font-normal truncate">{userInfo.role}</span>
            </div>
            {userInfo.role === "admin" ? (
              <img
                className="w-[45px] h-[45px] rounded-full overflow-hidden"
                src="http://localhost:5173/images/admin.jpg"
                alt=""
              />
            ) : (
              <img
                className="w-[45px] h-[45px] rounded-full overflow-hidden"
                src={userInfo.image}
                alt=""
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
