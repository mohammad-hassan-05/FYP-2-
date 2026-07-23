import React, { useEffect, useRef, useState } from "react";
import { MdEmail } from "react-icons/md";
import { IoMdPhonePortrait } from "react-icons/io";
import { FaFacebookF, FaBell, FaList, FaLock, FaUser } from "react-icons/fa";
import { FaTwitter } from "react-icons/fa6";
import { FaLinkedin } from "react-icons/fa";
import { FaGithub } from "react-icons/fa";
import { IoMdArrowDropdown } from "react-icons/io";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaHeart } from "react-icons/fa6";
import { FaCartShopping } from "react-icons/fa6";
import { FaPhoneAlt } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import {
  get_card_products,
  get_wishlist_products,
} from "../store/reducers/cardReducer";
import {
  add_notification,
  mark_all_read,
} from "../store/reducers/notificationReducer";
import { search_suggestions } from "../store/reducers/homeReducer";
import socket from "../socket";

const Header = () => {
  const dispatch = useDispatch();

  const navigate = useNavigate();
  const { categorys } = useSelector((state) => state.home);
  const { userInfo } = useSelector((state) => state.auth);
  const { card_product_count, wishlist_count } = useSelector(
    (state) => state.card,
  );
  const { notifications, unreadCount } = useSelector(
    (state) => state.notification,
  );
  const { suggestions } = useSelector((state) => state.home);
  const { pathname } = useLocation();

  const [showShidebar, setShowShidebar] = useState(false);
  const [categoryShow, setCategoryShow] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const notifRef = useRef(null);
  const searchRef = useRef(null);
  const categoryRef = useRef(null);
  const debounceRef = useRef(null);
  const [searchValue, setSearchValue] = useState("");
  const [category, setCategory] = useState("");
  const search = () => {
    navigate(`/products/search?category=${category}&&value=${searchValue}`);
  };
  const redirect_card_page = () => {
    if (userInfo) {
      navigate("/card");
    } else {
      navigate("/login");
    }
  };

  useEffect(() => {
    if (userInfo) {
      dispatch(get_card_products(userInfo.id));
      dispatch(get_wishlist_products(userInfo.id));
      socket.emit("add_user", userInfo.id, userInfo);
    }
  }, [userInfo]);

  useEffect(() => {
    const handleNotification = (data) => dispatch(add_notification(data));
    socket.on("order_status_notification", handleNotification);
    socket.on("refund_notification", handleNotification);
    return () => {
      socket.off("order_status_notification", handleNotification);
      socket.off("refund_notification", handleNotification);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (categoryRef.current && !categoryRef.current.contains(e.target)) {
        setCategoryShow(true);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchInput = (e) => {
    const val = e.target.value;
    setSearchValue(val);
    clearTimeout(debounceRef.current);
    if (val.trim().length >= 2) {
      debounceRef.current = setTimeout(() => {
        dispatch(search_suggestions(val.trim()));
        setShowSuggestions(true);
      }, 300);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (slug) => {
    setShowSuggestions(false);
    setSearchValue("");
    navigate(`/product/detail/${slug}`);
  };

  const handleSearchSubmit = () => {
    setShowSuggestions(false);
    search();
  };

  return (
    <div className="w-full bg-white">
      <div className="header-top bg-[#f3f6fa] md-lg:hidden">
        <div className="w-[85%] lg:w-[90%] mx-auto">
          <div className="flex w-full justify-between items-center h-[50px] text-slate-600">
            <ul className="flex justify-start items-center gap-8 font-semibold text-slate-600">
              <li className="flex relative justify-center items-center gap-2 text-sm after:absolute after:h-[18px] after:w-[1px] after:bg-[#afafaf] after:-right-[16px]">
                <span>
                  <MdEmail />
                </span>
                <span>support@gmail.com</span>
              </li>

              <li className="flex relative justify-center items-center gap-2 text-sm">
                <span>
                  <IoMdPhonePortrait />
                </span>
                <span>+(123) 3243 343</span>
              </li>
            </ul>

            <div>
              <div className="flex justify-center items-center gap-10">
                <div className="flex justify-center items-center gap-4 text-slate-600">
                  <a href="#">
                    <FaFacebookF />
                  </a>
                  <a href="#">
                    <FaTwitter />
                  </a>
                  <a href="#">
                    <FaLinkedin />
                  </a>
                  <a href="#">
                    <FaGithub />
                  </a>
                </div>

                <div className="flex group cursor-pointer text-slate-600 text-sm justify-center items-center gap-1 relative after:h-[18px] after:w-[1px] after:bg-[#afafaf] after:-right-[16px] after:absolute before:absolute before:h-[18px] before:bg-[#afafaf] before:w-[1px] before:-left-[20px]">
                  <img src="http://localhost:3000/images/language.png" alt="" />
                  <span>
                    <IoMdArrowDropdown />
                  </span>

                  <ul className="absolute invisible transition-all top-12 rounded-sm duration-200 text-white p-2 w-[100px] flex flex-col gap-3 group-hover:visible group-hover:top-6 group-hover:bg-black z-10">
                    <li>urdu</li>
                    <li>English</li>
                  </ul>
                </div>

                {userInfo ? (
                  <Link
                    className="flex cursor-pointer justify-center items-center gap-2 text-sm text-slate-600"
                    to="/dashboard"
                  >
                    <span>
                      <FaUser />
                    </span>
                    <span>{userInfo.name}</span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-3">
                    <Link
                      to="/login"
                      className="flex cursor-pointer justify-center items-center gap-1.5 text-sm text-slate-600 hover:text-[#1a6b3c] transition-colors"
                    >
                      <FaLock size={12} />
                      <span>Login</span>
                    </Link>
                    <span className="text-gray-300">|</span>
                    <Link
                      to="/register"
                      className="flex cursor-pointer justify-center items-center gap-1.5 text-sm bg-[#1a6b3c] text-white px-3 py-1 rounded-sm hover:bg-[#145a30] transition-colors"
                    >
                      <FaUser size={11} />
                      <span>Register</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white">
        <div className="w-[85%] lg:w-[90%] mx-auto px-4 sm:px-0">
          <div className="h-[80px] md-lg:h-[100px] flex justify-between items-center flex-wrap">
            <div className="md-lg:w-full w-3/12 md-lg:pt-4">
              <div className="flex justify-between items-center gap-3">
                <Link to="/">
                  <img src="http://localhost:3000/images/logo.png" alt="" />
                </Link>

                <div className="flex items-center gap-3 md-lg:flex xl:hidden hidden">
                  <div
                    onClick={() =>
                      navigate(userInfo ? "/dashboard/my-wishlist" : "/login")
                    }
                    className="relative flex justify-center items-center cursor-pointer w-[35px] h-[35px] rounded-full bg-[#e2e2e2]"
                  >
                    <span className="text-xl text-[#1a6b3c]">
                      <FaHeart />
                    </span>
                    {wishlist_count !== 0 && (
                      <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs">
                        {wishlist_count}
                      </div>
                    )}
                  </div>

                  <div
                    onClick={redirect_card_page}
                    className="relative flex justify-center items-center cursor-pointer w-[35px] h-[35px] rounded-full bg-[#e2e2e2]"
                  >
                    <span className="text-xl text-[#1a6b3c]">
                      <FaCartShopping />
                    </span>
                    {card_product_count !== 0 && (
                      <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs">
                        {card_product_count}
                      </div>
                    )}
                  </div>

                  <div
                    className="justify-center items-center w-[30px] h-[30px] bg-white text-slate-600 border border-slate-600 rounded-sm cursor-pointer flex"
                    onClick={() => setShowShidebar(true)}
                  >
                    <span>
                      <FaList />
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:lg:w-full w-9/12">
              <div className="flex justify-between md-lg:justify-center items-center flex-wrap pl-8 md-lg:pl-0">
                <ul className="flex justify-start items-start gap-8 text-sm font-bold uppercase md-lg:hidden">
                  <li>
                    <Link
                      to="/"
                      className={`p-2 block ${pathname === "/" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                    >
                      Home
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/shops"
                      className={`p-2 block ${pathname === "/shops" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                    >
                      Shop
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/coupons"
                      className={`p-2 block ${pathname === "/coupons" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                    >
                      Coupons
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/about"
                      className={`p-2 block ${pathname === "/about" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                    >
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/contact"
                      className={`p-2 block ${pathname === "/contact" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                    >
                      Contact Us
                    </Link>
                  </li>
                </ul>

                <div className="flex md-lg:hidden justify-center items-center gap-5">
                  <div className="flex justify-center gap-5 items-center">
                    <div
                      onClick={() =>
                        navigate(userInfo ? "/dashboard/my-wishlist" : "/login")
                      }
                      className="relative flex justify-center items-center cursor-pointer w-[35px] h-[35px] rounded-full bg-[#e2e2e2]"
                    >
                      <span className="text-xl text-[#1a6b3c]">
                        <FaHeart />
                      </span>
                      {wishlist_count !== 0 && (
                        <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs">
                          {wishlist_count}
                        </div>
                      )}
                    </div>

                    <div
                      onClick={redirect_card_page}
                      className="relative flex justify-center items-center cursor-pointer w-[35px] h-[35px] rounded-full bg-[#e2e2e2]"
                    >
                      <span className="text-xl text-[#1a6b3c]">
                        <FaCartShopping />
                      </span>
                      {card_product_count !== 0 && (
                        <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs">
                          {card_product_count}
                        </div>
                      )}
                    </div>

                    {userInfo && (
                      <div ref={notifRef} className="relative">
                        <div
                          onClick={() => {
                            setShowNotifications(!showNotifications);
                            if (!showNotifications) dispatch(mark_all_read());
                          }}
                          className="relative flex justify-center items-center cursor-pointer w-[35px] h-[35px] rounded-full bg-[#e2e2e2]"
                        >
                          <span className="text-xl text-[#1a6b3c]">
                            <FaBell />
                          </span>
                          {unreadCount > 0 && (
                            <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs font-bold">
                              {unreadCount > 9 ? "9+" : unreadCount}
                            </div>
                          )}
                        </div>

                        {showNotifications && (
                          <div className="absolute top-[45px] right-0 w-[320px] max-w-[calc(100vw-2rem)] bg-white shadow-xl rounded-xl border border-gray-100 z-[9999] overflow-hidden">
                            <div className="flex justify-between items-center px-4 py-3 bg-[#f0faf4] border-b border-[#d1e8da]">
                              <h3 className="font-semibold text-[#1a6b3c] text-sm">
                                Notifications
                              </h3>
                              {notifications.length > 0 && (
                                <span className="text-xs text-[#1a6b3c] bg-white border border-[#d1e8da] px-2 py-0.5 rounded-full">
                                  {notifications.length}
                                </span>
                              )}
                            </div>
                            <div className="max-h-[340px] overflow-y-auto">
                              {notifications.length === 0 ? (
                                <div className="py-8 text-center">
                                  <FaBell className="text-gray-200 text-3xl mx-auto mb-2" />
                                  <p className="text-gray-400 text-sm">No notifications yet</p>
                                </div>
                              ) : (
                                notifications.map((n, i) => (
                                  <div
                                    key={n.id || i}
                                    className={`flex gap-3 px-4 py-3 border-b border-gray-50 hover:bg-[#f0faf4] transition-colors ${!n.read ? "bg-[#f7fdf9]" : ""}`}
                                  >
                                    <div className="w-8 h-8 rounded-full bg-[#e8f5ee] flex items-center justify-center shrink-0 mt-0.5">
                                      <FaBell className="text-[#1a6b3c] text-xs" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-sm font-semibold text-slate-700 truncate">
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
                                      <div className="w-2 h-2 rounded-full bg-[#1a6b3c] mt-1.5 shrink-0" />
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="hidden md-lg:block">
        <div
          onClick={() => setShowShidebar(false)}
          className={`fixed duration-200 transition-all ${
            showShidebar ? "visible" : "invisible"
          } hidden md-lg:block w-screen h-screen bg-[rgba(0,0,0,0.5)] top-0 left-0 z-20`}
        ></div>

        <div
          className={`w-[300px] z-[9999] transition-all duration-200 fixed top-0 ${
            showShidebar ? "left-0" : "-left-[300px]"
          } overflow-y-auto bg-white h-screen py-6 px-8`}
        >
          <div className="flex justify-start flex-col gap-6">
            <Link to="/">
              <img src="http://localhost:3000/images/logo.png" alt="" />
            </Link>

            <div className="flex justify-start items-center gap-10">
              <div className="flex group cursor-pointer text-slate-800 text-sm justify-center items-center gap-1 relative after:h-[18px] after:w-[1px] after:bg-[#afafaf] after:-right-[16px] after:absolute">
                <img src="http://localhost:3000/images/language.png" alt="" />
                <span>
                  <IoMdArrowDropdown />
                </span>
              </div>

              {userInfo ? (
                <Link
                  className="flex cursor-pointer justify-center items-center gap-2 text-sm text-black"
                  to="/dashboard"
                >
                  <FaUser />
                  <span>{userInfo.name}</span>
                </Link>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    to="/login"
                    className="flex items-center gap-1.5 text-sm text-slate-700 hover:text-[#1a6b3c] transition-colors"
                  >
                    <FaLock size={12} />
                    <span>Login</span>
                  </Link>
                  <span className="text-gray-300">|</span>
                  <Link
                    to="/register"
                    className="flex items-center gap-1.5 text-sm bg-[#1a6b3c] text-white px-3 py-1 rounded-sm hover:bg-[#145a30] transition-colors"
                  >
                    <FaUser size={11} />
                    <span>Register</span>
                  </Link>
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 pt-2 border-t border-slate-200">
              <div
                onClick={() => {
                  setShowShidebar(false);
                  navigate(userInfo ? "/dashboard/my-wishlist" : "/login");
                }}
                className="relative flex justify-center items-center cursor-pointer w-[40px] h-[40px] rounded-full bg-[#f0faf4]"
              >
                <span className="text-xl text-[#1a6b3c]">
                  <FaHeart />
                </span>
                {wishlist_count !== 0 && (
                  <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs">
                    {wishlist_count}
                  </div>
                )}
              </div>

              <div
                onClick={() => {
                  setShowShidebar(false);
                  redirect_card_page();
                }}
                className="relative flex justify-center items-center cursor-pointer w-[40px] h-[40px] rounded-full bg-[#f0faf4]"
              >
                <span className="text-xl text-[#1a6b3c]">
                  <FaCartShopping />
                </span>
                {card_product_count !== 0 && (
                  <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px] text-xs">
                    {card_product_count}
                  </div>
                )}
              </div>

              {userInfo && (
                <Link
                  to="/dashboard"
                  onClick={() => setShowShidebar(false)}
                  className="text-sm font-semibold text-[#1a6b3c] hover:underline"
                >
                  My Account
                </Link>
              )}
            </div>

            <ul className="flex flex-col justify-start items-start text-sm font-bold uppercase">
              <li>
                <Link
                  to="/"
                  onClick={() => setShowShidebar(false)}
                  className={`py-2 block ${pathname === "/" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/shops"
                  onClick={() => setShowShidebar(false)}
                  className={`py-2 block ${pathname === "/shops" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  to="/coupons"
                  onClick={() => setShowShidebar(false)}
                  className={`py-2 block ${pathname === "/coupons" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                >
                  Coupons
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  onClick={() => setShowShidebar(false)}
                  className={`py-2 block ${pathname === "/about" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  onClick={() => setShowShidebar(false)}
                  className={`py-2 block ${pathname === "/contact" ? "text-[#1a6b3c]" : "text-slate-600"} `}
                >
                  Contact Us
                </Link>
              </li>
            </ul>
            <div className="flex justify-start items-center gap-4 text-black">
              <a href="#">
                <FaFacebookF />
              </a>
              <a href="#">
                <FaTwitter />{" "}
              </a>
              <a href="#">
                <FaLinkedin />
              </a>
              <a href="#">
                <FaGithub />{" "}
              </a>
            </div>

            <div className="w-full flex justify-end md-lg:justify-start gap-3 items-center">
              <div className="w-[48px] h-[48px] rounded-full flex bg-[#f5f5f5] justify-center items-center ">
                <span>
                  <FaPhoneAlt />
                </span>
              </div>
              <div className="flex justify-end flex-col gap-1">
                <h2 className="text-sm font-medium text-slate-700">
                  +134343455
                </h2>
                <span className="text-xs">Support 24/7</span>
              </div>
            </div>

            <ul className="flex flex-col justify-start items-start gap-3 text-[#1c1c1c]">
              <li className="flex justify-start items-center gap-2 text-sm">
                <span>
                  <MdEmail />
                </span>
                <span>support@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="w-[85%] lg:w-[90%] mx-auto px-4 sm:px-0">
        <div className="flex w-full flex-wrap md-lg:gap-8">
          <div className="w-3/12 md-lg:w-full">
            <div className="bg-white relative" ref={categoryRef}>
              <div
                onClick={() => setCategoryShow(!categoryShow)}
                className="h-[50px] bg-[#1a6b3c] text-white flex justify-center md-lg:justify-between md-lg:px-6 items-center gap-3 font-bold text-md cursor-pointer"
              >
                <div className="flex justify-center items-center gap-3">
                  <span>
                    <FaList />
                  </span>
                  <span>All Category </span>
                </div>
                <span className="pt-1">
                  <IoIosArrowDown />
                </span>
              </div>

              <div
                className={`${categoryShow ? "h-0" : "h-[400px]"} overflow-hidden transition-all md-lg:relative duration-500 absolute z-[99999] bg-[#f0faf4] w-full border-x`}
              >
                <ul className="py-2 text-slate-600 font-medium">
                  {categorys.map((c, i) => {
                    return (
                      <li
                        key={i}
                        className="flex justify-start items-center gap-2 px-[24px] py-[6px]"
                      >
                        <img
                          src={c.image}
                          className="w-[30px] h-[30px] rounded-full overflow-hidden"
                          alt=""
                        />
                        <Link
                          to={`/products?category=${c.name}`}
                          className="text-sm block"
                        >
                          {c.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
          <div className="w-9/12 pl-8 md-lg:pl-0 md-lg:w-full">
            <div className="flex flex-wrap w-full justify-between items-center md-lg:gap-6">
              <div className="w-8/12 md-lg:w-full" ref={searchRef}>
                <div className="flex border h-[50px] items-center relative gap-6">
                  <div className="relative after:absolute after:h-[25px] after:w-[1px] after:bg-[#afafaf] after:-right-[15px] md:hidden">
                    <select
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-[150px] text-slate-600 font-semibold bg-transparent px-2 h-full outline-0 border-none"
                    >
                      <option value="">Select Category</option>
                      {categorys.map((c, i) => (
                        <option key={i} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <input
                    className="w-full relative bg-transparent text-slate-500 outline-0 px-3 h-full"
                    onChange={handleSearchInput}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSearchSubmit();
                      if (e.key === "Escape") setShowSuggestions(false);
                    }}
                    value={searchValue}
                    type="text"
                    placeholder="What do you need"
                    autoComplete="off"
                  />
                  <button
                    onClick={handleSearchSubmit}
                    className="bg-[#1a6b3c] right-0 absolute px-6 sm:px-3 h-full font-semibold uppercase text-white text-sm sm:text-xs"
                  >
                    Search
                  </button>
                </div>

                {/* Autocomplete dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute z-[99999] w-full bg-white border border-gray-200 rounded-b-xl shadow-2xl overflow-hidden mt-0.5">
                    {suggestions.map((s, i) => {
                      const discounted =
                        s.price - Math.floor((s.price * s.discount) / 100);
                      return (
                        <div
                          key={i}
                          onClick={() => handleSuggestionClick(s.slug)}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#f0faf4] cursor-pointer border-b border-gray-50 last:border-0 transition-colors"
                        >
                          <img
                            src={s.images?.[0]}
                            alt={s.name}
                            className="w-10 h-10 object-cover rounded-lg border border-gray-100 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-700 truncate">
                              {s.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {s.category} · {s.shopName}
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-bold text-[#1a6b3c]">
                              ${discounted}
                            </p>
                            {s.discount > 0 && (
                              <p className="text-xs text-red-400 line-through">
                                ${s.price}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div
                      onClick={handleSearchSubmit}
                      className="px-4 py-2.5 text-center text-xs font-semibold text-[#1a6b3c] hover:bg-[#f0faf4] cursor-pointer border-t border-gray-100"
                    >
                      See all results for "{searchValue}"
                    </div>
                  </div>
                )}

                {showSuggestions && searchValue.trim().length >= 2 && suggestions.length === 0 && (
                  <div className="absolute z-[99999] w-full bg-white border border-gray-200 rounded-b-xl shadow-xl mt-0.5">
                    <div className="px-4 py-4 text-center text-sm text-slate-400">
                      No products found for "{searchValue}"
                    </div>
                  </div>
                )}
              </div>
              <div className="w-4/12 block md-lg:hidden pl-2 md-lg:w-full md-lg:pl-0">
                <div className="w-full flex justify-end md-lg:justify-start gap-3 items-center">
                  <div className="w-[48px] h-[48px] rounded-full flex bg-[#f5f5f5] justify-center items-center ">
                    <span>
                      <FaPhoneAlt />
                    </span>
                  </div>
                  <div className="flex justify-end flex-col gap-1">
                    <h2 className="text-md font-medium text-slate-700">
                      +1343-43233455
                    </h2>
                    <span className="text-sm">Support 24/7</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Header;
