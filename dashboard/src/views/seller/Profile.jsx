import React, { useEffect, useMemo, useState } from "react";
import { FaImages } from "react-icons/fa6";
import { FadeLoader } from "react-spinners";
import { FaRegEdit } from "react-icons/fa";
import { FaCheck, FaTimes } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import {
  profile_image_upload,
  messageClear,
  profile_info_add,
  change_password,
} from "../../store/Reducers/authReducer";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../utils/utils";
import { create_stripe_connect_account } from "../../store/Reducers/sellerReducer";
import toast from "react-hot-toast";

const LOCATION_DATA = {
  "Gilgit Division": {
    "Gilgit District": ["Gilgit City", "Juglote", "Nomal", "Sinyar", "Danyore"],
    "Ghizer District": ["Gahkuch", "Gupis", "Ishkoman", "Phander", "Yasin"],
    "Hunza District": ["Aliabad", "Ganish", "Karimabad", "Murtazabad", "Gulmit"],
    "Nagar District": ["Nagar", "Hispar", "Minapin", "Hopar"],
  },
  "Baltistan Division": {
    "Skardu District": ["Skardu City", "Rondu", "Kachura", "Satpara"],
    "Ghanche District": ["Khaplu", "Daghoni", "Maskel", "Saltoro"],
    "Shigar District": ["Shigar", "Askoli", "Arandu"],
    "Kharmang District": ["Kharmang", "Tolti", "Keris"],
  },
  "Diamer Division": {
    "Diamer District": ["Chilas", "Darel", "Tangir", "Thak"],
    "Astore District": ["Astore", "Gurez", "Minimarg", "Doian"],
  },
};

