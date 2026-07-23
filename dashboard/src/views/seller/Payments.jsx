import React, { forwardRef, useEffect, useState } from "react";
import { MdCurrencyExchange } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { FixedSizeList as List } from "react-window";
import {
  get_seller_payment_details,
  messageClear,
  send_withdrowal_request,
} from "../../store/Reducers/PaymentReducer";
import toast from "react-hot-toast";
import moment from "moment";

function handleOnWheel({ deltaY }) {
  console.log("handleOnWheel", deltaY);
}

const outerElementType = forwardRef((props, ref) => (
  <div ref={ref} onWheel={handleOnWheel} {...props} />
));

const Payments = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);

  const {
    successMessage,
    errorMessage,
    loader,
    pendingWithdrows,
    successWithdrows,
    totalAmount,
    withdrowAmount,
    pendingAmount,
    availableAmount,
  } = useSelector((state) => state.payment);

  const [amount, setAmount] = useState(0);

  const MIN_WITHDRAWAL = 10;

  const sendRequest = (e) => {
    e.preventDefault();
    const requested = Number(amount);
    if (!requested || requested <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (requested < MIN_WITHDRAWAL) {
      toast.error(`Minimum withdrawal amount is $${MIN_WITHDRAWAL}`);
      return;
    }
    if (requested > availableAmount) {
      toast.error(`Amount exceeds available balance ($${availableAmount})`);
      return;
    }
    dispatch(send_withdrowal_request({ amount: requested, sellerId: userInfo._id }));
    setAmount(0);
  };

  const Row = ({ index, style }) => (
    <div style={{ ...style, width: "100%" }} className="flex text-sm text-white font-medium w-full min-w-[280px]">
      <div className="w-[25%] p-2">{index + 1}</div>
      <div className="w-[25%] p-2 whitespace-nowrap">
        ${pendingWithdrows[index]?.amount}
      </div>
      <div className="w-[25%] p-2">
        <span className="py-[1px] px-[5px] bg-slate-300 text-blue-500 rounded-md text-sm">
          {pendingWithdrows[index]?.status}
        </span>
      </div>
      <div className="w-[25%] p-2 whitespace-nowrap">
        {" "}
        {moment(pendingWithdrows[index]?.createdAt).format("LL")}{" "}
      </div>
    </div>
  );

  const Rows = ({ index, style }) => {
    return (
      <div style={{ ...style, width: "100%" }} className="flex text-sm text-white font-medium w-full min-w-[280px]">
        <div className="w-[25%] p-2 whitespace-nowrap">{index + 1}</div>
        <div className="w-[25%] p-2 whitespace-nowrap">
          ${successWithdrows[index]?.amount}
        </div>
        <div className="w-[25%] p-2 whitespace-nowrap">
          <span className="py-[1px] px-[5px] bg-slate-300 text-blue-500 rounded-md text-sm">
            {successWithdrows[index]?.status}
          </span>
        </div>
        <div className="w-[25%] p-2 whitespace-nowrap">
          {" "}
          {moment(successWithdrows[index]?.createdAt).format("LL")}{" "}
        </div>
      </div>
    );
  };

  useEffect(() => {
    dispatch(get_seller_payment_details(userInfo._id));
  }, []);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  return (
    <div className="px-2 md:px-7 py-5">
      {/* TOP CARDS */}
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-7 mb-5">
        <div className="flex justify-between items-center p-5 bg-[#fae8e8] rounded-md">
          <div className="text-[#5c5a5a]">
            <h2 className="text-2xl font-bold">${totalAmount}</h2>
            <span className="text-sm font-bold">Total Sales</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#fa0305] flex justify-center items-center">
            <MdCurrencyExchange className="text-[#fae8e8]" />
          </div>
        </div>

        <div className="flex justify-between items-center p-5 bg-[#fde2ff] rounded-md">
          <div className="text-[#5c5a5a]">
            <h2 className="text-2xl font-bold">${availableAmount}</h2>
            <span className="text-sm font-bold">Available Amount</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#760077] flex justify-center items-center">
            <MdCurrencyExchange className="text-[#fae8e8]" />
          </div>
        </div>

        <div className="flex justify-between items-center p-5 bg-[#e9feea] rounded-md">
          <div className="text-[#5c5a5a]">
            <h2 className="text-2xl font-bold">${withdrowAmount}</h2>
            <span className="text-sm font-bold">Withdrawal Amount</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#038000] flex justify-center items-center">
            <MdCurrencyExchange className="text-[#fae8e8]" />
          </div>
        </div>

        <div className="flex justify-between items-center p-5 bg-[#ecebff] rounded-md">
          <div className="text-[#5c5a5a]">
            <h2 className="text-2xl font-bold">${pendingAmount}</h2>
            <span className="text-sm font-bold">Pending Amount</span>
          </div>
          <div className="w-[40px] h-[47px] rounded-full bg-[#0200f8] flex justify-center items-center">
            <MdCurrencyExchange className="text-[#fae8e8]" />
          </div>
        </div>
      </div>

      {/* MAIN SECTION */}
      <div className="grid md:grid-cols-2 gap-7">
        {/* LEFT SIDE */}
        <div className="bg-[#1a6b3c] text-white rounded-md p-5">
          <h2 className="text-lg">Send Request</h2>
          <div className="pt-5 mb-5">
            <form onSubmit={sendRequest}>
              <div className="flex gap-3 flex-wrap">
                <div className="flex flex-col gap-1 md:w-[75%]">
                  <input
                    onChange={(e) => setAmount(e.target.value)}
                    value={amount}
                    min={MIN_WITHDRAWAL}
                    max={availableAmount}
                    type="number"
                    placeholder={`Min $${MIN_WITHDRAWAL}`}
                    className="px-3 py-2 w-full focus:border-white outline-none bg-[#145a30] border border-[#2d9e5f]/40 rounded-md text-white placeholder:text-slate-400"
                    name="amount"
                  />
                  <span className="text-xs text-slate-300">
                    Available: <strong>${availableAmount}</strong> &nbsp;·&nbsp; Min: <strong>${MIN_WITHDRAWAL}</strong>
                  </span>
                </div>
                <button
                  disabled={loader}
                  className="bg-red-500 hover:shadow-red-500/40 hover:shadow-md text-white rounded-md px-7 py-2 disabled:opacity-60"
                >
                  {loader ? "Sending…" : "Submit"}
                </button>
              </div>
            </form>
          </div>

          <h2 className="text-lg pb-4">Pending Request</h2>

          <div className="w-full overflow-x-auto">
            <div className="flex bg-[#145a30] text-white text-xs font-bold w-full min-w-[280px]">
              <div className="w-[25%] p-2">No</div>
              <div className="w-[25%] p-2">Amount</div>
              <div className="w-[25%] p-2">Status</div>
              <div className="w-[25%] p-2">Date</div>
            </div>

            <List
              className="w-full"
              style={{ width: "100%" }}
              height={350}
              itemCount={pendingWithdrows.length}
              itemSize={35}
              outerElementType={outerElementType}
            >
              {Row}
            </List>
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="bg-[#1a6b3c] text-white rounded-md p-5">
          <h2 className="text-lg pb-4">Success Withdrawal</h2>

          <div className="w-full overflow-x-auto">
            <div className="flex bg-[#145a30] text-white text-xs font-bold w-full min-w-[280px]">
              <div className="w-[25%] p-2">No</div>
              <div className="w-[25%] p-2">Amount</div>
              <div className="w-[25%] p-2">Status</div>
              <div className="w-[25%] p-2">Date</div>
            </div>

            <List
              className="w-full"
              style={{ width: "100%" }}
              height={350}
              itemCount={successWithdrows.length}
              itemSize={35}
              outerElementType={outerElementType}
            >
              {Rows}
            </List>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payments;
