import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getNav } from "../navigation/index";
import { BiLogOutCircle } from "react-icons/bi";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../store/Reducers/authReducer";
import logo from "../assets/logo.png";

const Sidebar = ({ showSidebar, setShowSidebar }) => {
  const dispatch = useDispatch();
  const { role } = useSelector((state) => state.auth);

  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [allNav, setAllNav] = useState([]);
  useEffect(() => {
    const navs = getNav(role);
    setAllNav(navs);
  }, [role]);
  // console.log(allNav)

  return (
    <div>
      {showSidebar && (
        <div
          onClick={() => setShowSidebar(false)}
          className="fixed w-screen h-screen bg-[rgba(0,0,0,0.5)] top-0 left-0 z-10"
        ></div>
      )}

      <div
        className={`w-[260px] fixed bg-white z-50 top-0 h-screen shadow-[0_0_15px_0_rgb(34_41_47_/_8%)] border-r border-[#d1e8da] transition-all flex flex-col ${
          showSidebar ? "left-0" : "-left-[260px] lg:left-0"
        } `}
      >
        <div className="h-[70px] flex-shrink-0 flex justify-center items-center border-b border-[#d1e8da]">
          <Link to="/" className="w-[180px] h-[50px]">
            <img
              className="w-[270px] h-[80px] object-contain mx-auto"
              src={logo}
              alt=""
            />
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-[16px] py-2">
          <ul>
            {allNav.map((n, i) => (
              <li key={i}>
                <Link
                  to={n.path}
                  className={`${
                    pathname === n.path
                      ? "bg-[#1a6b3c] shadow-green-700/30 text-white duration-500"
                      : "text-slate-700 font-bold duration-200 hover:text-[#1a6b3c]"
                  } px-[12px] py-[9px] rounded-sm flex justify-start items-center gap-[12px] hover:pl-4 transition-all w-full mb-1 `}
                >
                  <span>{n.icon}</span>
                  <span>{n.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex-shrink-0 px-[16px] py-3 border-t border-[#d1e8da]">
          <button
            onClick={() => dispatch(logout({ navigate, role }))}
            className="text-slate-700 font-bold duration-200 px-[12px] py-[9px] rounded-sm flex justify-start items-center gap-[12px] hover:pl-4 hover:text-[#1a6b3c] transition-all w-full"
          >
            <span>
              <BiLogOutCircle />
            </span>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
