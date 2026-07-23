const router = require("express").Router();
const couponController = require("../../controllers/dashboard/couponController");
const {
  authMiddleware,
  adminMiddleware,
  customerAuthMiddleware,
} = require("../../middlewares/authMiddlewares");

// Admin routes
router.post(
  "/coupon/create",
  authMiddleware,
  adminMiddleware,
  couponController.create_coupon,
);
router.get("/coupons", authMiddleware, adminMiddleware, couponController.get_coupons);
router.delete(
  "/coupon/delete/:couponId",
  authMiddleware,
  adminMiddleware,
  couponController.delete_coupon,
);
router.put(
  "/coupon/toggle/:couponId",
  authMiddleware,
  adminMiddleware,
  couponController.toggle_coupon,
);

// Customer route (also needs auth to prevent abuse)
router.get("/coupons/public", couponController.get_public_coupons);
router.post("/coupon/apply", customerAuthMiddleware, couponController.apply_coupon);

module.exports = router;
