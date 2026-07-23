const dashboardController = require("../../controllers/dashboard/dashboardController");
const {
  authMiddleware,
  adminMiddleware,
} = require("../../middlewares/authMiddlewares");
const router = require("express").Router();

router.get(
  "/admin/get-dashboard-data",
  authMiddleware,
  adminMiddleware,
  dashboardController.get_admin_dashboard_data,
);
router.get(
  "/seller/get-dashboard-data",
  authMiddleware,
  dashboardController.get_seller_dashboard_data,
);

module.exports = router;
