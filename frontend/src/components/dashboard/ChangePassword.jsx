import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FaCheck, FaTimes } from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";
import { change_password, messageClear } from "../../store/reducers/authReducer";

const passwordRules = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
  { label: "One number (0-9)", test: (p) => /[0-9]/.test(p) },
  { label: "One special character (!@#$...)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const ChangePassword = () => {
  const dispatch = useDispatch();
  const { loader, successMessage, errorMessage } = useSelector(
    (state) => state.auth,
  );

  const [form, setForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage, dispatch]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.oldPassword || !form.newPassword || !form.confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    const allPassed = passwordRules.every((rule) => rule.test(form.newPassword));
    if (!allPassed) {
      toast.error("Please meet all password requirements");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    if (form.oldPassword === form.newPassword) {
      toast.error("New password must be different from current password");
      return;
    }

    dispatch(
      change_password({
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      }),
    );
  };

  return (
    <div className="p-4 md:p-6 bg-white rounded-xl border border-gray-100 shadow-sm max-w-lg">
      <Toaster position="top-right" />
      <h2 className="text-xl font-bold text-slate-800 pb-1">Change Password</h2>
      <p className="text-sm text-slate-500 mb-6">
        Update your account password. Use a strong password you don&apos;t use elsewhere.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="oldPassword" className="text-sm font-semibold text-slate-700">
            Current Password
          </label>
          <input
            className="outline-none px-3 py-2.5 border border-gray-200 rounded-lg text-slate-700 focus:border-[#1a6b3c] transition-colors"
            type="password"
            name="oldPassword"
            id="oldPassword"
            value={form.oldPassword}
            onChange={handleChange}
            placeholder="Enter current password"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="newPassword" className="text-sm font-semibold text-slate-700">
            New Password
          </label>
          <input
            className="outline-none px-3 py-2.5 border border-gray-200 rounded-lg text-slate-700 focus:border-[#1a6b3c] transition-colors"
            type="password"
            name="newPassword"
            id="newPassword"
            value={form.newPassword}
            onChange={handleChange}
            placeholder="Enter new password"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="confirmPassword"
            className="text-sm font-semibold text-slate-700"
          >
            Confirm New Password
          </label>
          <input
            className="outline-none px-3 py-2.5 border border-gray-200 rounded-lg text-slate-700 focus:border-[#1a6b3c] transition-colors"
            type="password"
            name="confirmPassword"
            id="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm new password"
          />
        </div>

        {form.newPassword && (
          <div className="bg-[#f8faf9] border border-[#d4e8dc] rounded-lg p-3">
            <p className="text-xs font-semibold text-slate-600 mb-2">
              Password requirements
            </p>
            <ul className="space-y-1">
              {passwordRules.map((rule) => {
                const passed = rule.test(form.newPassword);
                return (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-2 text-xs ${
                      passed ? "text-[#1a6b3c]" : "text-slate-500"
                    }`}
                  >
                    {passed ? <FaCheck size={10} /> : <FaTimes size={10} />}
                    {rule.label}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <button
          type="submit"
          disabled={loader}
          className="w-full sm:w-auto px-8 py-2.5 bg-[#1a6b3c] hover:bg-[#155a32] shadow-sm hover:shadow-green-500/20 text-white rounded-lg font-semibold disabled:opacity-60 transition-all"
        >
          {loader ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default ChangePassword;
