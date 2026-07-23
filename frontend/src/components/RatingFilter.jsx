import React from "react";
import { AiFillStar } from "react-icons/ai";
import { CiStar } from "react-icons/ci";

const RatingFilter = ({ rating, setRating, resetRating }) => {
  const options = [5, 4, 3, 2, 1];

  return (
    <div className="py-3">
      <h2 className="text-xl font-bold mb-2 text-slate-600">Rating</h2>
      <div className="flex flex-col gap-1">
        {options.map((stars) => (
          <button
            key={stars}
            type="button"
            onClick={() => setRating(stars)}
            className={`inline-flex items-center gap-0.5 text-base w-fit cursor-pointer rounded-md px-1.5 py-1 transition-colors ${
              rating === stars
                ? "bg-[#e8f5ee] ring-1 ring-[#1a6b3c]"
                : "hover:bg-gray-50"
            }`}
          >
            {[1, 2, 3, 4, 5].map((i) =>
              i <= stars ? (
                <AiFillStar key={i} className="text-orange-500 shrink-0" />
              ) : (
                <CiStar key={i} className="text-orange-300 shrink-0" />
              ),
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={resetRating}
          className={`inline-flex items-center gap-0.5 text-base w-fit cursor-pointer rounded-md px-1.5 py-1 transition-colors ${
            rating === ""
              ? "bg-[#e8f5ee] ring-1 ring-[#1a6b3c]"
              : "hover:bg-gray-50"
          }`}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <CiStar key={i} className="text-orange-300 shrink-0" />
          ))}
          <span className="text-xs text-slate-500 ml-1">All</span>
        </button>
      </div>
    </div>
  );
};

export default RatingFilter;
