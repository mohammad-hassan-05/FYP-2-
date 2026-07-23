import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IoMdImages, IoMdCloseCircle } from "react-icons/io";
import { FaPlus, FaTrash, FaToggleOn, FaToggleOff } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { get_category } from "../../store/Reducers/categoryReducer";
import { add_product, messageClear } from "../../store/Reducers/productReducer";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../utils/utils";
import toast from "react-hot-toast";

const AddProduct = () => {
  const dispatch = useDispatch();
  const { categorys } = useSelector((state) => state.category);
  const { loader, successMessage, errorMessage } = useSelector(
    (state) => state.product,
  );
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(get_category({ searchValue: "", parPage: "", page: "" }));
  }, []);

  const [state, setState] = useState({
    name: "",
    description: "",
    discount: "",
    price: "",
    brand: "",
    stock: "",
  });

  const inputHandle = (e) => {
    setState({ ...state, [e.target.name]: e.target.value });
  };

  const [cateShow, setCateShow] = useState(false);
  const [category, setCategory] = useState("");
  const [allCategory, setAllCategory] = useState([]);
  const [searchValue, setSearchValue] = useState("");

  const categorySearch = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    if (value) {
      setAllCategory(
        categorys.filter(
          (c) => c.name.toLowerCase().indexOf(value.toLowerCase()) > -1,
        ),
      );
    } else {
      setAllCategory(categorys);
    }
  };

  const [images, setImages] = useState([]);
  const [imageShow, setImageShow] = useState([]);

  const imageHandle = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      setImages([...images, ...files]);
      const imageUrl = Array.from(files).map((f) => ({
        url: URL.createObjectURL(f),
      }));
      setImageShow([...imageShow, ...imageUrl]);
    }
  };

  const changeImage = (img, index) => {
    if (img) {
      const tempUrl = [...imageShow];
      const tempImages = [...images];
      tempImages[index] = img;
      tempUrl[index] = { url: URL.createObjectURL(img) };
      setImageShow(tempUrl);
      setImages(tempImages);
    }
  };

  const removeImage = (i) => {
    setImages(images.filter((_, idx) => idx !== i));
    setImageShow(imageShow.filter((_, idx) => idx !== i));
  };

  // ── Customization state ──────────────────────────────────────────────
  const [customizationEnabled, setCustomizationEnabled] = useState(false);
  const [allowCustomRequest, setAllowCustomRequest] = useState(true);
  const [customOptions, setCustomOptions] = useState([]);
  const [choiceImageFiles, setChoiceImageFiles] = useState({});

  const addOption = () => {
    setCustomOptions([
      ...customOptions,
      { label: "", choices: [{ name: "", extraCost: 0, image: "" }] },
    ]);
  };

  const removeOption = (oi) => {
    setCustomOptions(customOptions.filter((_, i) => i !== oi));
  };

  const updateOptionLabel = (oi, val) => {
    const next = [...customOptions];
    next[oi] = { ...next[oi], label: val };
    setCustomOptions(next);
  };

  const addChoice = (oi) => {
    const next = [...customOptions];
    next[oi] = {
      ...next[oi],
      choices: [...next[oi].choices, { name: "", extraCost: 0, image: "" }],
    };
    setCustomOptions(next);
  };

  const removeChoice = (oi, ci) => {
    const next = [...customOptions];
    next[oi] = {
      ...next[oi],
      choices: next[oi].choices.filter((_, i) => i !== ci),
    };
    setCustomOptions(next);
  };

  const updateChoice = (oi, ci, field, val) => {
    const next = [...customOptions];
    const choices = [...next[oi].choices];
    choices[ci] = {
      ...choices[ci],
      [field]: field === "extraCost" ? Number(val) : val,
    };
    next[oi] = { ...next[oi], choices };
    setCustomOptions(next);
  };

  const handleChoiceImage = (oi, ci, file) => {
    if (!file) return;
    setChoiceImageFiles((prev) => ({
      ...prev,
      [`${oi}_${ci}`]: file,
    }));
    updateChoice(oi, ci, "imagePreview", URL.createObjectURL(file));
  };
  // ────────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setState({ name: "", description: "", discount: "", price: "", brand: "", stock: "" });
      setImageShow([]);
      setImages([]);
      setCategory("");
      setCustomizationEnabled(false);
      setAllowCustomRequest(true);
      setCustomOptions([]);
      setChoiceImageFiles({});
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  useEffect(() => {
    setAllCategory(categorys);
  }, [categorys]);

  const add = (e) => {
    e.preventDefault();

    if (customizationEnabled) {
      for (const opt of customOptions) {
        if (!opt.label.trim()) {
          toast.error("All customization option labels are required");
          return;
        }
        for (const ch of opt.choices) {
          if (!ch.name.trim()) {
            toast.error("All choice names are required");
            return;
          }
        }
      }
    }

    const formData = new FormData();
    formData.append("name", state.name);
    formData.append("description", state.description);
    formData.append("price", state.price);
    formData.append("stock", state.stock);
    formData.append("discount", state.discount);
    formData.append("brand", state.brand);
    formData.append("shopName", userInfo?.shopInfo?.shopName || userInfo?.name + "'s Shop");
    formData.append("category", category);
    formData.append("customizationEnabled", customizationEnabled);
    formData.append("allowCustomRequest", allowCustomRequest);
    const cleanOptions = customOptions.map((opt) => ({
      label: opt.label,
      choices: opt.choices.map(({ name, extraCost }) => ({
        name,
        extraCost: Number(extraCost) || 0,
        image: "",
      })),
    }));
    formData.append("customizationOptions", JSON.stringify(cleanOptions));

    Object.entries(choiceImageFiles).forEach(([key, file]) => {
      const [oi, ci] = key.split("_");
      formData.append(`choiceImage_${oi}_${ci}`, file);
    });

    for (let i = 0; i < images.length; i++) {
      formData.append("images", images[i]);
    }
    dispatch(add_product(formData));
  };

  return (
    <div className="px-2 lg:px-7 pt-5 pb-8">
      <div className="w-full p-4 bg-[#1a6b3c] rounded-md">
        <div className="flex justify-between items-center pb-4">
          <h1 className="text-white text-xl font-semibold">Add Product</h1>
          <Link
            to="/seller/dashboard/products"
            className="bg-[#145a30] hover:shadow-green-700/30 hover:shadow-lg text-white rounded-sm px-7 py-2 my-2"
          >
            All Product
          </Link>
        </div>

        <form onSubmit={add}>
          {/* Product Name + Brand */}
          <div className="flex flex-col mb-3 md:flex-row gap-4 w-full text-white">
            <div className="flex flex-col w-full gap-1">
              <label>Product Name</label>
              <input
                className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md placeholder-green-300 outline-none focus:border-white"
                onChange={inputHandle}
                value={state.name}
                type="text"
                name="name"
                placeholder="Product Name"
              />
            </div>
            <div className="flex flex-col w-full gap-1">
              <label>Product Brand</label>
              <input
                className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md placeholder-green-300 outline-none focus:border-white"
                onChange={inputHandle}
                value={state.brand}
                type="text"
                name="brand"
                placeholder="Brand Name"
              />
            </div>
          </div>

          {/* Category + Stock */}
          <div className="flex flex-col mb-3 md:flex-row gap-4 w-full text-white">
            <div className="flex flex-col w-full gap-1 relative">
              <label>Category</label>
              <input
                readOnly
                onClick={() => setCateShow(!cateShow)}
                className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md cursor-pointer outline-none placeholder-green-300"
                value={category}
                placeholder="--select category--"
              />

              {cateShow && (
                <div className="absolute top-[100%] mt-1 left-0 w-full bg-white border border-gray-200 rounded-md shadow-xl z-50">
                  <div className="p-2 border-b border-gray-100">
                    <input
                      value={searchValue}
                      onChange={categorySearch}
                      className="px-3 py-2 w-full border border-gray-300 rounded-md outline-none focus:border-[#1a6b3c] text-slate-700 text-sm"
                      placeholder="Search category..."
                    />
                  </div>
                  <div className="flex flex-col max-h-[200px] overflow-y-auto">
                    {allCategory.length === 0 ? (
                      <span className="px-4 py-3 text-sm text-gray-400">
                        No categories found
                      </span>
                    ) : (
                      allCategory.map((c, i) => (
                        <span
                          key={i}
                          className={`px-4 py-2 cursor-pointer text-sm text-slate-700 hover:bg-[#e8f5ee] transition-colors ${
                            category === c.name
                              ? "bg-[#1a6b3c] text-white hover:bg-[#1a6b3c]"
                              : ""
                          }`}
                          onClick={() => {
                            setCateShow(false);
                            setCategory(c.name);
                            setSearchValue("");
                            setAllCategory(categorys);
                          }}
                        >
                          {c.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col w-full gap-1">
              <label>Product Stock</label>
              <input
                className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md placeholder-green-300 outline-none focus:border-white"
                onChange={inputHandle}
                value={state.stock}
                type="text"
                name="stock"
                placeholder="Stock"
              />
            </div>
          </div>

          {/* Price + Discount */}
          <div className="flex flex-col mb-3 md:flex-row gap-4 w-full text-white">
            <div className="flex flex-col w-full gap-1">
              <label>Price</label>
              <input
                className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md placeholder-green-300 outline-none focus:border-white"
                onChange={inputHandle}
                value={state.price}
                type="number"
                name="price"
                placeholder="Price"
              />
            </div>
            <div className="flex flex-col w-full gap-1">
              <label>Discount</label>
              <input
                className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md placeholder-green-300 outline-none focus:border-white"
                onChange={inputHandle}
                value={state.discount}
                type="number"
                name="discount"
                placeholder="Discount by %"
              />
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col w-full gap-1 mb-5 text-white">
            <label>Description</label>
            <textarea
              className="px-4 py-2 bg-[#145a30] border border-[#2d9e5f]/40 rounded-md placeholder-green-300 outline-none focus:border-white min-h-[100px]"
              onChange={inputHandle}
              value={state.description}
              name="description"
              placeholder="Description"
            />
          </div>

          {/* Images */}
          <div className="grid lg:grid-cols-4 md:grid-cols-3 sm:grid-cols-2 gap-4 mb-4">
            {imageShow.map((img, i) => (
              <div key={i} className="h-[180px] relative">
                <label htmlFor={`img-${i}`}>
                  <img
                    className="w-full h-full rounded-sm object-cover cursor-pointer"
                    src={img.url}
                    alt=""
                  />
                </label>
                <input
                  onChange={(e) => changeImage(e.target.files[0], i)}
                  type="file"
                  id={`img-${i}`}
                  className="hidden"
                />
                <span
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 cursor-pointer text-white bg-black/40 rounded-full"
                >
                  <IoMdCloseCircle size={20} />
                </span>
              </div>
            ))}
            <label className="flex justify-center items-center flex-col h-[180px] cursor-pointer border-2 border-dashed border-[#2d9e5f]/60 rounded-md text-green-200 hover:border-white hover:text-white transition-colors">
              <span className="text-3xl mb-1">
                <IoMdImages />
              </span>
              <span className="text-sm">Select Image</span>
              <input
                className="hidden"
                onChange={imageHandle}
                multiple
                type="file"
              />
            </label>
          </div>

          {/* ── Customization Section ── */}
          <div className="bg-white rounded-xl p-5 mb-5">
            <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-slate-700 font-bold text-base">
                  Product Customization
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  Allow buyers to personalize this product
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCustomizationEnabled(!customizationEnabled)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  customizationEnabled
                    ? "bg-[#1a6b3c] text-white hover:bg-[#145a30]"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {customizationEnabled ? (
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

            {customizationEnabled && (
              <>
                <div className="flex items-center justify-between mb-4 p-3 bg-[#f0faf4] rounded-lg">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      Allow buyer custom request
                    </p>
                    <p className="text-xs text-slate-400">
                      Buyer can describe special instructions in text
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

                {customOptions.length === 0 && (
                  <p className="text-slate-400 text-sm text-center py-3">
                    No options yet. Add your first customization option below.
                  </p>
                )}

                <div className="flex flex-col gap-4">
                  {customOptions.map((opt, oi) => (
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
                            onChange={(e) =>
                              updateOptionLabel(oi, e.target.value)
                            }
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
                        <p className="text-xs font-semibold text-slate-500">
                          Choices
                        </p>
                        {opt.choices.map((ch, ci) => (
                          <div key={ci} className="flex flex-wrap items-center gap-2">
                            <label className="shrink-0 cursor-pointer">
                              {(ch.imagePreview || ch.image) ? (
                                <img
                                  src={ch.imagePreview || ch.image}
                                  alt=""
                                  className="w-12 h-12 rounded-lg object-cover border border-[#1a6b3c]"
                                />
                              ) : (
                                <span className="w-12 h-12 flex items-center justify-center rounded-lg border-2 border-dashed border-slate-300 text-slate-400 text-[10px] text-center px-1">
                                  Image
                                </span>
                              )}
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleChoiceImage(oi, ci, e.target.files[0])
                                }
                              />
                            </label>
                            <input
                              value={ch.name}
                              onChange={(e) =>
                                updateChoice(oi, ci, "name", e.target.value)
                              }
                              placeholder="Choice name (e.g. Red)"
                              className="flex-1 min-w-[120px] px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-[#1a6b3c] text-sm"
                            />
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-slate-400 text-sm">+Rs</span>
                              <input
                                type="number"
                                min="0"
                                value={ch.extraCost}
                                onChange={(e) =>
                                  updateChoice(
                                    oi,
                                    ci,
                                    "extraCost",
                                    e.target.value,
                                  )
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
          </div>

          <div className="flex">
            <button
              disabled={loader}
              className="bg-[#145a30] w-full sm:w-[220px] hover:shadow-green-700/30 hover:shadow-lg text-white rounded-md px-7 py-2 mb-3"
            >
              {loader ? (
                <PropagateLoader color="#fff" cssOverride={overrideStyle} />
              ) : (
                "Add Product"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
