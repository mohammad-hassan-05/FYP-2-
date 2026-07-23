import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaGoogle, FaFacebook, FaCheck, FaTimes } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../utils/utils";
import {
  seller_register,
  messageClear,
} from "../../store/Reducers/authReducer";
import toast from "react-hot-toast";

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

const Register = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loader, successMessage, errorMessage } = useSelector(
    (state) => state.auth,
  );
  const [state, setState] = useState({
    name: "",
    email: "",
    password: "",
    shopName: "",
  });

  const inputHandle = (e) => {
    setState({
      ...state,
      [e.target.name]: e.target.value,
    });
  };

  const submit = (e) => {
    e.preventDefault();
    const allPassed = passwordRules.every((r) => r.test(state.password));
    if (!allPassed) {
      toast.error("Please create a strong password meeting all requirements.");
      return;
    }
    dispatch(seller_register(state));
  };
  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      navigate("/");
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);
  return (
    <div className="min-w-screen min-h-screen bg-[#e8f5ee] flex justify-center items-center">
      <div className="w-full max-w-[380px] mx-auto px-4 text-[#ffffff]">
        <div className="bg-[#1a6b3c] p-4 rounded-md">
          <h2 className="text-xl mb-3 font-bold">Welcome to Ecommerce</h2>
          <p className="text-sm mb-3 font-medium">
            Please register your account
          </p>

          <form onSubmit={submit}>
            <div className="flex flex-col w-full gap-1 mb-3">
              <label htmlFor="name">Name</label>
              <input
                onChange={inputHandle}
                value={state.name}
                className="px-3 py-2 outline-none border border-slate-400 bg-transparent rounded-md"
                type="text"
                name="name"
                placeholder="Name"
                id="name"
                required
              />
            </div>

            <div className="flex flex-col w-full gap-1 mb-3">
              <label htmlFor="shopName">Shop Name</label>
              <input
                onChange={inputHandle}
                value={state.shopName}
                className="px-3 py-2 outline-none border border-slate-400 bg-transparent rounded-md"
                type="text"
                name="shopName"
                placeholder="Your Shop Name"
                id="shopName"
                required
              />
            </div>

            <div className="flex flex-col w-full gap-1 mb-3">
              <label htmlFor="email">Email</label>
              <input
                onChange={inputHandle}
                value={state.email}
                className="px-3 py-2 outline-none border border-slate-400 bg-transparent rounded-md"
                type="text"
                name="email"
                placeholder="Email"
                id="email"
                required
              />
            </div>

            <div className="flex flex-col w-full gap-1 mb-3">
              <label htmlFor="password">Password</label>
              <input
                onChange={inputHandle}
                value={state.password}
                className="px-3 py-2 outline-none border border-slate-400 bg-transparent rounded-md"
                type="password"
                name="password"
                placeholder="Password"
                id="password"
                required
              />
              {state.password && (() => {
                const strength = getStrength(state.password);
                return (
                  <div className="mt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex-1 bg-slate-600 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}></div>
                      </div>
                      <span className={`text-xs font-semibold ${strength.text}`}>{strength.label}</span>
                    </div>
                    <ul className="space-y-0.5">
                      {passwordRules.map((rule, i) => (
                        <li key={i} className={`flex items-center gap-1 text-xs ${rule.test(state.password) ? "text-green-400" : "text-slate-400"}`}>
                          {rule.test(state.password) ? <FaCheck size={10} /> : <FaTimes size={10} />}
                          {rule.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}
            </div>

            <div className="flex items-center w-full gap-3 mb-3">
              <input
                className="w-4 h-4 text-blue-600 overflow-hidden bg-gray-200 rounded border-gray-300 focus:ring-blue-500"
                type="checkbox"
                name="checkbox"
                id="checkbox"
              />
              <label htmlFor="checkbox">
                {" "}
                I agree to privacy policy & treams
              </label>
            </div>

            <button
              disabled={loader ? true : false}
              className="bg-[#145a30] w-full hover:shadow-green-700/30 hover:shadow-lg text-white rounded-md px-7 py-2 mb-3"
            >
              {loader ? (
                <PropagateLoader color="#fff" cssOverride={overrideStyle} />
              ) : (
                " Sign Up"
              )}
            </button>

            <div className="flex items-center mb-3 gap-3 justify-center">
              <p>
                Already Have an account ?{" "}
                <Link className="font-bold" to="/login">
                  Sign In
                </Link>{" "}
              </p>
            </div>

            <div className="w-full flex justify-center items-center mb-3">
              <div className="w-[45%] bg-slate-700 h-[1px]"></div>
              <div className="w-[10%] flex justify-center items-center">
                <span className="pb-1">Or</span>
              </div>
              <div className="w-[45%] bg-slate-700 h-[1px] "></div>
            </div>

            <div className="flex justify-center items-center gap-3">
              <div className="w-[135px] h-[35px] flex rounded-md bg-orange-700 shadow-lg hover:shadow-orange-700/50 justify-center cursor-pointer items-center overflow-hidden">
                <span>
                  <FaGoogle />
                </span>
              </div>

              <div className="w-[135px] h-[35px] flex rounded-md bg-blue-700 shadow-lg hover:shadow-blue-700/50 justify-center cursor-pointer items-center overflow-hidden">
                <span>
                  <FaFacebook />
                </span>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
