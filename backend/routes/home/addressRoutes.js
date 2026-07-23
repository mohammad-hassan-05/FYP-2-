const router = require("express").Router();
const addressController = require("../../controllers/home/addressController");
const {
  customerAuthMiddleware,
} = require("../../middlewares/authMiddlewares");

router.get(
  "/customer/addresses/:customerId",
  customerAuthMiddleware,
  addressController.get_addresses,
);
router.post(
  "/customer/address/add",
  customerAuthMiddleware,
  addressController.add_address,
);
router.put(
  "/customer/address/update/:addressId",
  customerAuthMiddleware,
  addressController.update_address,
);
router.delete(
  "/customer/address/delete/:addressId",
  customerAuthMiddleware,
  addressController.delete_address,
);
router.put(
  "/customer/address/set-default/:addressId",
  customerAuthMiddleware,
  addressController.set_default_address,
);

module.exports = router;
