import React, { useEffect, useRef, useState } from "react";
import { AiOutlineMessage, AiOutlinePlus } from "react-icons/ai";
import { GrEmoji } from "react-icons/gr";
import { IoSend } from "react-icons/io5";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import socket from "../../socket";
import { FaList } from "react-icons/fa";
import {
  add_friend,
  messageClear,
  send_message,
  updateMessage,
} from "../../store/reducers/chatReducer";
import toast from "react-hot-toast";

const Chat = () => {
  const scrollRef = useRef();

  const dispatch = useDispatch();
  const { sellerId } = useParams();

  const { userInfo } = useSelector((state) => state.auth);
  const { fb_messages, currentFd, my_friends, successMessage } = useSelector(
    (state) => state.chat,
  );

  const [text, setText] = useState("");
  const [receverMessage, setReceverMessage] = useState("");
  const [activeSeller, setActiveSeller] = useState([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!userInfo?.id) return;
    const register = () => socket.emit("add_user", userInfo.id, userInfo);
    register();
    socket.on("connect", register);
    return () => socket.off("connect", register);
  }, [userInfo?.id]);

  useEffect(() => {
    if (!userInfo?.id) return;
    dispatch(
      add_friend({
        sellerId: sellerId || "",
        userId: userInfo.id,
      }),
    ).then((res) => {
      if (res.payload && sellerId) {
        socket.emit("new_customer_chat", {
          sellerId,
          customerInfo: { customerId: userInfo.id, name: userInfo.name },
        });
      }
    });
  }, [sellerId]);

  const send = () => {
    if (text) {
      dispatch(
        send_message({
          userId: userInfo.id,
          text,
          sellerId,
          name: userInfo.name,
        }),
      ).then((res) => {
        if (res.payload?.message) {
          socket.emit("send_customer_message", res.payload.message);
        }
      });
      setText("");
    }
  };

  useEffect(() => {
    const handleSellerMessage = (msg) => setReceverMessage(msg);
    const handleActiveSeller = (sellers) => setActiveSeller(sellers);
    socket.on("seller_message", handleSellerMessage);
    socket.on("activeSeller", handleActiveSeller);
    return () => {
      socket.off("seller_message", handleSellerMessage);
      socket.off("activeSeller", handleActiveSeller);
    };
  }, []);

  useEffect(() => {
    if (successMessage) {
      dispatch(messageClear());
    }
  }, [successMessage]);

  useEffect(() => {
    if (receverMessage) {
      if (
        sellerId === receverMessage.senderId &&
        userInfo.id === receverMessage.receverId
      ) {
        dispatch(updateMessage(receverMessage));
      } else {
        toast.success(receverMessage.senderName + " Send A message");
        dispatch(messageClear());
      }
    }
  }, [receverMessage]);

  // Scroll to bottom whenever messages change (smooth) or seller changes (instant)
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [fb_messages]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "instant" });
  }, [sellerId]);

  return (
    <div className="bg-white p-3 rounded-md">
      <div className="w-full flex relative min-h-[450px]">
        {show && (
          <div
            onClick={() => setShow(false)}
            className="md-lg:block hidden fixed inset-0 bg-black/40 z-40"
          />
        )}
        <div
          className={`w-[230px] shrink-0 bg-white transition-all duration-300 fixed md-lg:static z-50 md-lg:z-auto top-0 h-full md-lg:h-auto shadow-xl md-lg:shadow-none ${
            show ? "left-0" : "-left-[260px]"
          } md-lg:left-auto`}
        >
          <div className="flex justify-center gap-3 items-center text-slate-600 text-xl h-[50px]">
            <span>
              <AiOutlineMessage />
            </span>
            <span>Message</span>
          </div>

          <div className="w-full flex flex-col text-slate-600 py-4 h-[400px] pr-3">
            {my_friends.map((f, i) => (
              <Link
                to={`/dashboard/chat/${f.fdId}`}
                key={i}
                className="flex gap-2 justify-start items-center pl-2 py-[5px]"
              >
                <div className="w-[30px] h-[30px] rounded-full relative">
                  {activeSeller.some((c) => c.sellerId === f.fdId) && (
                    <div className="w-[10px] h-[10px] rounded-full bg-green-500 absolute right-0 bottom-0"></div>
                  )}
                  <img src={f.image} alt="" />
                </div>
                <span>{f.name}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="w-[calc(100%-230px)] md-lg:w-full flex-1 min-w-0">
          {currentFd ? (
            <div className="w-full h-full">
              <div className="flex justify-between gap-3 items-center text-slate-600 text-xl h-[50px]">
                <div className="flex gap-2">
                  <div className="w-[30px] h-[30px] rounded-full relative">
                    {activeSeller.some(
                      (c) => c.sellerId === currentFd.fdId,
                    ) && (
                      <div className="w-[10px] h-[10px] rounded-full bg-green-500 absolute right-0 bottom-0"></div>
                    )}
                    <img src={currentFd.image} alt="" />
                  </div>
                  <span>{currentFd.name}</span>
                </div>

                <div
                  onClick={() => setShow(!show)}
                  className="w-[35px] h-[35px] hidden md-lg:flex cursor-pointer rounded-sm justify-center items-center bg-sky-500 text-white"
                >
                  <FaList />
                </div>
              </div>

              <div className="h-[400px] w-full bg-slate-100 p-3 rounded-md">
                <div className="w-full h-full overflow-y-auto flex flex-col gap-3">
                  {fb_messages.map((m, i) => {
                    if (currentFd?.fdId !== m.receverId) {
                      return (
                        <div
                          key={i}
                          className="w-full flex gap-2 justify-start items-center text-[14px]"
                        >
                          <img
                            className="w-[30px] h-[30px]"
                            src="http://localhost:3000/images/user.png"
                            alt=""
                          />
                          <div className="p-2 bg-purple-500 text-white rounded-md">
                            <span>{m.message}</span>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div
                          key={i}
                          className="w-full flex gap-2 justify-end items-center text-[14px]"
                        >
                          <img
                            className="w-[30px] h-[30px]"
                            src="http://localhost:3000/images/user.png"
                            alt=""
                          />
                          <div className="p-2 bg-cyan-500 text-white rounded-md">
                            <span>{m.message}</span>
                          </div>
                        </div>
                      );
                    }
                  })}
                  <div ref={scrollRef} />
                </div>
              </div>

              <div className="flex p-2 justify-between items-center w-full">
                <div className="w-[40px] h-[40px] border p-2 justify-center items-center flex rounded-full">
                  <label className="cursor-pointer" htmlFor="">
                    <AiOutlinePlus />
                  </label>
                  <input className="hidden" type="file" />
                </div>

                <div className="border h-[40px] p-0 ml-2 w-[calc(100%-90px)] rounded-full relative">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    type="text"
                    placeholder="input message"
                    className="w-full rounded-full h-full outline-none p-3"
                  />

                  <div className="text-2xl right-2 top-2 absolute cursor-auto">
                    <span>
                      <GrEmoji />
                    </span>
                  </div>
                </div>

                <div className="w-[40px] p-2 justify-center items-center rounded-full">
                  <div onClick={send} className="text-2xl cursor-pointer">
                    <IoSend />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div
              onClick={() => setShow(true)}
              className="w-full h-[400px] flex justify-center items-center text-lg font-bold text-slate-600"
            >
              <span>Select Seller</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;
