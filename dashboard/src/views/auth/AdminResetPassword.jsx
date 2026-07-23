import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaCheck, FaTimes } from "react-icons/fa";
import toast from "react-hot-toast";
import api from "../../api/api";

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
  if (passed <= 2) return { label: "Weak", color: "bg-red-500", width: "w-1/3", text: "text-red-400" };
  if (passed <= 4) return { label: "Medium", color: "bg-yellow-500", width: "w-2/3", text: "text-yellow-400" };
  return { label: "Strong", color: "bg-green-500", width: "w-full", text: "text-green-400" };
};

const AdminResetPassword = () => {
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
      const { data } = await api.post(`/admin/reset-password/${token}`, { password });
      setDone(true);
      toast.success(data.message);
      setTimeout(() => navigate("/admin/login"), 3000);
    } catch (error) {
      toast.error(error.response?.data?.error || "Something went wrong.");
    } finally {
      setLoader(false);
    }
  };

  const strength = password ? getStrength(password) : null;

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
          <h2 className="text-xl mb-2 font-bold">Admin — Reset Password</h2>
          <p className="text-sm mb-4 text-slate-200">Create a new strong password.</p>

          {done ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm mb-4 text-slate-200">
                Password reset! Redirecting to admin login...
              </p>
              <Link to="/admin/login" className="text-sm font-bold underline">Go to Login</Link>
            </div>
          ) : (
            <form onSubmit={submit}>
              <div className="flex flex-col w-full gap-1 mb-3">
                <label htmlFor="password">New Password</label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="px-3 py-2 outline-none border border-slate-400 bg-transparent rounded-md"
                  type="password"
                  id="password"
                  placeholder="New password"
                  required
                />
                {password && strength && (
                  <div className="mt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex-1 bg-slate-600 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}></div>
                      </div>
                      <span className={`text-xs font-semibold ${strength.text}`}>{strength.label}</span>
                    </div>
                    <ul className="space-y-0.5">
                      {passwordRules.map((rule, i) => (
                        <li key={i} className={`flex items-center gap-1 text-xs ${rule.test(password) ? "text-green-400" : "text-slate-400"}`}>
                          {rule.test(password) ? <FaCheck size={10} /> : <FaTimes size={10} />}
                          {rule.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-col w-full gap-1 mb-4">
                <label htmlFor="confirm">Confirm New Password</label>
                <input
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={`px-3 py-2 outline-none border bg-transparent rounded-md ${
                    confirm && confirm !== password ? "border-red-400" : "border-slate-400"
                  }`}
                  type="password"
                  id="confirm"
                  placeholder="Confirm new password"
                  required
                />
                {confirm && confirm !== password && (
                  <span className="text-xs text-red-400">Passwords do not match.</span>
                )}
              </div>

              <button
                disabled={loader}
                className="bg-[#145a30] w-full hover:shadow-green-700/30 hover:shadow-lg text-white rounded-md px-7 py-2 mb-3 disabled:opacity-60"
              >
                {loader ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminResetPassword;
