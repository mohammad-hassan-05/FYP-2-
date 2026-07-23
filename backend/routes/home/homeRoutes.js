const homeControllers = require("../../controllers/home/homeControllers");
const router = require("express").Router();

router.get("/get-categorys", homeControllers.get_categorys);
router.get("/get-featured-products", homeControllers.get_featured_products);
router.get("/search-suggestions", homeControllers.get_search_suggestions);
router.get("/shop/:sellerId", homeControllers.get_seller_shop_info);
router.get("/shop-products/:sellerId", homeControllers.get_seller_shop_products);
router.get("/get-products", homeControllers.get_products);
router.get("/price-range-latest-product", homeControllers.price_range_product);
router.get("/query-products", homeControllers.query_products);
router.get("/product-details/:slug", homeControllers.product_details);
router.post("/customer/submit-review", homeControllers.submit_review);
router.get("/customer/get-reviews/:productId", homeControllers.get_reviews);

module.exports = router;
