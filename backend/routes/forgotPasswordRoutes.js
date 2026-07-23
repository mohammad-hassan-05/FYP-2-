const router = require("express").Router();
const forgotPasswordController = require("../controllers/forgotPasswordController");

router.post(
  "/customer/forgot-password",
  forgotPasswordController.customer_forgot_password
);
router.post(
  "/customer/reset-password/:token",
  forgotPasswordController.customer_reset_password
);

router.post(
  "/seller/forgot-password",
  forgotPasswordController.seller_forgot_password
);
router.post(
  "/seller/reset-password/:token",
  forgotPasswordController.seller_reset_password
);

router.post(
  "/admin/forgot-password",
  forgotPasswordController.admin_forgot_password
);
router.post(
  "/admin/reset-password/:token",
  forgotPasswordController.admin_reset_password
);

module.exports = router;
