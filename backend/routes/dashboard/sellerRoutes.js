const sellerController = require("../../controllers/dashboard/sellerController");
const {
  authMiddleware,
  adminMiddleware,
} = require("../../middlewares/authMiddlewares");
const router = require("express").Router();

router.get(
  "/request-seller-get",
  authMiddleware,
  adminMiddleware,
  sellerController.request_seller_get,
);
router.get(
  "/get-seller/:sellerId",
  authMiddleware,
  adminMiddleware,
  sellerController.get_seller,
);
router.post(
  "/seller-status-update",
  authMiddleware,
  adminMiddleware,
  sellerController.seller_status_update,
);

router.get(
  "/get-sellers",
  authMiddleware,
  adminMiddleware,
  sellerController.get_active_sellers,
);
router.get(
  "/get-deactive-sellers",
  authMiddleware,
  adminMiddleware,
  sellerController.get_deactive_sellers,
);
module.exports = router;
