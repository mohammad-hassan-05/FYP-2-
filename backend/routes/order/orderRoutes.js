const orderController = require("../../controllers/order/orderController");
const {
  authMiddleware,
  adminMiddleware,
  customerAuthMiddleware,
} = require("../../middlewares/authMiddlewares");
const router = require("express").Router();

router.post("/home/order/place-order", orderController.place_order);
router.put(
  "/order/cancel/:orderId",
  customerAuthMiddleware,
  orderController.cancel_order,
);
router.get(
  "/home/coustomer/get-dashboard-data/:userId",
  orderController.get_customer_dashboard_data,
);
router.get(
  "/home/coustomer/get-orders/:customerId/:status",
  orderController.get_orders,
);
router.get(
  "/home/coustomer/get-order-details/:orderId",
  orderController.get_order_details,
);
router.get(
  "/order/confirm/:orderId",
  customerAuthMiddleware,
  orderController.order_confirm,
);
router.post(
  "/order/confirm-cod/:orderId",
  customerAuthMiddleware,
  orderController.confirm_cod_order,
);
// Admin
router.get(
  "/admin/orders",
  authMiddleware,
  adminMiddleware,
  orderController.get_admin_orders,
);
router.get(
  "/admin/order/:orderId",
  authMiddleware,
  adminMiddleware,
  orderController.get_admin_order,
);
router.put(
  "/admin/order-status/update/:orderId",
  authMiddleware,
  adminMiddleware,
  orderController.admin_order_status_update,
);
router.post(
  "/order/create-payment",
  customerAuthMiddleware,
  orderController.create_payment,
);

// Seller
router.get(
  "/seller/orders/:sellerId",
  authMiddleware,
  orderController.get_seller_orders,
);
router.get(
  "/seller/customization-orders/:sellerId",
  authMiddleware,
  orderController.get_seller_customization_orders,
);
router.get(
  "/seller/order/:orderId",
  authMiddleware,
  orderController.get_seller_order,
);
router.put(
  "/seller/order-status/update/:orderId",
  authMiddleware,
  orderController.seller_order_status_update,
);

module.exports = router;
