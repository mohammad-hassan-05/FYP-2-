import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/api";

const AdminForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loader, setLoader] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoader(true);
    try {
      const { data } = await api.post("/admin/forgot-password", { email });
      setSent(true);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.error || "Something went wrong.");
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="min-w-screen min-h-screen bg-[#e8f5ee] flex justify-center items-center">
      <div className="w-full max-w-[380px] mx-auto px-4 text-[#ffffff]">
        <div className="bg-[#1a6b3c] p-4 rounded-md">
          <div className="h-[70px] flex justify-center items-center mb-2">
            <div className="w-[180px] h-[50px]">
              <img
                className="w-full h-full"
                src="http://localhost:5173/images/logo.png"
                alt="logo"
              />
            </div>
          </div>
          <h2 className="text-xl mb-2 font-bold">Admin — Forgot Password</h2>
          <p className="text-sm mb-4 text-slate-200">
            Enter your admin email to receive a reset link.
          </p>

          {sent ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm mb-4 text-slate-200">
                Reset link sent! Check your inbox. The link expires in 1 hour.
              </p>
              <Link to="/admin/login" className="text-sm font-bold underline">
                Back to Admin Login
              </Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="flex flex-col w-full gap-1 mb-3">
                <label htmlFor="email">Admin Email</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="px-3 py-2 outline-none border border-slate-400 bg-transparent rounded-md"
                  type="email"
                  id="email"
                  placeholder="Admin Email"
                  required
                />
              </div>

              <button
                disabled={loader}
                className="bg-[#145a30] w-full hover:shadow-green-700/30 hover:shadow-lg text-white rounded-md px-7 py-2 mb-3 disabled:opacity-60"
              >
                {loader ? "Sending..." : "Send Reset Link"}
              </button>

              <div className="text-center">
                <Link to="/admin/login" className="text-sm font-bold underline">
                  Back to Admin Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminForgotPassword;