const passwordRules = [
  { label: "At least 8 characters", test: (p) => p.length >= 8 },
  { label: "One uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
  { label: "One number (0-9)", test: (p) => /[0-9]/.test(p) },
  { label: "One special character (!@#$...)", test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const Profile = () => {
  const [state, setState] = useState({
    division: "",
    district: "",
    shopName: "",
    sub_district: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const dispatch = useDispatch();
  const { userInfo, loader, successMessage, errorMessage } = useSelector(
    (state) => state.auth,
  );

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage, dispatch]);

  const add_image = (e) => {
    if (e.target.files.length > 0) {
      const formData = new FormData();
      formData.append("image", e.target.files[0]);
      dispatch(profile_image_upload(formData));
    }
  };

  const inputHandle = (e) => {
    const { name, value } = e.target;
    if (name === "division") {
      setState({ ...state, division: value, district: "", sub_district: "" });
    } else if (name === "district") {
      setState({ ...state, district: value, sub_district: "" });
    } else {
      setState({ ...state, [name]: value });
    }
  };

  const districtOptions = useMemo(
    () => (state.division ? Object.keys(LOCATION_DATA[state.division] || {}) : []),
    [state.division],
  );

  const subDistrictOptions = useMemo(
    () =>
      state.division && state.district
        ? LOCATION_DATA[state.division]?.[state.district] || []
        : [],
    [state.division, state.district],
  );

  const startEditing = () => {
    setState({
      shopName: userInfo.shopInfo?.shopName || "",
      division: userInfo.shopInfo?.division || "",
      district: userInfo.shopInfo?.district || "",
      sub_district: userInfo.shopInfo?.sub_district || "",
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const add = (e) => {
    e.preventDefault();
    dispatch(profile_info_add(state));
    setIsEditing(false);
  };

  const passwordHandle = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  const changePassword = (e) => {
    e.preventDefault();

    if (
      !passwordForm.oldPassword ||
      !passwordForm.newPassword ||
      !passwordForm.confirmPassword
    ) {
      toast.error("Please fill in all fields");
      return;
    }

    const allPassed = passwordRules.every((rule) =>
      rule.test(passwordForm.newPassword),
    );
    if (!allPassed) {
      toast.error("Please meet all password requirements");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    if (passwordForm.oldPassword === passwordForm.newPassword) {
      toast.error("New password must be different from current password");
      return;
    }

    dispatch(
      change_password({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword,
      }),
    ).then((result) => {
      if (result.meta.requestStatus === "fulfilled") {
        setPasswordForm({
          oldPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    });
  };

  return (
    <div className="px-2 lg:px-7 py-5">
      <div className="w-full flex flex-wrap">
        {/* LEFT SIDE */}
        <div className="w-full md:w-6/12">
          <div className="w-full p-4 bg-[#1a6b3c] rounded-md text-white">
            {/* IMAGE (ONLY THIS PART UPDATED) */}
            <div className="flex justify-center items-center py-3">
              {userInfo?.image ? (
                <label
                  htmlFor="img"
                  className="h-[150px] w-[200px] relative p-3 cursor-pointer overflow-hidden"
                >
                  <img src={userInfo.image} alt="" />
                  {loader && (
                    <div className="bg-slate-600 absolute left-0 top-0 w-full h-full opacity-70 flex justify-center items-center z-20">
                      <span>
                        <FadeLoader />
                      </span>
                    </div>
                  )}
                </label>
              ) : (
                <label
                  htmlFor="img"
                  className="flex justify-center items-center flex-col h-[150px] w-[200px] cursor-pointer border border-dashed hover:border-red-500 border-[#d0d2d6] relative"
                >
                  <FaImages />
                  <span>Select Image</span>

                  {loader && (
                    <div className="bg-slate-600 absolute left-0 top-0 w-full h-full opacity-70 flex justify-center items-center z-20">
                      <FadeLoader />
                    </div>
                  )}
                </label>
              )}

              <input
                type="file"
                className="hidden"
                id="img"
                onChange={add_image}
              />
            </div>

            {/* PROFILE INFO */}
            <div className="px-0 md:px-5 py-2">
              <div className="flex justify-between text-sm flex-col gap-2 p-4 bg-slate-800 rounded-md relative">
                <span className="p-[6px] bg-yellow-500 rounded hover:shadow-lg hover:shadow-yellow-500/50 absolute right-2 top-2 cursor-pointer">
                  <FaRegEdit />
                </span>

                <div className="flex gap-2">
                  <span>Name : </span>
                  <span>{userInfo.name}</span>
                </div>

                <div className="flex gap-2">
                  <span>Email : </span>
                  <span>{userInfo.email}</span>
                </div>

                <div className="flex gap-2">
                  <span>Role : </span>
                  <span>{userInfo.role}</span>
                </div>

                <div className="flex gap-2">
                  <span>Status : </span>
                  <span>{userInfo.status}</span>
                </div>

                <div className="flex gap-2 items-center">
                  <span>Payment Account : </span>
                </div>

                <p>
                  {userInfo.payment === "active" ? (
                    <span className="bg-red-500 text-white text-xs cursor-pointer font-normal ml-2 px-2 py-0.5 rounded">
                      {userInfo.payment}
                    </span>
                  ) : (
                    <span
                      onClick={() => dispatch(create_stripe_connect_account())}
                      className="bg-blue-500 text-white text-xs cursor-pointer font-normal ml-2 px-2 py-0.5 rounded"
                    >
                      Click Active
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* SHOP INFO SECTION */}
            <div className="px-0 md:px-5 py-2">
              {!userInfo?.shopInfo || isEditing ? (
                <form onSubmit={add}>
                  <div className="flex flex-col w-full gap-1 mb-2">
                    <label htmlFor="Shop">Shop Name</label>
                    <input
                      value={state.shopName}
                      onChange={inputHandle}
                      className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
                      type="text"
                      name="shopName"
                      id="Shop"
                      placeholder="Shop Name"
                    />
                  </div>

                  <div className="flex flex-col w-full gap-1 mb-2">
                    <label htmlFor="division">Division</label>
                    <select
                      value={state.division}
                      onChange={inputHandle}
                      className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
                      name="division"
                      id="division"
                    >
                      <option value="">-- Select Division --</option>
                      {Object.keys(LOCATION_DATA).map((div) => (
                        <option key={div} value={div}>
                          {div}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col w-full gap-1 mb-2">
                    <label htmlFor="district">District</label>
                    <select
                      value={state.district}
                      onChange={inputHandle}
                      disabled={!state.division}
                      className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white disabled:opacity-50"
                      name="district"
                      id="district"
                    >
                      <option value="">-- Select District --</option>
                      {districtOptions.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col w-full gap-1 mb-2">
                    <label htmlFor="sub">Sub District</label>
                    <select
                      value={state.sub_district}
                      onChange={inputHandle}
                      disabled={!state.district}
                      className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white disabled:opacity-50"
                      name="sub_district"
                      id="sub"
                    >
                      <option value="">-- Select Sub District --</option>
                      {subDistrictOptions.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={loader}
                      className="bg-red-500 w-[160px] hover:shadow-red-300/50 hover:shadow-lg text-white rounded-md px-7 py-2 mb-3"
                    >
                      {loader ? (
                        <PropagateLoader
                          color="#fff"
                          cssOverride={overrideStyle}
                        />
                      ) : (
                        "Save Changes"
                      )}
                    </button>

                    {isEditing && (
                      <button
                        type="button"
                        onClick={cancelEditing}
                        className="bg-slate-600 w-[100px] hover:bg-slate-500 text-white rounded-md px-4 py-2 mb-3"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-2 p-4 bg-slate-800 rounded-md text-sm relative">
                  <span
                    onClick={startEditing}
                    className="p-[6px] bg-yellow-500 absolute right-2 top-2 cursor-pointer rounded"
                  >
                    <FaRegEdit />
                  </span>

                  <div className="flex gap-2">
                    <span>Shop Name :</span>
                    <span>{userInfo.shopInfo?.shopName}</span>
                  </div>

                  <div className="flex gap-2">
                    <span>Division :</span>
                    <span>{userInfo.shopInfo?.division}</span>
                  </div>

                  <div className="flex gap-2">
                    <span>District :</span>
                    <span>{userInfo.shopInfo?.district}</span>
                  </div>

                  <div className="flex gap-2">
                    <span>Sub District :</span>
                    <span>{userInfo.shopInfo?.sub_district}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="w-full md:w-6/12">
          <div className="w-full pl-0 md:pl-7 mt-6 md:mt-0">
            <div className="bg-[#1a6b3c] rounded-md text-white p-4">
              <h1 className="text-lg mb-3 font-semibold">Change Password</h1>

              <form onSubmit={changePassword}>
                <div className="flex flex-col w-full gap-1 mb-2">
                  <label htmlFor="oldPassword">Current Password</label>
                  <input
                    className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
                    type="password"
                    name="oldPassword"
                    id="oldPassword"
                    value={passwordForm.oldPassword}
                    onChange={passwordHandle}
                    placeholder="Current Password"
                  />
                </div>

                <div className="flex flex-col w-full gap-1 mb-2">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
                    type="password"
                    name="newPassword"
                    id="newPassword"
                    value={passwordForm.newPassword}
                    onChange={passwordHandle}
                    placeholder="New Password"
                  />
                </div>

                <div className="flex flex-col w-full gap-1 mb-2">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    className="px-4 py-2 focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white"
                    type="password"
                    name="confirmPassword"
                    id="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={passwordHandle}
                    placeholder="Confirm New Password"
                  />
                </div>

                {passwordForm.newPassword && (
                  <div className="bg-[#145a30] border border-[#2d9e5f]/40 rounded-md p-3 mb-2">
                    <p className="text-xs font-semibold mb-2">Password requirements</p>
                    <ul className="space-y-1">
                      {passwordRules.map((rule) => {
                        const passed = rule.test(passwordForm.newPassword);
                        return (
                          <li
                            key={rule.label}
                            className={`flex items-center gap-2 text-xs ${
                              passed ? "text-green-300" : "text-slate-300"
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
                  className="bg-red-500 hover:shadow-red-300/50 hover:shadow-lg text-white rounded-md px-7 py-2 my-2 disabled:opacity-60"
                >
                  {loader ? (
                    <PropagateLoader color="#fff" cssOverride={overrideStyle} />
                  ) : (
                    "Update Password"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
