import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaFacebookF, FaTwitter, FaLinkedin, FaGithub } from "react-icons/fa";
import { useSelector } from "react-redux";
import { FaHeart } from "react-icons/fa6";
import { FaCartShopping } from "react-icons/fa6";

const Footer = ({ title }) => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const { card_product_count, wishlist_count } = useSelector(
    (state) => state.card,
  );

  return (
    <footer className="bg-[#f3f6fa]">
      <div className="w-[85%] flex flex-wrap mx-auto border-b py-16 md-lg:pb-10 sm:pb-6 px-4 sm:px-0">
        {/* Logo & Info */}
        <div className="w-3/12 lg:w-4/12 md-lg:w-full">
          <div className="flex flex-col gap-3">
            <img
              className="w-[190px] h-[70px]"
              src="http://localhost:3000/images/logo.png"
              alt="GB Products logo"
            />
            <ul className="flex flex-col gap-2 text-slate-600">
              <li>Address : Gilgit Baltistan, Pakistan</li>
              <li>Phone : +92 300 0000000</li>
              <li>Email : support@gbproducts.com</li>
            </ul>
          </div>
        </div>

        {/* Links */}
        <div className="w-5/12 lg:w-8/12 md-lg:w-full md-lg:mt-8">
          <div className="flex justify-center md-lg:justify-start w-full">
            <div>
              <h2 className="font-bold text-lg mb-2">Useful Links</h2>

              <div className="flex flex-col xs:flex-row justify-between gap-8 xs:gap-[40px] lg:gap-[40px]">
                <ul className="flex flex-col gap-2 text-slate-600 text-sm font-semibold">
                  <li>
                    <Link to="/about">About GB Products</Link>
                  </li>
                  <li>
                    <Link to="/shops">Our Shop</Link>
                  </li>
                  <li>
                    <Link to="/contact">Contact Us</Link>
                  </li>
                  <li>
                    <Link to="#">Privacy Policy</Link>
                  </li>
                  <li>
                    <Link to="/coupons">Coupons</Link>
                  </li>
                </ul>

                <ul className="flex flex-col gap-2 text-slate-600 text-sm font-semibold">
                  <li>
                    <Link to="#">Services</Link>
                  </li>
                  <li>
                    <Link to="#">Company Profile</Link>
                  </li>
                  <li>
                    <Link to="#">Shipping Details</Link>
                  </li>
                  <li>
                    <Link to="#">Terms & Conditions</Link>
                  </li>
                  <li>
                    <Link to="/contact">Support</Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="w-4/12 lg:w-full lg:mt-6 md-lg:w-full md-lg:mt-8">
          <div className="w-full flex flex-col justify-start gap-5">
            <h2 className="font-bold text-lg mb-2">Join GB Products</h2>
            <span>
              Get updates about our latest products and special offers
            </span>

            <div className="h-[50px] w-full bg-white border relative flex sm:flex-col sm:h-auto sm:gap-2">
              <input
                className="h-full sm:h-[44px] bg-transparent w-full px-3 outline-0"
                type="text"
                placeholder="Enter Your Email"
              />
              <button className="h-full sm:h-[44px] sm:w-full sm:relative sm:rounded-md absolute right-0 bg-[#1a6b3c] text-white uppercase px-4 font-bold text-sm">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* ✅ Social Icons (added properly) */}
        <div className="w-full mt-8">
          <ul className="flex justify-center items-center gap-3">
            <li>
              <a
                className="w-[38px] h-[38px] hover:bg-[#1a6b3c] hover:text-white flex justify-center items-center bg-white rounded-full"
                href="#"
              >
                <FaFacebookF />
              </a>
            </li>
            <li>
              <a
                className="w-[38px] h-[38px] hover:bg-[#1a6b3c] hover:text-white flex justify-center items-center bg-white rounded-full"
                href="#"
              >
                <FaTwitter />
              </a>
            </li>
            <li>
              <a
                className="w-[38px] h-[38px] hover:bg-[#1a6b3c] hover:text-white flex justify-center items-center bg-white rounded-full"
                href="#"
              >
                <FaLinkedin />
              </a>
            </li>
            <li>
              <a
                className="w-[38px] h-[38px] hover:bg-[#1a6b3c] hover:text-white flex justify-center items-center bg-white rounded-full"
                href="#"
              >
                <FaGithub />
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom */}
      <div className="w-[90%] flex justify-center items-center text-slate-600 mx-auto py-5 text-center">
        <span>Copyright © 2026 GB Products. All Rights Reserved</span>
      </div>
      <div className="hidden fixed md-lg:block w-[50px] h-[110px] bottom-3 right-2 bg-white rounded-full p-2">
        <div className="w-full h-full flex gap-3 flex-col justify-center items-center">
          <div
            onClick={() => navigate(userInfo ? "/card" : "/login")}
            className="relative flex justify-center items-center cursor-pointer w-[35px] h-[35px] rounded-full bg-[#e2e2e2]"
          >
            <span className="text-xl text-[#1a6b3c]">
              <FaCartShopping />
            </span>
            {card_product_count !== 0 && (
              <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px]">
                {card_product_count}
              </div>
            )}
          </div>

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
              <div className="w-[20px] h-[20px] absolute bg-red-500 rounded-full text-white flex justify-center items-center -top-[3px] -right-[5px]">
                {wishlist_count}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
