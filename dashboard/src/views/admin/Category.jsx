import React, { useState, useEffect } from "react";
import Pagination from "../Pagination";
import { FaEdit, FaTrash } from "react-icons/fa";
import { FaImage } from "react-icons/fa";
import { IoMdCloseCircle } from "react-icons/io";
import { PropagateLoader } from "react-spinners";
import { overrideStyle } from "../../utils/utils";
import toast from "react-hot-toast";
import Search from "../components/Search";
import {
  categoryAdd,
  messageClear,
  get_category,
  update_category,
  delete_category,
} from "../../store/Reducers/categoryReducer";
import { useDispatch, useSelector } from "react-redux";

const Category = () => {
  const dispatch = useDispatch();
  const { loader, successMessage, errorMessage, categorys, totalCategory } =
    useSelector((state) => state.category);

  const [currentPage, setCurrentPage] = useState(1);
  const [searchValue, setSearchValue] = useState("");
  const [parPage, setParPage] = useState(5);
  const [show, setShow] = useState(false);

  const [imageShow, setImageShow] = useState("");
  const [state, setState] = useState({ name: "", image: "" });

  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);

  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const imageHandle = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      setImageShow(URL.createObjectURL(files[0]));
      setState({ ...state, image: files[0] });
    }
  };

  const openAddPanel = () => {
    setEditMode(false);
    setEditId(null);
    setState({ name: "", image: "" });
    setImageShow("");
    setShow(true);
  };

  const openEditPanel = (category) => {
    setEditMode(true);
    setEditId(category._id);
    setState({ name: category.name, image: "" });
    setImageShow(category.image);
    setShow(true);
  };

  const submitForm = (e) => {
    e.preventDefault();
    if (editMode) {
      dispatch(update_category({ categoryId: editId, name: state.name, image: state.image || null }));
    } else {
      dispatch(categoryAdd(state));
    }
  };

  const confirmDelete = (category) => {
    setDeleteTarget(category);
    setDeleteModal(true);
  };

  const handleDelete = () => {
    dispatch(delete_category(deleteTarget._id));
    setDeleteModal(false);
    setDeleteTarget(null);
  };

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      if (!editMode) {
        setState({ name: "", image: "" });
        setImageShow("");
      }
      setShow(false);
      setEditMode(false);
      setEditId(null);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  useEffect(() => {
    dispatch(get_category({ parPage: parseInt(parPage), page: parseInt(currentPage), searchValue }));
  }, [searchValue, currentPage, parPage]);

  return (
    <div className="px-2 lg:px-7 pt-5">
      {/* MOBILE HEADER */}
      <div className="flex lg:hidden justify-between items-center mb-5 p-4 bg-[#1a6b3c] rounded-md">
        <h1 className="text-white font-semibold text-lg">Category</h1>
        <button
          onClick={openAddPanel}
          className="bg-white text-[#1a6b3c] shadow-lg px-4 py-2 font-semibold rounded-sm text-sm"
        >
          Add
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div className="flex flex-wrap lg:flex-nowrap w-full gap-5">
        {/* LEFT — CATEGORY LIST */}
        <div className="w-full lg:w-7/12 flex-shrink-0">
          <div className="w-full p-4 bg-[#1a6b3c] rounded-md">
            <div className="flex justify-between items-center mb-3">
              <Search setParPage={setParPage} setSearchValue={setSearchValue} searchValue={searchValue} />
              <button
                onClick={openAddPanel}
                className="hidden lg:block ml-3 bg-white text-[#1a6b3c] font-semibold px-4 py-2 rounded-sm text-sm whitespace-nowrap"
              >
                + Add Category
              </button>
            </div>

            <div className="relative overflow-x-auto mt-2">
              <table className="w-full text-sm text-left text-white">
                <thead className="uppercase border-b border-[#2d9e5f]">
                  <tr>
                    <th className="py-3 px-4">No</th>
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {categorys.map((d, i) => (
                    <tr key={d._id} className="border-b border-[#2d9e5f]/30">
                      <td className="py-2 px-4">{i + 1}</td>
                      <td className="py-2 px-4">
                        <img className="w-[45px] h-[45px] rounded object-cover" src={d.image} alt={d.name} />
                      </td>
                      <td className="py-2 px-4">{d.name}</td>
                      <td className="py-2 px-4">
                        <div className="flex justify-start items-center gap-3">
                          <button
                            onClick={() => openEditPanel(d)}
                            className="p-[6px] bg-yellow-500 hover:bg-yellow-400 rounded text-white transition-colors"
                            title="Edit"
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => confirmDelete(d)}
                            className="p-[6px] bg-red-500 hover:bg-red-400 rounded text-white transition-colors"
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end mt-4">
              <Pagination
                pageNumber={currentPage}
                setPageNumber={setCurrentPage}
                totalItem={totalCategory}
                parPage={parPage}
                showItem={3}
              />
            </div>
          </div>
        </div>

        {/* RIGHT — ADD / EDIT PANEL */}
        <div
          className={`
            w-full lg:w-5/12 flex-shrink-0
            fixed lg:relative top-0
            ${show ? "translate-x-0" : "translate-x-full"}
            lg:translate-x-0
            transition-transform duration-500 z-[9999]
          `}
        >
          <div className="bg-[#1a6b3c] h-screen lg:h-auto px-4 py-3 rounded-md text-white">
            <div className="flex justify-between items-center mb-4">
              <h1 className="font-semibold text-xl w-full text-center">
                {editMode ? "Edit Category" : "Add Category"}
              </h1>
              <div onClick={() => setShow(false)} className="block lg:hidden cursor-pointer text-xl">
                <IoMdCloseCircle />
              </div>
            </div>

            <form onSubmit={submitForm}>
              <div className="flex flex-col gap-1 mb-3">
                <label>Category Name</label>
                <input
                  value={state.name}
                  onChange={(e) => setState({ ...state, name: e.target.value })}
                  className="px-4 py-2 bg-white border rounded-md text-black"
                  type="text"
                  placeholder="Category Name"
                  required
                />
              </div>

              <label
                htmlFor="image"
                className="flex flex-col items-center justify-center h-[238px] cursor-pointer border border-dashed hover:border-white border-[#d0d2d6] mb-3 rounded overflow-hidden"
              >
                {imageShow ? (
                  <img src={imageShow} className="w-full h-full object-cover" alt="preview" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-white">
                    <FaImage size={32} />
                    <span className="text-sm">{editMode ? "Click to change image" : "Select Image"}</span>
                  </div>
                )}
              </label>
              <input onChange={imageHandle} type="file" id="image" className="hidden" accept="image/*" />

              {editMode && (
                <p className="text-xs text-green-200 mb-3">
                  Leave image area unchanged to keep the current image.
                </p>
              )}

              <div className="mt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={loader}
                  className="bg-white text-[#1a6b3c] font-semibold w-full hover:bg-green-50 rounded-md px-7 py-2 mb-3 disabled:opacity-60"
                >
                  {loader ? (
                    <PropagateLoader color="#1a6b3c" cssOverride={overrideStyle} />
                  ) : editMode ? (
                    "Update Category"
                  ) : (
                    "Add Category"
                  )}
                </button>
                {editMode && (
                  <button
                    type="button"
                    onClick={() => { setShow(false); setEditMode(false); }}
                    className="bg-transparent border border-white text-white w-full rounded-md px-7 py-2 mb-3 hover:bg-white/10"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {deleteModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <FaTrash className="text-red-500" />
              </div>
              <h2 className="text-lg font-bold text-slate-700">Delete Category</h2>
            </div>
            <p className="text-slate-600 mb-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-800">"{deleteTarget?.name}"</span>?
            </p>
            <p className="text-sm text-slate-500 mb-6">
              This will also remove the category image from storage. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 rounded-md transition-colors"
              >
                Yes, Delete
              </button>
              <button
                onClick={() => { setDeleteModal(false); setDeleteTarget(null); }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 rounded-md transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Category;
