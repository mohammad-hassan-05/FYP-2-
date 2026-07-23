const cardModel = require("../../models/cardModel");
const productModel = require("../../models/productModel");
const { responseReturn } = require("../../utiles/response");
const wishlistModel = require("../../models/wishlistModel");
const {
  resolveCustomizationCost,
} = require("../../utiles/customizationHelper");
const {
  mongo: { ObjectId },
} = require("mongoose");

class cardController {
  add_to_card = async (req, res) => {
    const {
      userId,
      productId,
      quantity,
      customizations,
      buyerCustomRequest = "",
    } = req.body;
    try {
      const hasCustomLine =
        (customizations && customizations.length > 0) ||
        buyerCustomRequest?.trim();

      let existing = null;
      if (!hasCustomLine) {
        existing = await cardModel.findOne({
          userId,
          productId,
          customizations: { $size: 0 },
          $or: [
            { buyerCustomRequest: "" },
            { buyerCustomRequest: { $exists: false } },
          ],
        });
      }

      if (existing) {
        responseReturn(res, 404, { error: "Product Already Added To Card" });
      } else {
        const productDoc = await productModel.findById(productId);
        if (!productDoc) {
          return responseReturn(res, 404, { error: "Product not found" });
        }

        const verifiedCustomCost = resolveCustomizationCost(
          productDoc,
          customizations || [],
        );

        const product = await cardModel.create({
          userId,
          productId,
          quantity,
          customizations: customizations || [],
          customizationCost: verifiedCustomCost,
          buyerCustomRequest: buyerCustomRequest?.trim() || "",
        });
        responseReturn(res, 201, {
          message: "Added To Card Successfully",
          product,
        });
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method

  get_card_products = async (req, res) => {
    const { userId } = req.params;
    try {
      const card_products = await cardModel.aggregate([
        {
          $match: {
            userId: {
              $eq: new ObjectId(userId),
            },
          },
        },
        {
          $lookup: {
            from: "products",
            localField: "productId",
            foreignField: "_id",
            as: "products",
          },
        },
      ]);
      let buy_product_item = 0;
      let calculatePrice = 0;
      let card_product_count = 0;
      const outOfStockProduct = card_products.filter(
        (p) => p.products.length > 0 && p.products[0].stock < p.quantity,
      );
      for (let i = 0; i < outOfStockProduct.length; i++) {
        card_product_count = card_product_count + outOfStockProduct[i].quantity;
      }
      const stockProduct = card_products.filter(
        (p) => p.products.length > 0 && p.products[0].stock >= p.quantity,
      );
      for (let i = 0; i < stockProduct.length; i++) {
        const { quantity } = stockProduct[i];
        const productDoc = stockProduct[i].products[0];
        const customCost = resolveCustomizationCost(
          productDoc,
          stockProduct[i].customizations || [],
        );
        card_product_count = buy_product_item + quantity;

        buy_product_item = buy_product_item + quantity;
        const { price, discount } = productDoc;
        let basePrice = 0;
        if (discount !== 0) {
          basePrice = price - Math.floor((price * discount) / 100);
        } else {
          basePrice = price;
        }
        calculatePrice = calculatePrice + quantity * (basePrice + customCost);
        stockProduct[i].resolvedCustomizationCost = customCost;
      } // end for
      let p = [];
      let unique = [
        ...new Set(stockProduct.map((p) => p.products[0].sellerId.toString())),
      ];
      for (let i = 0; i < unique.length; i++) {
        let price = 0;
        for (let j = 0; j < stockProduct.length; j++) {
          const tempProduct = stockProduct[j].products[0];
          if (unique[i] === tempProduct.sellerId.toString()) {
            let pri = 0;
            if (tempProduct.discount !== 0) {
              pri =
                tempProduct.price -
                Math.floor((tempProduct.price * tempProduct.discount) / 100);
            } else {
              pri = tempProduct.price;
            }
            const customCost =
              stockProduct[j].resolvedCustomizationCost ??
              resolveCustomizationCost(
                tempProduct,
                stockProduct[j].customizations || [],
              );
            pri = pri + customCost;
            price = price + pri * stockProduct[j].quantity;
            const lineItem = {
              _id: stockProduct[j]._id,
              quantity: stockProduct[j].quantity,
              productInfo: tempProduct,
              customizations: stockProduct[j].customizations || [],
              customizationCost: customCost,
              buyerCustomRequest: stockProduct[j].buyerCustomRequest || "",
            };
            p[i] = {
              sellerId: unique[i],
              shopName: tempProduct.shopName,
              price,
              products: p[i] ? [...p[i].products, lineItem] : [lineItem],
            };
          }
        }
      }
      responseReturn(res, 200, {
        card_products: p,
        price: calculatePrice,
        card_product_count,
        shipping_fee: 10,
        outOfStockProduct,
        buy_product_item,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  delete_card_products = async (req, res) => {
    const { card_id } = req.params;
    try {
      await cardModel.findByIdAndDelete(card_id);
      responseReturn(res, 200, { message: "Product Remove Successfully" });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  quantity_inc = async (req, res) => {
    const { card_id } = req.params;
    try {
      const product = await cardModel.findById(card_id);
      const { quantity } = product;
      await cardModel.findByIdAndUpdate(card_id, { quantity: quantity + 1 });
      responseReturn(res, 200, { message: "Qty Updated" });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  quantity_dec = async (req, res) => {
    const { card_id } = req.params;
    try {
      const product = await cardModel.findById(card_id);
      const { quantity } = product;
      await cardModel.findByIdAndUpdate(card_id, { quantity: quantity - 1 });
      responseReturn(res, 200, { message: "Qty Updated" });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  add_wishlist = async (req, res) => {
    const { slug } = req.body;
    try {
      const product = await wishlistModel.findOne({ slug });
      if (product) {
        responseReturn(res, 404, {
          error: "Product Is Already In Wishlist",
        });
      } else {
        await wishlistModel.create(req.body);
        responseReturn(res, 201, {
          message: "Product Add to Wishlist Success",
        });
      }
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  get_wishlist = async (req, res) => {
    const { userId } = req.params;
    try {
      const wishlists = await wishlistModel.find({
        userId,
      });
      responseReturn(res, 200, {
        wishlistCount: wishlists.length,
        wishlists,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
  remove_wishlist = async (req, res) => {
    const { wishlistId } = req.params;
    try {
      const wishlist = await wishlistModel.findByIdAndDelete(wishlistId);
      responseReturn(res, 200, {
        message: "Wishlist Product Remove",
        wishlistId,
      });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method
}

module.exports = new cardController();
