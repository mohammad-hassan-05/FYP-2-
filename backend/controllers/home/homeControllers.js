const categoryModel = require("../../models/categoryModel");
const { responseReturn } = require("../../utiles/response");
const productModel = require("../../models/productModel");
const sellerModel = require("../../models/sellerModel");
const reviewModel = require("../../models/reviewModel");
const queryProducts = require("../../utiles/queryProducts");
const moment = require("moment");
const {
  mongo: { ObjectId },
} = require("mongoose");
class homeControllers {
  formateProduct = (products) => {
    const productArray = [];
    let i = 0;
    while (i < products.length) {
      let temp = [];
      let j = i;
      while (j < i + 3) {
        if (products[j]) {
          temp.push(products[j]);
        }
        j++;
      }
      productArray.push([...temp]);
      i = j;
    }
    return productArray;
  };
  get_categorys = async (req, res) => {
    try {
      const categorys = await categoryModel.find({});
      responseReturn(res, 200, {
        categorys,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // end method

  get_products = async (req, res) => {
    try {
      const products = await productModel.find({}).limit(12).sort({
        createdAt: -1,
      });

      const allProduct1 = await productModel.find({}).limit(9).sort({
        createdAt: -1,
      });

      const latest_product = this.formateProduct(allProduct1);

      const allProduct2 = await productModel
        .find({ rating: { $gt: 0 } })
        .limit(9)
        .sort({
          rating: -1,
        });

      const topRated_product = this.formateProduct(allProduct2);

      const allProduct3 = await productModel
        .find({ discount: { $gt: 0 } })
        .limit(9)
        .sort({
          discount: -1,
        });

      const discount_product = this.formateProduct(allProduct3);

      responseReturn(res, 200, {
        products,
        latest_product,
        topRated_product,
        discount_product,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  price_range_product = async (req, res) => {
    try {
      const priceRange = {
        low: 0,
        high: 0,
      };
      const products = await productModel.find({}).limit(9).sort({
        createdAt: -1, // 1 for asc -1 is for Desc
      });
      const latest_product = this.formateProduct(products);
      const getForPrice = await productModel.find({}).sort({
        price: 1,
      });
      if (getForPrice.length > 0) {
        priceRange.high = getForPrice[getForPrice.length - 1].price;
        priceRange.low = getForPrice[0].price;
      }
      if (priceRange.low >= priceRange.high) {
        priceRange.low = 0;
        priceRange.high = priceRange.high > 0 ? priceRange.high + 1 : 100;
      }
      responseReturn(res, 200, {
        latest_product,
        priceRange,
      });
    } catch (error) {
      console.log(error.message);
    }
  };

  // end method
  query_products = async (req, res) => {
    const parPage = 12;
    req.query.parPage = parPage;

    try {
      const products = await productModel.find({}).sort({
        createdAt: -1,
      });
      const totalProduct = new queryProducts(products, req.query)
        .categoryQuery()
        .ratingQuery()
        .searchQuery()
        .priceQuery()
        .sortByPrice()
        .countProducts();

      const result = new queryProducts(products, req.query)
        .categoryQuery()
        .ratingQuery()
        .priceQuery()
        .searchQuery()
        .sortByPrice()
        .skip()
        .limit()
        .getProducts();

      console.log("FINAL RESULT:", result);

      responseReturn(res, 200, {
        products: result,
        totalProduct,
        parPage,
      });
    } catch (error) {}
  };
  // end method
  product_details = async (req, res) => {
    const { slug } = req.params;
    try {
      const product = await productModel.findOne({ slug });
      if (!product) {
        return responseReturn(res, 404, { error: "Product not found" });
      }

      const relatedProducts = await productModel
        .find({
          $and: [
            {
              _id: {
                $ne: product.id,
              },
            },
            {
              category: {
                $eq: product.category,
              },
            },
          ],
        })
        .limit(12);
      const moreProducts = await productModel
        .find({
          $and: [
            {
              _id: {
                $ne: product.id,
              },
            },
            {
              sellerId: {
                $eq: product.sellerId,
              },
            },
          ],
        })
        .limit(3);
      responseReturn(res, 200, {
        product,
        relatedProducts,
        moreProducts,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // end method
  submit_review = async (req, res) => {
    const { productId, rating, review, name } = req.body;

    try {
      await reviewModel.create({
        productId,
        name,
        rating,
        review,
        date: moment(Date.now()).format("LL"),
      });

      let rat = 0;
      const reviews = await reviewModel.find({
        productId,
      });
      for (let i = 0; i < reviews.length; i++) {
        rat = rat + reviews[i].rating;
      }
      let productRating = 0;
      if (reviews.length !== 0) {
        productRating = (rat / reviews.length).toFixed(1);
      }

      await productModel.findByIdAndUpdate(productId, {
        rating: productRating,
      });
      responseReturn(res, 201, {
        message: "Review Added Successfully",
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // end method
  get_reviews = async (req, res) => {
    const { productId } = req.params;
    let { pageNo } = req.query;
    pageNo = parseInt(pageNo);
    const limit = 5;
    const skipPage = limit * (pageNo - 1);

    try {
      let getRating = await reviewModel.aggregate([
        {
          $match: {
            productId: {
              $eq: new ObjectId(productId),
            },
            rating: {
              $not: {
                $size: 0,
              },
            },
          },
        },
        {
          $unwind: "$rating",
        },
        {
          $group: {
            _id: "$rating",
            count: {
              $sum: 1,
            },
          },
        },
      ]);
      let rating_review = [
        {
          rating: 5,
          sum: 0,
        },
        {
          rating: 4,
          sum: 0,
        },
        {
          rating: 3,
          sum: 0,
        },
        {
          rating: 2,
          sum: 0,
        },
        {
          rating: 1,
          sum: 0,
        },
      ];
      for (let i = 0; i < rating_review.length; i++) {
        for (let j = 0; j < getRating.length; j++) {
          if (rating_review[i].rating === getRating[j]._id) {
            rating_review[i].sum = getRating[j].count;
            break;
          }
        }
      }

      const getAll = await reviewModel.find({
        productId,
      });
      const reviews = await reviewModel
        .find({
          productId,
        })
        .skip(skipPage)
        .limit(limit)
        .sort({ createdAt: -1 });

      responseReturn(res, 200, {
        reviews,
        totalReview: getAll.length,
        rating_review,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // end method

  get_featured_products = async (req, res) => {
    try {
      const featuredProducts = await productModel
        .find({ isFeatured: true })
        .sort({ updatedAt: -1 });
      responseReturn(res, 200, { featuredProducts });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: error.message });
    }
  };

  get_seller_shop_info = async (req, res) => {
    const { sellerId } = req.params;
    try {
      const seller = await sellerModel
        .findById(sellerId)
        .select("name image shopInfo createdAt");
      if (!seller) return responseReturn(res, 404, { error: "Shop not found" });
      const totalProduct = await productModel.countDocuments({ sellerId });
      responseReturn(res, 200, { seller, totalProduct });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: error.message });
    }
  };

  get_seller_shop_products = async (req, res) => {
    const { sellerId } = req.params;
    let { page, parPage, sortPrice, searchValue } = req.query;
    page = parseInt(page) || 1;
    parPage = parseInt(parPage) || 12;
    const skipPage = parPage * (page - 1);
    try {
      let sortObj = { createdAt: -1 };
      if (sortPrice === "low-to-high") sortObj = { price: 1 };
      if (sortPrice === "high-to-low") sortObj = { price: -1 };
      if (sortPrice === "top-rated") sortObj = { rating: -1 };

      let query = { sellerId: new ObjectId(sellerId) };
      if (searchValue) {
        const regex = new RegExp(searchValue.trim(), "i");
        query = { ...query, $or: [{ name: regex }, { category: regex }] };
      }

      const products = await productModel
        .find(query)
        .skip(skipPage)
        .limit(parPage)
        .sort(sortObj);
      const totalProduct = await productModel.countDocuments(query);
      responseReturn(res, 200, { products, totalProduct });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: error.message });
    }
  };

  get_search_suggestions = async (req, res) => {
    const { value } = req.query;
    try {
      if (!value || value.trim().length < 2) {
        return responseReturn(res, 200, { suggestions: [] });
      }
      const regex = new RegExp(value.trim(), "i");
      const suggestions = await productModel
        .find({
          $or: [{ name: regex }, { category: regex }, { brand: regex }],
        })
        .select("name slug images price discount category brand shopName")
        .limit(8)
        .sort({ rating: -1 });
      responseReturn(res, 200, { suggestions });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { error: error.message });
    }
  };
  // end method
}

module.exports = new homeControllers();
