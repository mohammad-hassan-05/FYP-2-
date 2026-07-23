import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { get_user_info } from "../store/Reducers/authReducer";

const Pending = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(get_user_info());
    const interval = setInterval(() => {
      dispatch(get_user_info());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (userInfo?.status === "active") {
      navigate("/seller/dashboard", { replace: true });
    }
  }, [userInfo?.status]);

  return (
    <div className="w-full min-h-screen flex justify-center items-center bg-[#e8f5ee]">
      <div className="flex flex-col items-center gap-4 p-8 bg-white rounded-xl shadow-md max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-yellow-100 flex justify-center items-center text-3xl">
          ⏳
        </div>
        <h2 className="text-xl font-bold text-slate-700">Account Pending Approval</h2>
        <p className="text-slate-500 text-sm">
          Your seller account is currently under review. You will be
          automatically redirected once the admin approves your account.
        </p>
        <span className="text-xs text-slate-400">Checking status every 5 seconds…</span>
      </div>
    </div>
  );
};

export default Pending;
