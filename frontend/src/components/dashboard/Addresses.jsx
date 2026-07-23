import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  get_addresses,
  add_address,
  update_address,
  delete_address,
  set_default_address,
  messageClear,
} from "../../store/reducers/addressReducer";
import {
  FaMapMarkerAlt,
  FaPlus,
  FaEdit,
  FaTrash,
  FaStar,
  FaRegStar,
} from "react-icons/fa";
import toast, { Toaster } from "react-hot-toast";

const EMPTY_FORM = {
  name: "",
  address: "",
  phone: "",
  post: "",
  province: "",
  city: "",
  area: "",
};

const FIELDS = [
  { label: "Full Name", name: "name" },
  { label: "Phone", name: "phone" },
  { label: "Street Address", name: "address" },
  { label: "Area / Locality", name: "area" },
  { label: "City", name: "city" },
  { label: "Province", name: "province" },
  { label: "Postal Code", name: "post" },
];

const Addresses = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const { addresses, successMessage, errorMessage, loader } = useSelector(
    (state) => state.address,
  );

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    if (userInfo?.id) dispatch(get_addresses(userInfo.id));
  }, [userInfo]);

  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage);
      dispatch(messageClear());
      setShowForm(false);
      setEditId(null);
      setFormState(EMPTY_FORM);
    }
    if (errorMessage) {
      toast.error(errorMessage);
      dispatch(messageClear());
    }
  }, [successMessage, errorMessage]);

  const openAdd = () => {
    setEditId(null);
    setFormState(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (addr) => {
    setEditId(addr._id);
    setFormState({
      name: addr.name,
      address: addr.address,
      phone: addr.phone,
      post: addr.post,
      province: addr.province,
      city: addr.city,
      area: addr.area,
    });
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    setFormState(EMPTY_FORM);
  };

  const inputHandle = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userInfo?.id) {
      toast.error("Please login to save an address");
      return;
    }
    const allFilled = FIELDS.every(({ name }) => formState[name].trim());
    if (!allFilled) {
      toast.error("Please fill in all fields");
      return;
    }
    if (editId) {
      dispatch(update_address({ addressId: editId, ...formState }));
    } else {
      dispatch(add_address({ customerId: userInfo.id, ...formState }));
    }
  };

  const handleDelete = (addressId) => {
    dispatch(delete_address(addressId));
    setDeleteConfirm(null);
  };

  const handleSetDefault = (addressId) => {
    dispatch(set_default_address({ addressId, customerId: userInfo.id }));
  };

  return (
    <div>
      <Toaster position="top-right" />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <h2 className="text-slate-700 font-bold text-xl">My Addresses</h2>
        {addresses.length < 5 && !showForm && (
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 bg-[#1a6b3c] text-white text-sm font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
          >
            <FaPlus size={11} />
            Add Address
          </button>
        )}
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-5">
          <h3 className="text-slate-700 font-semibold mb-4">
            {editId ? "Edit Address" : `New Address (${addresses.length}/5)`}
          </h3>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-4 text-slate-600">
              {FIELDS.map(({ label, name }) => (
                <div key={name} className="flex flex-col gap-1">
                  <label className="text-sm font-medium">{label}</label>
                  <input
                    name={name}
                    value={formState[name]}
                    onChange={inputHandle}
                    className="w-full px-3 py-2 border border-slate-200 outline-none focus:border-[#1a6b3c] rounded-lg text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button
                type="submit"
                disabled={loader}
                className="px-5 py-2 bg-[#1a6b3c] text-white text-sm font-semibold rounded-lg hover:bg-[#145a30] transition-colors disabled:opacity-60"
              >
                {loader ? "Saving…" : editId ? "Update Address" : "Save Address"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="px-5 py-2 border border-gray-200 text-slate-600 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Empty state */}
      {addresses.length === 0 && !showForm && (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <FaMapMarkerAlt className="text-gray-200 text-5xl mx-auto mb-4" />
          <p className="text-slate-400 mb-4">You have no saved addresses</p>
          <button
            onClick={openAdd}
            className="px-5 py-2 bg-[#1a6b3c] text-white text-sm font-semibold rounded-lg hover:bg-[#145a30] transition-colors"
          >
            Add Your First Address
          </button>
        </div>
      )}

      {/* Address Cards */}
      <div className="grid grid-cols-2 md-lg:grid-cols-1 gap-4">
        {addresses.map((addr) => (
          <div
            key={addr._id}
            className={`bg-white rounded-xl shadow-sm p-5 border-2 transition-colors ${
              addr.isDefault ? "border-[#1a6b3c]" : "border-transparent"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {addr.isDefault && (
                  <span className="text-[10px] font-bold bg-[#1a6b3c] text-white px-2 py-0.5 rounded-full">
                    Default
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {!addr.isDefault && (
                  <button
                    onClick={() => handleSetDefault(addr._id)}
                    title="Set as default"
                    className="text-gray-400 hover:text-[#1a6b3c] transition-colors"
                  >
                    <FaRegStar size={15} />
                  </button>
                )}
                {addr.isDefault && (
                  <FaStar size={15} className="text-[#1a6b3c]" />
                )}
                <button
                  onClick={() => openEdit(addr)}
                  className="text-blue-400 hover:text-blue-600 transition-colors"
                >
                  <FaEdit size={14} />
                </button>
                <button
                  onClick={() => setDeleteConfirm(addr._id)}
                  className="text-red-400 hover:text-red-600 transition-colors"
                >
                  <FaTrash size={13} />
                </button>
              </div>
            </div>

            <p className="font-semibold text-slate-700">{addr.name}</p>
            <p className="text-sm text-slate-500 mt-0.5">{addr.phone}</p>
            <p className="text-sm text-slate-500">{addr.address}</p>
            <p className="text-sm text-slate-500">
              {addr.area}, {addr.city}
            </p>
            <p className="text-sm text-slate-500">
              {addr.province} — {addr.post}
            </p>
          </div>
        ))}
      </div>

      {addresses.length >= 5 && !showForm && (
        <p className="mt-4 text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2">
          You have reached the maximum of 5 saved addresses. Delete one to add a new address.
        </p>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-[320px] text-center">
            <FaTrash className="text-red-400 text-3xl mx-auto mb-3" />
            <h3 className="text-slate-700 font-bold text-lg mb-1">
              Delete Address?
            </h3>
            <p className="text-slate-500 text-sm mb-5">
              This address will be permanently removed.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-5 py-2 bg-red-500 text-white text-sm font-semibold rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-5 py-2 border border-gray-200 text-slate-600 text-sm font-semibold rounded-lg hover:bg-gray-50 transition-colors"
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

export default Addresses;
