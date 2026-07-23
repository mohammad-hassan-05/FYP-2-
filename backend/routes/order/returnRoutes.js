const router = require("express").Router();
const returnController = require("../../controllers/order/returnController");
const { authMiddleware, customerAuthMiddleware, adminMiddleware } = require("../../middlewares/authMiddlewares");

// Customer
router.post("/return/create", customerAuthMiddleware, returnController.create_return_request);
router.post("/return/estimate", customerAuthMiddleware, returnController.estimate_return_refund);
router.get("/return/customer", customerAuthMiddleware, returnController.get_customer_returns);

// Seller
router.get("/return/seller", authMiddleware, returnController.get_seller_returns);
router.put("/return/seller/update/:returnId", authMiddleware, returnController.update_return_status);

// Admin
router.get(
  "/return/admin/all",
  authMiddleware,
  adminMiddleware,
  returnController.get_all_returns,
);
router.put(
  "/return/admin/update/:returnId",
  authMiddleware,
  adminMiddleware,
  returnController.admin_update_return,
);
router.post(
  "/return/admin/refund/:returnId",
  authMiddleware,
  adminMiddleware,
  returnController.process_refund,
);

module.exports = router;
