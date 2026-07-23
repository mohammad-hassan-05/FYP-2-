const Admin = require("../models/admin");
const sellerModel = require("../models/sellerModel");
const sellerCustomerModel = require("../models/chat/sellerCustomerModel");
const bcrypt = require("bcrypt");
const { responseReturn } = require("../utiles/response");
const { createToken } = require("../utiles/tokenCreate");
const cloudinary = require("cloudinary").v2;
const formidable = require("formidable");

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

class AuthControllers {
  async admin_login(req, res) {
    const { email, password } = req.body;

    console.log("🔐 Admin login attempt:", {
      email,
      time: new Date().toISOString(),
    });

    try {
      const admin = await Admin.findOne({ email }).select("+password");

      if (!admin) {
        console.log("❌ Login failed: Email not found →", email);
        return responseReturn(res, 404, { error: "Email not found" });
      }

      const match = await bcrypt.compare(password, admin.password);

      if (!match) {
        console.log("❌ Login failed: Wrong password →", email);
        return responseReturn(res, 401, { error: "Password wrong" });
      }

      const token = await createToken({
        id: admin._id,
        role: admin.role,
      });

      res.cookie("accessToken", token, {
        httpOnly: true,
        sameSite: "strict",
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });

      console.log("✅ Login success:", {
        id: admin._id.toString(),
        email: admin.email,
        role: admin.role,
      });

      return responseReturn(res, 200, {
        message: "Login Success",
        token,
      });
    } catch (error) {
      console.error("🔥 Login error:", error.message);
      return responseReturn(res, 500, { error: error.message });
    }
  }
  // End Method
  seller_login = async (req, res) => {
    const { email, password } = req.body;
    try {
      const seller = await sellerModel.findOne({ email }).select("+password");
      // console.log(admin)
      if (seller) {
        const match = await bcrypt.compare(password, seller.password);
        // console.log(match)
        if (match) {
          const token = await createToken({
            id: seller.id,
            role: seller.role,
          });
          res.cookie("accessToken", token, {
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          });
          responseReturn(res, 200, { token, message: "Login Success" });
        } else {
          responseReturn(res, 404, { error: "Password Wrong" });
        }
      } else {
        responseReturn(res, 404, { error: "Email not Found" });
      }
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
  seller_register = async (req, res) => {
    const { email, name, password, shopName } = req.body;
    try {
      if (!strongPasswordRegex.test(password)) {
        return responseReturn(res, 400, {
          error: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }
      const getUser = await sellerModel.findOne({ email });
      if (getUser) {
        responseReturn(res, 404, { error: "Email Already exist" });
      } else {
        const seller = await sellerModel.create({
          name,
          email,
          password: await bcrypt.hash(password, 10),
          method: "menualy",
          shopInfo: {
            shopName: shopName || name + "'s Shop",
          },
        });
        await sellerCustomerModel.create({
          myId: seller.id,
        });
        const token = await createToken({ id: seller.id, role: seller.role });
        res.cookie("accessToken", token, {
          expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        responseReturn(res, 201, {
          message: "Register Success",
          token: token,
        });
      }
    } catch (error) {
      responseReturn(res, 500, { error: "Internal Server Error" });
    }
  };

  getUser = async (req, res) => {
    const { id, role } = req;

    try {
      if (role === "admin") {
        const user = await Admin.findById(id);
        responseReturn(res, 200, { userInfo: user });
      } else {
        const seller = await sellerModel.findById(id);
        responseReturn(res, 200, { userInfo: seller });
      }
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: "Internal Server Error" });
    }
  };
  profile_image_upload = async (req, res) => {
    const { id } = req;
    const form = formidable({ multiples: true });

    form.parse(req, async (err, _, files) => {
      cloudinary.config({
        cloud_name: process.env.cloud_name,
        api_key: process.env.api_key,
        api_secret: process.env.api_secret,
        secure: true,
      });

      const { image } = files;

      try {
        const result = await cloudinary.uploader.upload(image.filepath, {
          folder: "profile",
        });

        if (result) {
          await sellerModel.findByIdAndUpdate(id, {
            image: result.url,
          });

          const userInfo = await sellerModel.findById(id);

          responseReturn(res, 201, {
            message: "Profile Image Upload Successfully",
            userInfo,
          });
        } else {
          responseReturn(res, 404, { error: "Image Upload Failed" });
        }
      } catch (error) {
        responseReturn(res, 500, { error: error.message });
      }
    });
  };

  // End Method

  profile_info_add = async (req, res) => {
    const { division, district, shopName, sub_district } = req.body;
    const { id } = req;

    try {
      await sellerModel.findByIdAndUpdate(id, {
        shopInfo: {
          shopName,
          division,
          district,
          sub_district,
        },
      });
      const userInfo = await sellerModel.findById(id);
      responseReturn(res, 201, {
        message: "Profile info Add Successfully",
        userInfo,
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
  // End Method
  logout = async (req, res) => {
    try {
      res.cookie("accessToken", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
      });
      responseReturn(res, 200, { message: "logout Success" });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
  // End Method

  seller_change_password = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const { id, role } = req;

    try {
      if (role !== "seller") {
        return responseReturn(res, 403, { error: "Only sellers can change password here" });
      }

      if (!oldPassword || !newPassword) {
        return responseReturn(res, 400, { error: "All fields are required" });
      }

      if (!strongPasswordRegex.test(newPassword)) {
        return responseReturn(res, 400, {
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }

      const seller = await sellerModel.findById(id).select("+password");
      if (!seller) {
        return responseReturn(res, 404, { error: "Seller not found" });
      }

      const match = await bcrypt.compare(oldPassword, seller.password);
      if (!match) {
        return responseReturn(res, 400, { error: "Current password is incorrect" });
      }

      const samePassword = await bcrypt.compare(newPassword, seller.password);
      if (samePassword) {
        return responseReturn(res, 400, {
          error: "New password must be different from current password",
        });
      }

      await sellerModel.findByIdAndUpdate(id, {
        password: await bcrypt.hash(newPassword, 10),
      });

      responseReturn(res, 200, { message: "Password updated successfully" });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
  // End Method
}

module.exports = new AuthControllers();
