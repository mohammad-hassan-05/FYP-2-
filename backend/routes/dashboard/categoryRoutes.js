const categoryController = require("../../controllers/dashboard/categoryController");
const {
  authMiddleware,
  adminMiddleware,
} = require("../../middlewares/authMiddlewares");
const router = require("express").Router();

router.post(
  "/category-add",
  authMiddleware,
  adminMiddleware,
  categoryController.add_category,
);
router.get("/category-get", authMiddleware, categoryController.get_category);
router.put(
  "/category-update",
  authMiddleware,
  adminMiddleware,
  categoryController.update_category,
);
router.delete(
  "/category-delete/:categoryId",
  authMiddleware,
  adminMiddleware,
  categoryController.delete_category,
);
module.exports = router;
