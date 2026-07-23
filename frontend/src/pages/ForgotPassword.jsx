import React, { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { FadeLoader } from "react-spinners";
import toast from "react-hot-toast";
import api from "../api/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loader, setLoader] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoader(true);
    try {
      const { data } = await api.post("/customer/forgot-password", { email });
      setSent(true);
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.error || "Something went wrong.");
    } finally {
      setLoader(false);
    }
  };

  return (
    <div>
      {loader && (
        <div className="w-screen h-screen flex justify-center items-center fixed left-0 top-0 bg-[#38303033] z-[999]">
          <FadeLoader />
        </div>
      )}
      <Header />
      <div className="bg-slate-200 mt-4 min-h-[70vh] flex items-center justify-center py-10 px-4">
        <div className="w-full max-w-md bg-white rounded-md px-6 sm:px-8 py-8 shadow">
          <h2 className="text-center text-xl text-slate-600 font-bold mb-2">
            Forgot Password
          </h2>
          <p className="text-center text-sm text-slate-500 mb-6">
            Enter your registered email and we will send you a reset link.
          </p>

          {sent ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#1a6b3c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">Email Sent!</h3>
              <p className="text-slate-500 text-sm mb-6">
                Check your inbox for the password reset link. The link expires in 1 hour.
              </p>
              <Link to="/login" className="text-[#1a6b3c] font-semibold hover:underline">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="text-slate-600">
              <div className="flex flex-col gap-1 mb-4">
                <label htmlFor="email">Email Address</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-green-500 rounded-md"
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  required
                />
              </div>
              <button className="px-8 w-full py-2 bg-[#1a6b3c] shadow-lg hover:shadow-green-500/40 text-white rounded-md mb-4">
                Send Reset Link
              </button>
              <div className="text-center">
                <Link to="/login" className="text-blue-500 text-sm hover:underline">
                  Back to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ForgotPassword;
