import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaCheck, FaTimes } from "react-icons/fa";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { FadeLoader } from "react-spinners";
import toast from "react-hot-toast";
import api from "../api/api";

const passwordRules = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
  { label: "One number (0-9)", test: (p) => /[0-9]/.test(p) },
  { label: "One special character (!@#$...)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const getStrength = (password) => {
  const passed = passwordRules.filter((r) => r.test(password)).length;
  if (!password) return null;
  if (passed <= 2) return { label: "Weak", color: "bg-red-500", width: "w-1/3", text: "text-red-500" };
  if (passed <= 4) return { label: "Medium", color: "bg-yellow-500", width: "w-2/3", text: "text-yellow-500" };
  return { label: "Strong", color: "bg-green-500", width: "w-full", text: "text-[#1a6b3c]" };
};

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loader, setLoader] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const allPassed = passwordRules.every((r) => r.test(password));
    if (!allPassed) {
      toast.error("Please meet all password requirements.");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoader(true);
    try {
      const { data } = await api.post(`/customer/reset-password/${token}`, { password });
      setDone(true);
      toast.success(data.message);
      setTimeout(() => navigate("/login"), 3000);
    } catch (error) {
      toast.error(error.response?.data?.error || "Something went wrong.");
    } finally {
      setLoader(false);
    }
  };

  const strength = password ? getStrength(password) : null;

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
            Reset Password
          </h2>
          <p className="text-center text-sm text-slate-500 mb-6">
            Create a new strong password for your account.
          </p>

          {done ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#1a6b3c]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">Password Reset!</h3>
              <p className="text-slate-500 text-sm mb-4">
                Your password has been updated. Redirecting to login...
              </p>
              <Link to="/login" className="text-[#1a6b3c] font-semibold hover:underline">
                Go to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="text-slate-600">
              <div className="flex flex-col gap-1 mb-3">
                <label htmlFor="password">New Password</label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-green-500 rounded-md"
                  type="password"
                  id="password"
                  placeholder="New password"
                  required
                />
                {password && strength && (
                  <div className="mt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex-1 bg-slate-200 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}></div>
                      </div>
                      <span className={`text-xs font-semibold ${strength.text}`}>{strength.label}</span>
                    </div>
                    <ul className="space-y-0.5">
                      {passwordRules.map((rule, i) => (
                        <li key={i} className={`flex items-center gap-1 text-xs ${rule.test(password) ? "text-[#1a6b3c]" : "text-slate-400"}`}>
                          {rule.test(password) ? <FaCheck size={10} /> : <FaTimes size={10} />}
                          {rule.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1 mb-4">
                <label htmlFor="confirm">Confirm New Password</label>
                <input
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={`w-full px-3 py-2 border outline-none rounded-md ${
                    confirm && confirm !== password
                      ? "border-red-400 focus:border-red-400"
                      : "border-slate-200 focus:border-green-500"
                  }`}
                  type="password"
                  id="confirm"
                  placeholder="Confirm new password"
                  required
                />
                {confirm && confirm !== password && (
                  <span className="text-xs text-red-500">Passwords do not match.</span>
                )}
              </div>

              <button className="px-8 w-full py-2 bg-[#1a6b3c] shadow-lg hover:shadow-green-500/40 text-white rounded-md mb-4">
                Reset Password
              </button>
            </form>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ResetPassword;
