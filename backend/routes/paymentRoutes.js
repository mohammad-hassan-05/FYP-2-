const paymentController = require("../controllers/payment/paymentController");
const {
  authMiddleware,
  adminMiddleware,
} = require("../middlewares/authMiddlewares");
const router = require("express").Router();

router.get(
  "/payment/create-stripe-connect-account",
  authMiddleware,
  paymentController.create_stripe_connect_account,
);
router.put(
  "/payment/active-stripe-connect-account/:activeCode",
  authMiddleware,
  paymentController.active_stripe_connect_account,
);
router.get(
  "/payment/seller-payment-details/:sellerId",
  authMiddleware,
  paymentController.get_seller_payment_details,
);
router.post(
  "/payment/withdrowal-request",
  authMiddleware,
  paymentController.withdrowal_request,
);

router.get(
  "/payment/request",
  authMiddleware,
  adminMiddleware,
  paymentController.get_payment_request,
);
router.post(
  "/payment/request-confirm",
  authMiddleware,
  adminMiddleware,
  paymentController.payment_request_confirm,
);

module.exports = router;
