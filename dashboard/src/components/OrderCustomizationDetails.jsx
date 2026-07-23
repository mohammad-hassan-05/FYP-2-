import React from "react";

const OrderCustomizationDetails = ({ product, compact = false }) => {
  const customizations = product?.customizations || [];
  const request = product?.buyerCustomRequest?.trim();
  const cost = Number(product?.customizationCost) || 0;

  if (!customizations.length && !request && !cost) return null;

  return (
    <div
      className={`${compact ? "mt-1" : "mt-2"} rounded-lg border border-[#2d9e5f]/30 bg-[#0f3d22]/40 p-2`}
    >
      {customizations.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-[10px] uppercase tracking-wide text-green-300/80 font-semibold">
            Customization
          </p>
          {customizations.map((c, i) => (
            <div key={i} className="flex items-start gap-2">
              {c.choiceImage && (
                <img
                  src={c.choiceImage}
                  alt={c.choiceName}
                  className="w-10 h-10 rounded object-cover border border-[#2d9e5f]/40 shrink-0"
                />
              )}
              <div className="text-xs text-green-100">
                <span className="font-semibold">{c.optionLabel}:</span>{" "}
                {c.choiceName}
                {c.extraCost > 0 && (
                  <span className="text-green-300"> (+${c.extraCost})</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {request && (
        <div className={customizations.length ? "mt-2 pt-2 border-t border-[#2d9e5f]/20" : ""}>
          <p className="text-[10px] uppercase tracking-wide text-green-300/80 font-semibold mb-1">
            Buyer Request
          </p>
          <p className="text-xs text-green-100 italic">"{request}"</p>
        </div>
      )}
      {cost > 0 && (
        <p className="text-xs text-green-300 font-semibold mt-2">
          Extra customization: +${cost}
        </p>
      )}
    </div>
  );
};

export default OrderCustomizationDetails;
