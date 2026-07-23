import React, { useEffect } from "react";
import { useDispatch } from "react-redux";
import { create_stripe_connect_account } from "../store/Reducers/sellerReducer";
import { FadeLoader } from "react-spinners";

const Refresh = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(create_stripe_connect_account());
  }, [dispatch]);

  return (
    <div className="w-screen h-screen flex justify-center items-center flex-col gap-4">
      <FadeLoader />
      <p>Redirecting to Stripe onboarding...</p>
    </div>
  );
};

export default Refresh;
