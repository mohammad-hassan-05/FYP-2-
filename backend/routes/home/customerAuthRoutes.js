const customerAuthController = require("../../controllers/home/customerAuthController");
const { customerAuthMiddleware } = require("../../middlewares/authMiddlewares");
const router = require("express").Router();
router.post("/customer/customer-login", customerAuthController.customer_login);
router.post(
  "/customer/customer-register",
  customerAuthController.customer_register,
);
router.get("/customer/logout", customerAuthController.customer_logout);
router.put(
  "/customer/change-password",
  customerAuthMiddleware,
  customerAuthController.customer_change_password,
);

module.exports = router;
