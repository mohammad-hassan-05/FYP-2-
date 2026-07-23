const formidable = require("formidable");
const { responseReturn } = require("../../utiles/response");
const cloudinary = require("cloudinary").v2;
const productModel = require("../../models/productModel");
const sellerModel = require("../../models/sellerModel");
const { normalizeCustomizationOptions } = require("../../utiles/customizationHelper");

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.cloud_name,
    api_key: process.env.api_key,
    api_secret: process.env.api_secret,
    secure: true,
  });
};

const uploadChoiceImages = async (customizationOptions, files) => {
  if (!customizationOptions?.length || !files) return customizationOptions;

  for (let oi = 0; oi < customizationOptions.length; oi++) {
    for (let ci = 0; ci < customizationOptions[oi].choices.length; ci++) {
      const key = `choiceImage_${oi}_${ci}`;
      const file = files[key];
      if (!file) continue;
      const uploadFile = Array.isArray(file) ? file[0] : file;
      const result = await cloudinary.uploader.upload(uploadFile.filepath, {
        folder: "customization-choices",
      });
      customizationOptions[oi].choices[ci].image = result.url;
    }
  }
  return customizationOptions;
};

class productController {
  add_product = async (req, res) => {
    const { id } = req;

    const form = formidable({ multiples: true });

    form.parse(req, async (err, field, files) => {
      let {
        name,
        category,
        description,
        stock,
        price,
        discount,
        shopName,
        brand,
      } = field;
      const { images } = files;
      name = name.trim();
      const slug = name.split(" ").join("-");

      cloudinary.config({
        cloud_name: process.env.cloud_name,
        api_key: process.env.api_key,
        api_secret: process.env.api_secret,
        secure: true,
      });

      try {
        let allImageUrl = [];
        for (let i = 0; i < images.length; i++) {
          const result = await cloudinary.uploader.upload(images[i].filepath, {
            folder: "products",
          });
          allImageUrl = [...allImageUrl, result.url];
        }

        let customizationEnabled = false;
        let allowCustomRequest = true;
        let customizationOptions = [];
        if (field.customizationEnabled) {
          customizationEnabled = field.customizationEnabled === "true";
        }
        if (field.allowCustomRequest !== undefined) {
          allowCustomRequest = field.allowCustomRequest === "true";
        }
        if (field.customizationOptions) {
          try {
            customizationOptions = JSON.parse(field.customizationOptions);
          } catch (_) {}
        }
        customizationOptions = normalizeCustomizationOptions(
          await uploadChoiceImages(customizationOptions, files),
        );

        await productModel.create({
          sellerId: id,
          name,
          slug,
          shopName,
          category: category.trim(),
          description: description.trim(),
          stock: parseInt(stock),
          price: parseInt(price),
          discount: parseInt(discount),
          images: allImageUrl,
          brand: brand.trim(),
          customizationEnabled,
          allowCustomRequest,
          customizationOptions,
        });

        responseReturn(res, 201, { message: "Product Added Successfully" });
      } catch (error) {
        responseReturn(res, 500, { error: error.message });
      }
    });
  };

