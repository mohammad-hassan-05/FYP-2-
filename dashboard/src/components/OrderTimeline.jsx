import React from "react";
import {
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiTruck,
  FiHome,
  FiXCircle,
} from "react-icons/fi";

const STEPS = [
  { key: "pending",    label: "Order Placed",  icon: FiClock },
  { key: "processing", label: "Confirmed",     icon: FiCheckCircle },
  { key: "warehouse",  label: "In Warehouse",  icon: FiPackage },
  { key: "placed",     label: "Shipped",       icon: FiTruck },
  { key: "delivered",  label: "Delivered",     icon: FiHome },
];

const stepIndex = (status) => STEPS.findIndex((s) => s.key === status);

const OrderTimeline = ({ status }) => {
  const isCancelled = status === "cancelled";
  const current = isCancelled ? -1 : stepIndex(status);

  if (isCancelled) {
    return (
      <div className="flex items-center gap-3 bg-red-900/30 border border-red-500/40 rounded-lg px-5 py-4 mb-5">
        <FiXCircle className="text-red-400 shrink-0" size={22} />
        <div>
          <p className="text-red-300 font-semibold text-sm">Order Cancelled</p>
          <p className="text-red-400/70 text-xs mt-0.5">
            This order has been cancelled.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {/* Mobile: vertical list */}
      <div className="flex sm:hidden flex-col gap-0">
        {STEPS.map((step, i) => {
          const done = i <= current;
          const active = i === current;
          const Icon = step.icon;
          return (
            <div key={step.key} className="flex items-stretch gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                    done
                      ? "bg-[#2d9e5f] border-[#2d9e5f] text-white"
                      : "bg-[#145a30] border-[#2d9e5f]/40 text-[#2d9e5f]/50"
                  } ${active ? "ring-2 ring-[#2d9e5f]/40 ring-offset-1 ring-offset-[#1a6b3c]" : ""}`}
                >
                  <Icon size={14} />
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`w-0.5 flex-1 min-h-[24px] my-0.5 ${
                      i < current ? "bg-[#2d9e5f]" : "bg-[#2d9e5f]/20"
                    }`}
                  />
                )}
              </div>
              <div className="pb-4 pt-1">
                <p
                  className={`text-xs font-semibold ${
                    active ? "text-white" : done ? "text-green-300" : "text-[#2d9e5f]/50"
                  }`}
                >
                  {step.label}
                </p>
                {active && (
                  <p className="text-[10px] text-green-200/60 mt-0.5">Current status</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop: horizontal */}
      <div className="hidden sm:flex items-center w-full">
        {STEPS.map((step, i) => {
          const done = i <= current;
          const active = i === current;
          const Icon = step.icon;
          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    done
                      ? "bg-[#2d9e5f] border-[#2d9e5f] text-white shadow-lg shadow-[#2d9e5f]/30"
                      : "bg-[#145a30] border-[#2d9e5f]/30 text-[#2d9e5f]/40"
                  } ${active ? "ring-2 ring-[#2d9e5f]/50 ring-offset-2 ring-offset-[#1a6b3c]" : ""}`}
                >
                  <Icon size={16} />
                </div>
                <span
                  className={`text-[10px] font-semibold text-center whitespace-nowrap ${
                    active ? "text-white" : done ? "text-green-300" : "text-[#2d9e5f]/40"
                  }`}
                >
                  {step.label}
                </span>
              </div>

              {i < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 mx-1 mb-4">
                  <div
                    className={`h-full transition-all ${
                      i < current ? "bg-[#2d9e5f]" : "bg-[#2d9e5f]/20"
                    }`}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
