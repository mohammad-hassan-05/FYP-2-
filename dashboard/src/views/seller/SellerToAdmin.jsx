import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_seller_message,
  send_message_seller_admin,
  updateAdminMessage,
} from "../../store/Reducers/chatReducer";

import { socket } from "../../utils/utils";

const SellerToAdmin = () => {
  const scrollRef = useRef();
  const dispatch = useDispatch();
  const [text, setText] = useState("");

  const {
    seller_admin_message,
  } = useSelector((state) => state.chat);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    if (userInfo?._id) {
      dispatch(get_seller_message());
    }
  }, [userInfo?._id, dispatch]);

  useEffect(() => {
    if (!userInfo?._id) return;
    const register = () =>
      socket.emit("add_seller", String(userInfo._id), userInfo);
    register();
    socket.on("connect", register);
    return () => socket.off("connect", register);
  }, [userInfo?._id]);

  const send = async (e) => {
    e.preventDefault();

    if (!text.trim() || !userInfo?._id) return;

    const result = await dispatch(
      send_message_seller_admin({
        senderId: String(userInfo._id),
        receverId: "",
        message: text.trim(),
        senderName: userInfo.name,
      }),
    );

    if (send_message_seller_admin.fulfilled.match(result)) {
      socket.emit("send_message_seller_to_admin", result.payload.message);
      setText("");
    } else {
      toast.error(result.payload?.error || "Failed to send message");
    }
  };

  useEffect(() => {
    const handler = (msg) => {
      const myId = String(userInfo?._id || "");
      if (
        (String(msg.senderId) === "" && String(msg.receverId) === myId) ||
        String(msg.senderId) === myId
      ) {
        dispatch(updateAdminMessage(msg));
      }
    };
    socket.on("receved_admin_message", handler);
    return () => socket.off("receved_admin_message", handler);
  }, [userInfo?._id, dispatch]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [seller_admin_message]);

  return (
    <div className="px-2 lg:px-7 py-5">
      <div className="w-full bg-[#1a6b3c] px-4 py-4 rounded-md h-[calc(100vh-140px)]">
        <div className="flex w-full h-full relative">
          <div className="w-full md:pl-4">
            <div className="flex justify-between items-center">
              <div className="flex justify-start items-center gap-3">
                <div className="relative">
                  <img
                    className="w-[45px] h-[45px] border-green-500 border-2 max-w-[45px] p-[2px] rounded-full"
                    src="http://localhost:5173/images/demo.jpg"
                    alt=""
                  />
                  <div className="w-[10px] h-[10px] bg-green-500 rounded-full absolute right-0 bottom-0"></div>
                </div>

                <h2 className="text-base text-white font-semibold">Support</h2>
              </div>
            </div>

            <div className="py-4">
              <div className="bg-[#145a30] h-[calc(100vh-290px)] rounded-md p-3 overflow-y-auto">
                {seller_admin_message.map((m, i) => {
                  if (String(userInfo?._id) === String(m.senderId)) {
                    return (
                      <div
                        key={i}
                        className="w-full flex justify-start items-center"
                      >
                        <div className="flex justify-start items-start gap-2 md:px-3 py-2 max-w-full lg:max-w-[85%]">
                          <div>
                            <img
                              className="w-[38px] h-[38px] border-2 border-white rounded-full max-w-[38px] p-[3px]"
                              src="http://localhost:5173/images/demo.jpg"
                              alt=""
                            />
                          </div>

                          <div className="flex justify-center items-start flex-col w-full bg-blue-500 shadow-lg shadow-blue-500/50 text-white py-1 px-2 rounded-sm">
                            <span>{m.message}</span>
                          </div>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div
                        key={i}
                        className="w-full flex justify-end items-center"
                      >
                        <div className="flex justify-start items-start gap-2 md:px-3 py-2 max-w-full lg:max-w-[85%]">
                          <div className="flex justify-center items-start flex-col w-full bg-red-500 shadow-lg shadow-red-500/50 text-white py-1 px-2 rounded-sm">
                            <span>{m.message}</span>
                          </div>

                          <div>
                            <img
                              className="w-[38px] h-[38px] border-2 border-white rounded-full max-w-[38px] p-[3px]"
                              src="http://localhost:5173/images/admin.jpg"
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }
                })}
                <div ref={scrollRef} />
              </div>
            </div>

            <form onSubmit={send} className="flex gap-3">
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full flex justify-between px-2 border border-[#2d9e5f]/40 items-center py-[5px] focus:border-blue-500 rounded-md outline-none bg-transparent text-white"
                type="text"
                placeholder="Input Your Message"
              />

              <button className="shadow-lg bg-[#06b6d4] hover:shadow-cyan-500/50 text-semibold w-[75px] h-[35px] rounded-md text-white flex justify-center items-center">
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerToAdmin;
