import React from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import {
  FaStore,
  FaShieldAlt,
  FaHandshake,
  FaUsers,
  FaBalanceScale,
} from "react-icons/fa";

const stats = [
  { label: "Local Sellers Supported", value: "500+" },
  { label: "Direct Seller Payouts", value: "100%" },
  { label: "Male & Female Entrepreneurs", value: "Equal" },
  { label: "Middlemen Removed", value: "Zero" },
];

const values = [
  {
    icon: <FaHandshake />,
    title: "No Middlemen",
    text: "We connect buyers directly with local sellers so every rupee goes to the people who create and sell the product.",
  },
  {
    icon: <FaUsers />,
    title: "For Everyone",
    text: "We support local-led businesses run by both men and women — giving every entrepreneur a fair chance to grow online.",
  },
  {
    icon: <FaBalanceScale />,
    title: "Full Local Profit",
    text: "Sellers keep the full value of their work. No unnecessary agents cutting into what local businesses rightfully earn.",
  },
  {
    icon: <FaShieldAlt />,
    title: "Trusted Marketplace",
    text: "Secure payments, verified sellers, and transparent pricing so locals and customers can trade with confidence.",
  },
];

const About = () => {
  return (
    <div className="bg-slate-50">
      <Header />

      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute inset-0 bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full text-white">
              <h1 className="text-3xl font-bold">About Us</h1>
              <div className="flex items-center gap-2 text-lg">
                <Link to="/" className="hover:text-[#a8e6c1] transition-colors">
                  Home
                </Link>
                <IoIosArrowForward className="text-sm" />
                <span>About Us</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-10 items-center">
            <div>
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#1a6b3c] bg-[#e8f5ee] px-3 py-1 rounded-full mb-4">
                Our Story
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-800 leading-tight mb-5">
                Empowering local businesses — directly
              </h2>
              <p className="text-slate-600 leading-relaxed mb-4">
                GB Products was built in Gilgit Baltistan with one clear purpose: to
                boost local-led businesses — whether run by men or women — and help
                them sell online without losing their earnings to middlemen.
              </p>
              <p className="text-slate-600 leading-relaxed">
                For too long, local producers and shop owners had to depend on agents
                and resellers who took a large share of the profit. Our platform
                removes that gap, connecting customers straight to local sellers so
                the community keeps the full benefit of every sale.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
              <img
                src="http://localhost:3000/images/banner/shop.png"
                alt="GB Products marketplace"
                className="w-full h-72 object-cover"
              />
              <div className="p-6 flex items-center gap-4 bg-[#f0faf4] border-t border-[#d4e8dc]">
                <div className="w-12 h-12 rounded-full bg-[#1a6b3c] text-white flex items-center justify-center text-xl shrink-0">
                  <FaStore />
                </div>
                <div>
                  <p className="font-bold text-slate-800">Direct Local Marketplace</p>
                  <p className="text-sm text-slate-600">
                    Buy from local sellers and support businesses in your community —
                    with no middlemen in between.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#1a6b3c]">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="grid grid-cols-4 md-lg:grid-cols-2 sm:grid-cols-1 gap-6 text-center text-white">
            {stats.map((item) => (
              <div key={item.label}>
                <p className="text-3xl md:text-4xl font-bold">{item.value}</p>
                <p className="text-green-100 text-sm mt-1">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800">Mission & Vision</h2>
            <div className="w-16 h-1 bg-[#1a6b3c] mx-auto mt-4 rounded-full" />
          </div>
          <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-6">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
              <h3 className="text-xl font-bold text-[#1a6b3c] mb-3">Our Mission</h3>
              <p className="text-slate-600 leading-relaxed">
                Our mission is to boost local-led businesses — including ventures run
                by both men and women — by removing middlemen from the buying and
                selling process, so local sellers receive the full profit they deserve
                for their hard work.
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
              <h3 className="text-xl font-bold text-[#1a6b3c] mb-3">Our Vision</h3>
              <p className="text-slate-600 leading-relaxed">
                A future where every local entrepreneur in Gilgit Baltistan and beyond
                can reach customers directly, grow independently, and build sustainable
                businesses — without agents or intermediaries taking what is rightfully theirs.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-y border-gray-200">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-800">Why Choose GB Products?</h2>
            <p className="text-slate-500 mt-2">
              A fair marketplace built for local sellers and their communities
            </p>
          </div>
          <div className="grid grid-cols-4 md-lg:grid-cols-2 sm:grid-cols-1 gap-6">
            {values.map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-gray-100 bg-slate-50 hover:border-[#1a6b3c]/30 hover:shadow-md transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e8f5ee] text-[#1a6b3c] flex items-center justify-center text-lg mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="bg-[#eef5f1] border border-[#d4e8dc] rounded-2xl p-8 md:p-12 flex flex-row md-lg:flex-col items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[#1a6b3c] text-white flex items-center justify-center shrink-0">
                <FaUsers />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">
                  Support local. Shop direct.
                </h3>
                <p className="text-slate-600">
                  Every purchase helps a local business keep the full profit — no
                  middlemen, no unnecessary cuts.
                </p>
              </div>
            </div>
            <Link
              to="/shops"
              className="px-8 py-3 bg-[#1a6b3c] text-white font-semibold rounded-xl hover:bg-[#155a32] hover:shadow-lg transition-all shrink-0"
            >
              Browse Shop
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
