import React, { useState } from "react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { IoIosArrowForward } from "react-icons/io";
import {
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaFacebookF,
  FaTwitter,
  FaLinkedin,
} from "react-icons/fa";
import toast from "react-hot-toast";

const contactInfo = [
  {
    icon: <FaMapMarkerAlt />,
    title: "Our Location",
    detail: "Gilgit Baltistan, Pakistan",
  },
  {
    icon: <FaPhone />,
    title: "Phone Number",
    detail: "+92 300 0000000",
  },
  {
    icon: <FaEnvelope />,
    title: "Email Address",
    detail: "support@gbproducts.com",
  },
  {
    icon: <FaClock />,
    title: "Working Hours",
    detail: "Mon – Sat: 9:00 AM – 6:00 PM",
  },
];

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Message sent! We will get back to you soon.");
      setForm({ name: "", email: "", subject: "", message: "" });
    }, 800);
  };

  return (
    <div className="bg-slate-50">
      <Header />

      <section className='bg-[url("http://localhost:3000/images/banner/shop.png")] h-[220px] mt-6 bg-cover bg-no-repeat relative bg-left'>
        <div className="absolute inset-0 bg-[#2422228a]">
          <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] h-full mx-auto">
            <div className="flex flex-col justify-center gap-1 items-center h-full text-white">
              <h1 className="text-3xl font-bold">Contact Us</h1>
              <div className="flex items-center gap-2 text-lg">
                <Link to="/" className="hover:text-[#a8e6c1] transition-colors">
                  Home
                </Link>
                <IoIosArrowForward className="text-sm" />
                <span>Contact Us</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14">
        <div className="w-[85%] md:w-[80%] sm:w-[90%] lg:w-[90%] mx-auto">
          <div className="grid grid-cols-4 lg:grid-cols-2 sm:grid-cols-1 gap-5 mb-12">
            {contactInfo.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col items-center text-center hover:border-[#1a6b3c]/30 transition-colors"
              >
                <div className="w-11 h-11 rounded-full bg-[#e8f5ee] text-[#1a6b3c] flex items-center justify-center text-lg mb-3">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-800 text-sm mb-1">{item.title}</h3>
                <p className="text-slate-600 text-sm">{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-5 md-lg:grid-cols-1 gap-8">
            <div className="col-span-3 md-lg:col-span-1 bg-white rounded-2xl border border-gray-200 shadow-md p-6 md:p-8">
              <h2 className="text-2xl font-bold text-slate-800 mb-1">
                Send Us a Message
              </h2>
              <p className="text-slate-500 text-sm mb-6">
                Have a question about an order, seller, or our platform? We&apos;d love
                to hear from you.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-[#1a6b3c] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-[#1a6b3c] transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Order inquiry, partnership, etc."
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-[#1a6b3c] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={5}
                    placeholder="Write your message here..."
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-[#1a6b3c] transition-colors resize-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-8 py-3 bg-[#1a6b3c] text-white font-semibold rounded-xl hover:bg-[#155a32] disabled:opacity-60 transition-all"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>

            <div className="col-span-2 md-lg:col-span-1 flex flex-col gap-6">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
                <div className="h-48 bg-[#eef5f1] flex items-center justify-center border-b border-[#d4e8dc]">
                  <div className="text-center px-6">
                    <FaMapMarkerAlt className="text-4xl text-[#1a6b3c] mx-auto mb-2" />
                    <p className="font-bold text-slate-800">Gilgit Baltistan</p>
                    <p className="text-sm text-slate-600">Pakistan</p>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-slate-800 mb-2">Visit Our Office</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    We welcome visitors during business hours. For seller onboarding
                    or partnership meetings, please email us in advance to schedule
                    an appointment.
                  </p>
                </div>
              </div>

              <div className="bg-[#1a6b3c] rounded-2xl p-6 text-white">
                <h3 className="font-bold text-lg mb-3">Follow Us</h3>
                <p className="text-green-100 text-sm mb-4">
                  Stay updated with new products, offers, and platform news.
                </p>
                <div className="flex gap-3">
                  {[FaFacebookF, FaTwitter, FaLinkedin].map((Icon, i) => (
                    <a
                      key={i}
                      href="#"
                      className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center hover:bg-white hover:text-[#1a6b3c] transition-all"
                    >
                      <Icon />
                    </a>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
                <h3 className="font-bold text-slate-800 mb-3">Quick Help</h3>
                <ul className="flex flex-col gap-2 text-sm">
                  <li>
                    <Link
                      to="/dashboard/my-orders"
                      className="text-[#1a6b3c] hover:underline"
                    >
                      Track your order →
                    </Link>
                  </li>
                  <li>
                    <Link to="/shops" className="text-[#1a6b3c] hover:underline">
                      Browse products →
                    </Link>
                  </li>
                  <li>
                    <Link to="/about" className="text-[#1a6b3c] hover:underline">
                      Learn about us →
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
