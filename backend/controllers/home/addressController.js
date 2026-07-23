const addressModel = require("../../models/addressModel");
const { responseReturn } = require("../../utiles/response");

const MAX_ADDRESSES = 5;

class addressController {
  get_addresses = async (req, res) => {
    const { customerId } = req.params;
    try {
      if (customerId?.toString() !== req.id?.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      const addresses = await addressModel
        .find({ customerId })
        .sort({ isDefault: -1, createdAt: -1 });
      responseReturn(res, 200, { addresses });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  add_address = async (req, res) => {
    const { customerId, name, address, phone, post, province, city, area } =
      req.body;
    try {
      if (customerId?.toString() !== req.id?.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      const count = await addressModel.countDocuments({ customerId });
      if (count >= MAX_ADDRESSES) {
        return responseReturn(res, 400, {
          error: `You can save up to ${MAX_ADDRESSES} addresses. Please delete one first.`,
        });
      }
      const isFirstAddress = count === 0;
      const newAddress = await addressModel.create({
        customerId,
        name,
        address,
        phone,
        post,
        province,
        city,
        area,
        isDefault: isFirstAddress,
      });
      const addresses = await addressModel
        .find({ customerId })
        .sort({ isDefault: -1, createdAt: -1 });
      responseReturn(res, 201, {
        address: newAddress,
        addresses,
        message: "Address added successfully",
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  update_address = async (req, res) => {
    const { addressId } = req.params;
    const { name, address, phone, post, province, city, area } = req.body;
    try {
      const existing = await addressModel.findById(addressId);
      if (!existing) {
        return responseReturn(res, 404, { error: "Address not found" });
      }
      if (existing.customerId.toString() !== req.id.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      const updated = await addressModel.findByIdAndUpdate(
        addressId,
        { name, address, phone, post, province, city, area },
        { new: true },
      );
      if (!updated) return responseReturn(res, 404, { error: "Address not found" });
      responseReturn(res, 200, {
        address: updated,
        message: "Address updated successfully",
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  delete_address = async (req, res) => {
    const { addressId } = req.params;
    try {
      const found = await addressModel.findById(addressId);
      if (!found) return responseReturn(res, 404, { error: "Address not found" });
      if (found.customerId.toString() !== req.id.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      const wasDefault = found.isDefault;
      const customerId = found.customerId;
      await addressModel.findByIdAndDelete(addressId);

      if (wasDefault) {
        const next = await addressModel
          .findOne({ customerId })
          .sort({ createdAt: -1 });
        if (next) {
          await addressModel.findByIdAndUpdate(next._id, { isDefault: true });
        }
      }
      const addresses = await addressModel
        .find({ customerId })
        .sort({ isDefault: -1, createdAt: -1 });
      responseReturn(res, 200, {
        addressId,
        addresses,
        message: "Address deleted successfully",
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  set_default_address = async (req, res) => {
    const { addressId } = req.params;
    const { customerId } = req.body;
    try {
      if (customerId?.toString() !== req.id?.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      const target = await addressModel.findById(addressId);
      if (!target || target.customerId.toString() !== req.id.toString()) {
        return responseReturn(res, 403, { error: "Unauthorized" });
      }
      await addressModel.updateMany({ customerId }, { isDefault: false });
      await addressModel.findByIdAndUpdate(addressId, { isDefault: true });
      const addresses = await addressModel
        .find({ customerId })
        .sort({ isDefault: -1, createdAt: -1 });
      responseReturn(res, 200, {
        addresses,
        message: "Default address updated",
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };
}

module.exports = new addressController();
