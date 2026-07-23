const crypto = require("crypto");
const bcrypt = require("bcrypt");
const customerModel = require("../models/customerModel");
const sellerModel = require("../models/sellerModel");
const Admin = require("../models/admin");
const { responseReturn } = require("../utiles/response");
const { sendResetEmail } = require("../utiles/emailService");

const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

class ForgotPasswordController {
  customer_forgot_password = async (req, res) => {
    const { email } = req.body;
    try {
      const customer = await customerModel
        .findOne({ email })
        .select("+resetPasswordToken +resetPasswordExpire");
      if (!customer) {
        return responseReturn(res, 404, {
          error: "No account found with this email.",
        });
      }
      const token = crypto.randomBytes(32).toString("hex");
      customer.resetPasswordToken = token;
      customer.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000);
      await customer.save();

      const resetUrl = `http://localhost:3000/reset-password/${token}`;
      await sendResetEmail(customer.email, customer.name, resetUrl);

      responseReturn(res, 200, {
        message: "Password reset link sent to your email.",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  customer_reset_password = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    try {
      if (!strongPasswordRegex.test(password)) {
        return responseReturn(res, 400, {
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }
      const customer = await customerModel
        .findOne({
          resetPasswordToken: token,
          resetPasswordExpire: { $gt: Date.now() },
        })
        .select("+resetPasswordToken +resetPasswordExpire +password");
      if (!customer) {
        return responseReturn(res, 400, {
          error: "Reset link is invalid or has expired.",
        });
      }
      customer.password = await bcrypt.hash(password, 10);
      customer.resetPasswordToken = undefined;
      customer.resetPasswordExpire = undefined;
      await customer.save();
      responseReturn(res, 200, {
        message: "Password reset successfully. You can now log in.",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  seller_forgot_password = async (req, res) => {
    const { email } = req.body;
    try {
      const seller = await sellerModel
        .findOne({ email })
        .select("+resetPasswordToken +resetPasswordExpire");
      if (!seller) {
        return responseReturn(res, 404, {
          error: "No account found with this email.",
        });
      }
      const token = crypto.randomBytes(32).toString("hex");
      seller.resetPasswordToken = token;
      seller.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000);
      await seller.save();

      const resetUrl = `http://localhost:5173/reset-password/${token}`;
      await sendResetEmail(seller.email, seller.name, resetUrl);

      responseReturn(res, 200, {
        message: "Password reset link sent to your email.",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  seller_reset_password = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    try {
      if (!strongPasswordRegex.test(password)) {
        return responseReturn(res, 400, {
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }
      const seller = await sellerModel
        .findOne({
          resetPasswordToken: token,
          resetPasswordExpire: { $gt: Date.now() },
        })
        .select("+resetPasswordToken +resetPasswordExpire +password");
      if (!seller) {
        return responseReturn(res, 400, {
          error: "Reset link is invalid or has expired.",
        });
      }
      seller.password = await bcrypt.hash(password, 10);
      seller.resetPasswordToken = undefined;
      seller.resetPasswordExpire = undefined;
      await seller.save();
      responseReturn(res, 200, {
        message: "Password reset successfully. You can now log in.",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  admin_forgot_password = async (req, res) => {
    const { email } = req.body;
    try {
      const admin = await Admin.findOne({ email });
      if (!admin) {
        return responseReturn(res, 404, {
          error: "No account found with this email.",
        });
      }
      const token = crypto.randomBytes(32).toString("hex");
      admin.resetPasswordToken = token;
      admin.resetPasswordExpire = new Date(Date.now() + 60 * 60 * 1000);
      await admin.save();

      const resetUrl = `http://localhost:5173/admin/reset-password/${token}`;
      await sendResetEmail(admin.email, admin.name, resetUrl);

      responseReturn(res, 200, {
        message: "Password reset link sent to your email.",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  admin_reset_password = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    try {
      if (!strongPasswordRegex.test(password)) {
        return responseReturn(res, 400, {
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }
      const admin = await Admin.findOne({
        resetPasswordToken: token,
        resetPasswordExpire: { $gt: Date.now() },
      });
      if (!admin) {
        return responseReturn(res, 400, {
          error: "Reset link is invalid or has expired.",
        });
      }
      admin.password = await bcrypt.hash(password, 10);
      admin.resetPasswordToken = undefined;
      admin.resetPasswordExpire = undefined;
      await admin.save();
      responseReturn(res, 200, {
        message: "Password reset successfully. You can now log in.",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
}

module.exports = new ForgotPasswordController();
