import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { socket } from "../utils/utils";
import { useDispatch, useSelector } from "react-redux";
import { updateCustomer, updateSellers } from "../store/Reducers/chatReducer";
import { get_user_info } from "../store/Reducers/authReducer";

const MainLayout = () => {
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(get_user_info());
  }, []);

  useEffect(() => {
    if (!userInfo) return;
    const register = () => {
      if (userInfo.role === "seller") {
        socket.emit("add_seller", String(userInfo._id), userInfo);
      } else {
        socket.emit("add_admin", userInfo);
      }
    };
    register();
    socket.on("connect", register);
    return () => socket.off("connect", register);
  }, [userInfo]);

  useEffect(() => {
    const handleCustomer = (customers) => dispatch(updateCustomer(customers));
    const handleSellers = (sellers) => dispatch(updateSellers(sellers));
    socket.on("activeCustomer", handleCustomer);
    socket.on("activeSeller", handleSellers);
    return () => {
      socket.off("activeCustomer", handleCustomer);
      socket.off("activeSeller", handleSellers);
    };
  }, []);

  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="bg-[#e8f5ee] w-full min-h-screen">
      <Header showSidebar={showSidebar} setShowSidebar={setShowSidebar} />
      <Sidebar showSidebar={showSidebar} setShowSidebar={setShowSidebar} />

      <div className="ml-0 lg:ml-[260px] pt-[95px] px-3 sm:px-5 lg:px-7 transition-all">
        <Outlet />
      </div>
    </div>
  );
};

export default MainLayout;
