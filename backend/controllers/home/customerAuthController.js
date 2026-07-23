const customerModel = require("../../models/customerModel");
const { responseReturn } = require("../../utiles/response");
const bcrypt = require("bcrypt");
const sellerCustomerModel = require("../../models/chat/sellerCustomerModel");
const { createToken } = require("../../utiles/tokenCreate");

const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;
class customerAuthController {
  customer_register = async (req, res) => {
    const { name, email, password } = req.body;

    try {
      if (!strongPasswordRegex.test(password)) {
        return responseReturn(res, 400, {
          error: "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }
      const customer = await customerModel.findOne({ email });
      if (customer) {
        responseReturn(res, 404, { error: "Email Already Exits" });
      } else {
        const createCustomer = await customerModel.create({
          name: name.trim(),
          email: email.trim(),
          password: await bcrypt.hash(password, 10),
          method: "menualy",
        });
        await sellerCustomerModel.create({
          myId: createCustomer.id,
        });
        const token = await createToken({
          id: createCustomer.id,
          name: createCustomer.name,
          email: createCustomer.email,
          method: createCustomer.method,
        });
        res.cookie("customerToken", token, {
          expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        });
        responseReturn(res, 201, { message: "User Register Success", token });
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  customer_login = async (req, res) => {
    const { email, password } = req.body;
    try {
      const customer = await customerModel
        .findOne({ email })
        .select("+password");
      if (customer) {
        const match = await bcrypt.compare(password, customer.password);
        if (match) {
          const token = await createToken({
            id: customer.id,
            name: customer.name,
            email: customer.email,
            method: customer.method,
          });
          res.cookie("customerToken", token, {
            expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          });
          responseReturn(res, 201, { message: "User Login Success", token });
        } else {
          responseReturn(res, 404, { error: "Password Wrong" });
        }
      } else {
        responseReturn(res, 404, { error: "Email Not Found" });
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  customer_logout = async (req, res) => {
    res.cookie("customerToken", "", {
      expires: new Date(Date.now()),
    });
    responseReturn(res, 200, { message: "Logout Success" });
  };
  // End Method

  customer_change_password = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const { id } = req;

    try {
      if (!oldPassword || !newPassword) {
        return responseReturn(res, 400, { error: "All fields are required" });
      }

      if (!strongPasswordRegex.test(newPassword)) {
        return responseReturn(res, 400, {
          error:
            "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.",
        });
      }

      const customer = await customerModel.findById(id).select("+password");
      if (!customer) {
        return responseReturn(res, 404, { error: "Customer not found" });
      }

      const match = await bcrypt.compare(oldPassword, customer.password);
      if (!match) {
        return responseReturn(res, 400, { error: "Current password is incorrect" });
      }

      const samePassword = await bcrypt.compare(newPassword, customer.password);
      if (samePassword) {
        return responseReturn(res, 400, {
          error: "New password must be different from current password",
        });
      }

      await customerModel.findByIdAndUpdate(id, {
        password: await bcrypt.hash(newPassword, 10),
      });

      responseReturn(res, 200, { message: "Password updated successfully" });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
}
module.exports = new customerAuthController();
