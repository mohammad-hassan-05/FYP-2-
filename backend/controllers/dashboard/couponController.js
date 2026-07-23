const couponModel = require("../../models/couponModel");
const { responseReturn } = require("../../utiles/response");

class couponController {
  // ── Admin ────────────────────────────────────────────────────────────────
  create_coupon = async (req, res) => {
    let {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      expiryDate,
      usageLimit,
    } = req.body;
    code = code?.toUpperCase().trim();
    try {
      const exists = await couponModel.findOne({ code });
      if (exists) {
        return responseReturn(res, 400, {
          error: `Coupon code "${code}" already exists`,
        });
      }
      const coupon = await couponModel.create({
        code,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount) || 0,
        maxDiscount: Number(maxDiscount) || 0,
        expiryDate: new Date(expiryDate),
        usageLimit: Number(usageLimit) || 0,
      });
      responseReturn(res, 201, { coupon, message: "Coupon created successfully" });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  get_coupons = async (req, res) => {
    try {
      const coupons = await couponModel.find().sort({ createdAt: -1 });
      responseReturn(res, 200, { coupons });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  delete_coupon = async (req, res) => {
    const { couponId } = req.params;
    try {
      await couponModel.findByIdAndDelete(couponId);
      responseReturn(res, 200, { couponId, message: "Coupon deleted successfully" });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  toggle_coupon = async (req, res) => {
    const { couponId } = req.params;
    try {
      const coupon = await couponModel.findById(couponId);
      if (!coupon) return responseReturn(res, 404, { error: "Coupon not found" });
      coupon.isActive = !coupon.isActive;
      await coupon.save();
      responseReturn(res, 200, {
        coupon,
        message: `Coupon ${coupon.isActive ? "activated" : "deactivated"}`,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  // ── Customer ─────────────────────────────────────────────────────────────
  get_public_coupons = async (req, res) => {
    try {
      const now = new Date();
      const coupons = await couponModel
        .find({
          isActive: true,
          expiryDate: { $gte: now },
          $or: [
            { usageLimit: 0 },
            { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
          ],
        })
        .sort({ createdAt: -1 })
        .select(
          "code discountType discountValue minOrderAmount maxDiscount expiryDate usageLimit usedCount",
        );

      responseReturn(res, 200, { coupons });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  apply_coupon = async (req, res) => {
    const { code, orderAmount } = req.body;
    try {
      const coupon = await couponModel.findOne({
        code: code?.toUpperCase().trim(),
      });

      if (!coupon)
        return responseReturn(res, 404, { error: "Invalid coupon code" });

      if (!coupon.isActive)
        return responseReturn(res, 400, { error: "This coupon is no longer active" });

      if (new Date() > new Date(coupon.expiryDate))
        return responseReturn(res, 400, { error: "This coupon has expired" });

      if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)
        return responseReturn(res, 400, { error: "This coupon has reached its usage limit" });

      if (coupon.minOrderAmount > 0 && orderAmount < coupon.minOrderAmount)
        return responseReturn(res, 400, {
          error: `Minimum order amount of $${coupon.minOrderAmount} required for this coupon`,
        });

      let discountAmount = 0;
      if (coupon.discountType === "percentage") {
        discountAmount = Math.floor((orderAmount * coupon.discountValue) / 100);
        if (coupon.maxDiscount > 0 && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
      } else {
        discountAmount = coupon.discountValue;
        if (discountAmount > orderAmount) discountAmount = orderAmount;
      }

      responseReturn(res, 200, {
        discountAmount,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        code: coupon.code,
        message: `Coupon applied! You save $${discountAmount}`,
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "internal server error" });
    }
  };

  // Called when order is placed to increment usage count
  increment_coupon_usage = async (code) => {
    try {
      await couponModel.findOneAndUpdate(
        { code: code?.toUpperCase() },
        { $inc: { usedCount: 1 } },
      );
    } catch (error) {
      console.log("Coupon usage increment error:", error.message);
    }
  };
}

module.exports = new couponController();
