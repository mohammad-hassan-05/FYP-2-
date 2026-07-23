import React, { useEffect, useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { FaFacebookF, FaGoogle } from "react-icons/fa6";
import { FaCheck, FaTimes } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { customer_register, messageClear } from "../store/reducers/authReducer";
import toast from "react-hot-toast";
import { FadeLoader } from "react-spinners";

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
  return { label: "Strong", color: "bg-green-500", width: "w-full", text: "text-green-600" };
};

const Register = () => {
  const navigate = useNavigate();
  const { loader, errorMessage, successMessage, userInfo } = useSelector(
    (state) => state.auth,
  );
  const [state, setState] = useState({
    name: "",
    email: "",
    password: "",
  });
  const dispatch = useDispatch();

  const inputHandle = (e) => {
    setState({
      ...state,
      [e.target.name]: e.target.value,
    });
  };

  const register = (e) => {
    e.preventDefault();
    const allPassed = passwordRules.every((r) => r.test(state.password));
    if (!allPassed) {
      toast.error("Please create a strong password meeting all requirements.");
      return;
    }
    dispatch(customer_register(state));
  };
  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
    if (userInfo) {
      navigate("/");
    }
  }, [successMessage, errorMessage]);
  return (
    <div>
      {loader && (
        <div className="w-screen h-screen flex justify-center items-center fixed left-0 top-0 bg-[#38303033] z-[999]">
          <FadeLoader />
        </div>
      )}
      <Header />

      <div className="bg-slate-200 mt-4">
        <div className="w-full justify-center items-center p-4 sm:p-6 md-lg:p-8 lg:p-10">
          <div className="grid grid-cols-2 md-lg:grid-cols-1 w-[60%] md-lg:w-full max-w-4xl mx-auto bg-white rounded-md overflow-hidden">
            <div className="px-4 sm:px-6 md-lg:px-8 py-6 sm:py-8">
              <h2 className="text-center w-full text-xl text-slate-600 font-bold">
                Register
              </h2>

              <div>
                <form onSubmit={register} className="text-slate-600">
                  <div className="flex flex-col gap-1 mb-2">
                    <label htmlFor="name">Name</label>
                    <input
                      onChange={inputHandle}
                      value={state.name}
                      className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-[#1a6b3c] rounded-md"
                      type="text"
                      name="name"
                      id="name"
                      placeholder="Name"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1 mb-2">
                    <label htmlFor="email">Email</label>
                    <input
                      onChange={inputHandle}
                      value={state.email}
                      className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-[#1a6b3c] rounded-md"
                      type="email"
                      name="email"
                      id="email"
                      placeholder="Email"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1 mb-2">
                    <label htmlFor="password">Password</label>
                    <input
                      onChange={inputHandle}
                      value={state.password}
                      className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-[#1a6b3c] rounded-md"
                      type="password"
                      name="password"
                      id="password"
                      placeholder="Password"
                      required
                    />
                    {state.password && (() => {
                      const strength = getStrength(state.password);
                      return (
                        <div className="mt-1">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="flex-1 bg-slate-200 rounded-full h-1.5">
                              <div className={`h-1.5 rounded-full transition-all duration-300 ${strength.color} ${strength.width}`}></div>
                            </div>
                            <span className={`text-xs font-semibold ${strength.text}`}>{strength.label}</span>
                          </div>
                          <ul className="space-y-0.5">
                            {passwordRules.map((rule, i) => (
                              <li key={i} className={`flex items-center gap-1 text-xs ${rule.test(state.password) ? "text-green-600" : "text-slate-400"}`}>
                                {rule.test(state.password) ? <FaCheck size={10} /> : <FaTimes size={10} />}
                                {rule.label}
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })()}
                  </div>

                  <button className="px-8 w-full py-2 bg-[#1a6b3c] shadow-lg hover:shadow-green-500/40 text-white rounded-md">
                    Register
                  </button>
                </form>

                <div className="flex justify-center items-center py-2">
                  <div className="h-[1px] bg-slate-300 w-[95%]"></div>
                  <span className="px-3 text-slate-600">Or</span>
                  <div className="h-[1px] bg-slate-300 w-[95%]"></div>
                </div>

                <button className="px-8 w-full py-2 bg-indigo-500 shadow hover:shadow-indigo-500/50 text-white rounded-md flex justify-center items-center gap-2 mb-3">
                  <span>
                    <FaFacebookF />
                  </span>
                  <span>Login With Facebook</span>
                </button>

                <button className="px-8 w-full py-2 bg-red-500 shadow hover:shadow-red-500/50 text-white rounded-md flex justify-center items-center gap-2 mb-3">
                  <span>
                    <FaGoogle />
                  </span>
                  <span>Login With Google</span>
                </button>
              </div>

              <div className="text-center text-slate-600 pt-1">
                <p>
                  You Have No Account?
                  <Link className="text-blue-500" to="/login">
                    {" "}
                    Login
                  </Link>
                </p>
              </div>
              <a target="_blank" href="http://localhost:5173/login">
                <div className="px-8 w-full py-2 bg-[#02e3e0] shadow hover:shadow-red-500/50 text-white rounded-md flex justify-center items-center gap-2 mb-3">
                  Login As a Seller
                </div>
              </a>

              <a target="_blank" href="http://localhost:5173/register">
                <div className="px-8 w-full py-2 bg-[#ad2cc4] shadow hover:shadow-red-500/50 text-white rounded-md flex justify-center items-center gap-2 mb-3">
                  Register As a Seller
                </div>
              </a>
            </div>

            <div className="block md-lg:hidden w-full py-4 pr-0 md-lg:pr-4">
              <img
                src="http://localhost:3000/images/login.jpg"
                alt=""
                className="w-full h-full max-h-[280px] object-cover rounded-md"
              />
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Register;
