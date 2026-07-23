const productController = require("../../controllers/dashboard/productController");
const {
  authMiddleware,
  adminMiddleware,
} = require("../../middlewares/authMiddlewares");
const router = require("express").Router();

router.post("/product-add", authMiddleware, productController.add_product);
router.get("/products-get", authMiddleware, productController.products_get);
router.get(
  "/discount-products-get",
  authMiddleware,
  productController.discount_products_get,
);
router.get(
  "/product-get/:productId",
  authMiddleware,
  productController.product_get,
);
router.post(
  "/product-update",
  authMiddleware,
  productController.product_update,
);
router.post(
  "/product-image-update",
  authMiddleware,
  productController.product_image_update,
);
router.get(
  "/admin/all-products",
  authMiddleware,
  adminMiddleware,
  productController.admin_get_all_products,
);
router.put(
  "/admin/product/toggle-featured/:productId",
  authMiddleware,
  adminMiddleware,
  productController.toggle_featured,
);
router.get("/seller/low-stock-products", authMiddleware, productController.get_low_stock_products);
router.get(
  "/admin/low-stock-products",
  authMiddleware,
  adminMiddleware,
  productController.admin_get_low_stock_products,
);
router.put("/product/customization/:productId", authMiddleware, productController.update_customization);
router.post(
  "/product/customization-choice-image",
  authMiddleware,
  productController.upload_choice_image,
);
module.exports = router;
