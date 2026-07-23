import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  update_customization,
  upload_choice_image,
  messageClear,
} from "../store/Reducers/productReducer";
import { FaPlus, FaTrash, FaToggleOn, FaToggleOff, FaSave } from "react-icons/fa";
import toast from "react-hot-toast";

const CustomizationManager = ({ product }) => {
  const dispatch = useDispatch();
  const { successMessage, errorMessage } = useSelector((state) => state.product);

  const [enabled, setEnabled] = useState(false);
  const [allowCustomRequest, setAllowCustomRequest] = useState(true);
  const [options, setOptions] = useState([]);
  const [uploadingKey, setUploadingKey] = useState("");

  useEffect(() => {
    if (product) {
      setEnabled(product.customizationEnabled || false);
      setAllowCustomRequest(product.allowCustomRequest !== false);
      setOptions(
        product.customizationOptions?.length
          ? JSON.parse(JSON.stringify(product.customizationOptions))
          : [],
      );
    }
  }, [product]);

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

  const addOption = () => {
    setOptions([
      ...options,
      { label: "", choices: [{ name: "", extraCost: 0, image: "" }] },
    ]);
  };

  const removeOption = (oi) => {
    setOptions(options.filter((_, i) => i !== oi));
  };

  const updateOptionLabel = (oi, val) => {
    const next = [...options];
    next[oi] = { ...next[oi], label: val };
    setOptions(next);
  };

  const addChoice = (oi) => {
    const next = [...options];
    next[oi] = {
      ...next[oi],
      choices: [...next[oi].choices, { name: "", extraCost: 0, image: "" }],
    };
    setOptions(next);
  };

  const removeChoice = (oi, ci) => {
    const next = [...options];
    next[oi] = {
      ...next[oi],
      choices: next[oi].choices.filter((_, i) => i !== ci),
    };
    setOptions(next);
  };

  const updateChoice = (oi, ci, field, val) => {
    const next = [...options];
    const choices = [...next[oi].choices];
    choices[ci] = {
      ...choices[ci],
      [field]: field === "extraCost" ? Number(val) : val,
    };
    next[oi] = { ...next[oi], choices };
    setOptions(next);
  };

  const handleChoiceImageUpload = async (oi, ci, file) => {
    if (!file || !product?._id) return;
    const key = `${oi}_${ci}`;
    setUploadingKey(key);
    const formData = new FormData();
    formData.append("productId", product._id);
    formData.append("image", file);
    const result = await dispatch(upload_choice_image(formData));
    setUploadingKey("");
    if (upload_choice_image.fulfilled.match(result)) {
      updateChoice(oi, ci, "image", result.payload.url);
      toast.success("Choice image uploaded");
    } else {
      toast.error(result.payload?.error || "Image upload failed");
    }
  };

  const handleSave = () => {
    for (const opt of options) {
      if (!opt.label.trim()) {
        toast.error("All option labels are required");
        return;
      }
      for (const ch of opt.choices) {
        if (!ch.name.trim()) {
          toast.error("All choice names are required");
          return;
        }
        if (ch.extraCost < 0) {
          toast.error("Extra cost cannot be negative");
          return;
        }
      }
    }
    dispatch(
      update_customization({
        productId: product._id,
        customizationEnabled: enabled,
        allowCustomRequest,
        customizationOptions: options,
      }),
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 mt-5">
      <div className="flex items-center justify-between mb-5 pb-4 border-b">
        <div>
          <h3 className="text-slate-700 font-bold text-base">
            Product Customization
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Buyers can pick options and optionally add a custom request
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEnabled(!enabled)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
            enabled
              ? "bg-[#1a6b3c] text-white hover:bg-[#145a30]"
              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
          }`}
        >
          {enabled ? (
            <>
              <FaToggleOn size={16} /> Enabled
            </>
          ) : (
            <>
              <FaToggleOff size={16} /> Disabled
            </>
          )}
        </button>
      </div>

      {enabled && (
        <>
          <div className="flex items-center justify-between mb-4 p-3 bg-[#f0faf4] rounded-lg">
            <div>
              <p className="text-sm font-semibold text-slate-700">
                Allow buyer custom request
              </p>
              <p className="text-xs text-slate-400">
                Text field for special instructions from buyer
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAllowCustomRequest(!allowCustomRequest)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                allowCustomRequest
                  ? "bg-[#1a6b3c] text-white"
                  : "bg-gray-200 text-gray-500"
              }`}
            >
              {allowCustomRequest ? "Enabled" : "Disabled"}
            </button>
          </div>

          {options.length === 0 && (
            <p className="text-slate-400 text-sm text-center py-4">
              No options yet. Add your first customization option below.
            </p>
          )}

          <div className="flex flex-col gap-5">
            {options.map((opt, oi) => (
              <div
                key={oi}
                className="border border-gray-200 rounded-xl p-4 bg-[#f8fcf9]"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-slate-500 mb-1 block">
                      Option Label (e.g. "Color", "Size")
                    </label>
                    <input
                      value={opt.label}
                      onChange={(e) => updateOptionLabel(oi, e.target.value)}
                      placeholder="Option label"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOption(oi)}
                    className="text-red-400 hover:text-red-600 transition-colors mt-5"
                  >
                    <FaTrash size={14} />
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-slate-500">Choices</p>
                  {opt.choices.map((ch, ci) => (
                    <div key={ci} className="flex flex-wrap items-center gap-2">
                      <label className="shrink-0 cursor-pointer relative">
                        {ch.image ? (
                          <img
                            src={ch.image}
                            alt=""
                            className="w-12 h-12 rounded-lg object-cover border border-[#1a6b3c]"
                          />
                        ) : (
                          <span className="w-12 h-12 flex items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-slate-400 text-[10px]">
                            {uploadingKey === `${oi}_${ci}` ? "..." : "Img"}
                          </span>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingKey === `${oi}_${ci}`}
                          onChange={(e) =>
                            handleChoiceImageUpload(oi, ci, e.target.files[0])
                          }
                        />
                      </label>
                      <input
                        value={ch.name}
                        onChange={(e) =>
                          updateChoice(oi, ci, "name", e.target.value)
                        }
                        placeholder="Choice name"
                        className="flex-1 min-w-[120px] px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm"
                      />
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="text-slate-400 text-sm">+$</span>
                        <input
                          type="number"
                          min="0"
                          value={ch.extraCost}
                          onChange={(e) =>
                            updateChoice(oi, ci, "extraCost", e.target.value)
                          }
                          className="w-20 px-2 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm"
                        />
                      </div>
                      {opt.choices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeChoice(oi, ci)}
                          className="text-red-400 hover:text-red-600 transition-colors"
                        >
                          <FaTrash size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addChoice(oi)}
                    className="flex items-center gap-1 text-xs text-[#1a6b3c] font-semibold hover:underline mt-1 w-fit"
                  >
                    <FaPlus size={10} /> Add Choice
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addOption}
            className="flex items-center gap-2 mt-4 px-4 py-2 border-2 border-dashed border-[#1a6b3c] text-[#1a6b3c] text-sm font-semibold rounded-xl hover:bg-[#f0faf4] transition-colors w-full justify-center"
          >
            <FaPlus size={11} /> Add Customization Option
          </button>
        </>
      )}

      <button
        type="button"
        onClick={handleSave}
        className="flex items-center gap-2 mt-5 px-5 py-2.5 bg-[#1a6b3c] text-white text-sm font-semibold rounded-xl hover:bg-[#145a30] transition-colors"
      >
        <FaSave size={13} />
        Save Customization Settings
      </button>
    </div>
  );
};

export default CustomizationManager;