  /// end method
  products_get = async (req, res) => {
    const { page, searchValue, parPage } = req.query;
    const { id } = req;

    const skipPage = parseInt(parPage) * (parseInt(page) - 1);

    try {
      if (searchValue) {
        const products = await productModel
          .find({
            $text: { $search: searchValue },
            sellerId: id,
          })
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });
        const totalProduct = await productModel
          .find({
            $text: { $search: searchValue },
            sellerId: id,
          })
          .countDocuments();
        responseReturn(res, 200, { products, totalProduct });
      } else {
        const products = await productModel
          .find({ sellerId: id })
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });
        const totalProduct = await productModel
          .find({ sellerId: id })
          .countDocuments();
        responseReturn(res, 200, { products, totalProduct });
      }
    } catch (error) {}
  };

  discount_products_get = async (req, res) => {
    const { page, searchValue, parPage } = req.query;
    const { id } = req;

    const skipPage = parseInt(parPage) * (parseInt(page) - 1);
    const discountFilter = { sellerId: id, discount: { $gt: 0 } };

    try {
      if (searchValue) {
        const products = await productModel
          .find({
            $text: { $search: searchValue },
            ...discountFilter,
          })
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });
        const totalProduct = await productModel
          .find({
            $text: { $search: searchValue },
            ...discountFilter,
          })
          .countDocuments();
        responseReturn(res, 200, { products, totalProduct });
      } else {
        const products = await productModel
          .find(discountFilter)
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });
        const totalProduct = await productModel
          .find(discountFilter)
          .countDocuments();
        responseReturn(res, 200, { products, totalProduct });
      }
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  product_get = async (req, res) => {
    const { productId } = req.params;
    try {
      const product = await productModel.findById(productId);
      responseReturn(res, 200, { product });
    } catch (error) {
      console.log(error.message);
    }
  };
  // End Method

  product_update = async (req, res) => {
    let { name, description, stock, price, discount, brand, productId } =
      req.body;
    name = name.trim();
    const slug = name.split(" ").join("-");

    try {
      await productModel.findByIdAndUpdate(productId, {
        name,
        description,
        stock,
        price,
        discount,
        brand,
        productId,
        slug,
      });
      const product = await productModel.findById(productId);
      responseReturn(res, 200, {
        product,
        message: "Product Updated Successfully",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  // End Method
  product_image_update = async (req, res) => {
    const form = formidable({ multiples: true });

    form.parse(req, async (err, field, files) => {
      const { oldImage, productId } = field;
      const { newImage } = files;

      if (err) {
        responseReturn(res, 400, { error: err.message });
      } else {
        try {
          cloudinary.config({
            cloud_name: process.env.cloud_name,
            api_key: process.env.api_key,
            api_secret: process.env.api_secret,
            secure: true,
          });

          const result = await cloudinary.uploader.upload(newImage.filepath, {
            folder: "products",
          });

          if (result) {
            let { images } = await productModel.findById(productId);
            const index = images.findIndex((img) => img === oldImage);
            images[index] = result.url;
            await productModel.findByIdAndUpdate(productId, { images });

            const product = await productModel.findById(productId);
            responseReturn(res, 200, {
              product,
              message: "Product Image Updated Successfully",
            });
          } else {
            responseReturn(res, 404, { error: "Image Upload Failed" });
          }
        } catch (error) {
          responseReturn(res, 404, { error: error.message });
        }
      }
    });
  };

  // End Method

  admin_get_all_products = async (req, res) => {
    let { page, searchValue, parPage } = req.query;
    page = parseInt(page) || 1;
    parPage = parseInt(parPage) || 10;
    const skipPage = parPage * (page - 1);
    try {
      let query = {};
      if (searchValue) {
        query = { $text: { $search: searchValue } };
      }
      const products = await productModel
        .find(query)
        .skip(skipPage)
        .limit(parPage)
        .sort({ createdAt: -1 });
      const totalProduct = await productModel.find(query).countDocuments();
      responseReturn(res, 200, { products, totalProduct });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  get_low_stock_products = async (req, res) => {
    const { id } = req;
    const LOW_STOCK_THRESHOLD = 5;
    try {
      const products = await productModel
        .find({ sellerId: id, stock: { $lte: LOW_STOCK_THRESHOLD } })
        .sort({ stock: 1 });
      responseReturn(res, 200, { products, count: products.length });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  admin_get_low_stock_products = async (req, res) => {
    const LOW_STOCK_THRESHOLD = 5;
    try {
      const products = await productModel
        .find({ stock: { $lte: LOW_STOCK_THRESHOLD } })
        .sort({ stock: 1 });
      responseReturn(res, 200, { products, count: products.length });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  toggle_featured = async (req, res) => {
    const { productId } = req.params;
    try {
      const product = await productModel.findById(productId);
      if (!product) {
        return responseReturn(res, 404, { error: "Product not found" });
      }
      const updated = await productModel.findByIdAndUpdate(
        productId,
        { isFeatured: !product.isFeatured },
        { new: true }
      );
      responseReturn(res, 200, {
        product: updated,
        message: updated.isFeatured
          ? "Product marked as featured"
          : "Product removed from featured",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };
  // End Method

  update_customization = async (req, res) => {
    const { productId } = req.params;
    const { customizationEnabled, customizationOptions, allowCustomRequest } =
      req.body;
    const { id } = req;
    try {
      const product = await productModel.findOne({ _id: productId, sellerId: id });
      if (!product)
        return responseReturn(res, 404, { error: "Product not found" });

      let parsedOptions = [];
      if (customizationOptions) {
        parsedOptions = normalizeCustomizationOptions(
          typeof customizationOptions === "string"
            ? JSON.parse(customizationOptions)
            : customizationOptions,
        );
      }

      const updated = await productModel.findByIdAndUpdate(
        productId,
        {
          customizationEnabled: Boolean(customizationEnabled),
          allowCustomRequest:
            allowCustomRequest !== undefined
              ? Boolean(allowCustomRequest)
              : product.allowCustomRequest,
          customizationOptions: parsedOptions,
        },
        { new: true },
      );

      responseReturn(res, 200, {
        product: updated,
        message: "Customization settings saved",
      });
    } catch (error) {
      responseReturn(res, 500, { error: error.message });
    }
  };

  upload_choice_image = async (req, res) => {
    const { id } = req;
    const form = formidable({ multiples: false });

    form.parse(req, async (err, field, files) => {
      if (err) {
        return responseReturn(res, 400, { error: err.message });
      }

      const { productId } = field;
      const imageFile = files.image || files.choiceImage;

      if (!productId || !imageFile) {
        return responseReturn(res, 400, { error: "Product and image required" });
      }

      try {
        const product = await productModel.findOne({
          _id: productId,
          sellerId: id,
        });
        if (!product) {
          return responseReturn(res, 404, { error: "Product not found" });
        }

        configureCloudinary();
        const uploadFile = Array.isArray(imageFile) ? imageFile[0] : imageFile;
        const result = await cloudinary.uploader.upload(uploadFile.filepath, {
          folder: "customization-choices",
        });

        responseReturn(res, 200, {
          url: result.url,
          message: "Choice image uploaded",
        });
      } catch (error) {
        responseReturn(res, 500, { error: error.message });
      }
    });
  };
  // End Method
}

module.exports = new productController();
