const formidable = require("formidable");
const { responseReturn } = require("../../utiles/response");
const categoryModel = require("../../models/categoryModel");
const productModel = require("../../models/productModel");
const cloudinary = require("cloudinary").v2;

const configCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.cloud_name,
    api_key: process.env.api_key,
    api_secret: process.env.api_secret,
    secure: true,
  });
};

const getCloudinaryPublicId = (url) => {
  const parts = url.split("/");
  const uploadIndex = parts.indexOf("upload");
  let startIndex = uploadIndex + 1;
  if (parts[startIndex] && /^v\d+$/.test(parts[startIndex])) {
    startIndex++;
  }
  const publicIdWithExt = parts.slice(startIndex).join("/");
  return publicIdWithExt.replace(/\.[^/.]+$/, "");
};
class categoryController {
  add_category = async (req, res) => {
    const form = formidable();
    form.parse(req, async (err, fields, files) => {
      if (err) {
        responseReturn(res, 404, { error: "something went wrong" });
      } else {
        let { name } = fields;
        let { image } = files;
        name = name.trim();
        const slug = name.split(" ").join("-");
        configCloudinary();
        try {
          const result = await cloudinary.uploader.upload(image.filepath, {
            folder: "categorys",
          });
          if (result) {
            const category = await categoryModel.create({
              name,
              slug,
              image: result.url,
            });
            responseReturn(res, 201, {
              category,
              message: "category added successfuly",
            });
          } else {
            responseReturn(res, 404, { error: "image upload fail" });
          }
        } catch (error) {
          responseReturn(res, 500, { error: "internal server error" });
        }
      }
    });
  };

  update_category = async (req, res) => {
    const form = formidable();
    form.parse(req, async (err, fields, files) => {
      if (err) {
        return responseReturn(res, 404, { error: "something went wrong" });
      }
      const { categoryId, name } = fields;
      const trimmedName = name.trim();
      const slug = trimmedName.split(" ").join("-");
      configCloudinary();
      try {
        const category = await categoryModel.findById(categoryId);
        if (!category) {
          return responseReturn(res, 404, { error: "Category not found" });
        }
        let imageUrl = category.image;
        if (files.image) {
          const oldPublicId = getCloudinaryPublicId(category.image);
          await cloudinary.uploader.destroy(oldPublicId);
          const result = await cloudinary.uploader.upload(
            files.image.filepath,
            { folder: "categorys" }
          );
          imageUrl = result.url;
        }
        const updated = await categoryModel.findByIdAndUpdate(
          categoryId,
          { name: trimmedName, slug, image: imageUrl },
          { new: true }
        );
        responseReturn(res, 200, {
          category: updated,
          message: "Category updated successfully",
        });
      } catch (error) {
        responseReturn(res, 500, { error: "internal server error" });
      }
    });
  };

  delete_category = async (req, res) => {
    const { categoryId } = req.params;
    try {
      const category = await categoryModel.findById(categoryId);
      if (!category) {
        return responseReturn(res, 404, { error: "Category not found" });
      }
      const productCount = await productModel.countDocuments({
        category: category.name,
      });
      if (productCount > 0) {
        return responseReturn(res, 400, {
          error: `Cannot delete. ${productCount} product${productCount > 1 ? "s" : ""} exist under this category. Remove or reassign them first.`,
        });
      }
      configCloudinary();
      const publicId = getCloudinaryPublicId(category.image);
      await cloudinary.uploader.destroy(publicId);
      await categoryModel.findByIdAndDelete(categoryId);
      responseReturn(res, 200, {
        categoryId,
        message: "Category deleted successfully",
      });
    } catch (error) {
      responseReturn(res, 500, { error: "internal server error" });
    }
  };
  get_category = async (req, res) => {
    const { page, searchValue, parPage } = req.query;
    try {
      let skipPage = "";
      if (parPage && page) {
        skipPage = parseInt(parPage) * (parseInt(page) - 1);
      }
      if (searchValue && page && parPage) {
        const categorys = await categoryModel
          .find({
            $text: { $search: searchValue },
          })
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });

        const totalCategory = await categoryModel
          .find({
            $text: { $search: searchValue },
          })
          .countDocuments();

        responseReturn(res, 200, { categorys, totalCategory });
      } else if (searchValue === "" && page && parPage) {
        const categorys = await categoryModel
          .find({})
          .skip(skipPage)
          .limit(parPage)
          .sort({ createdAt: -1 });

        const totalCategory = await categoryModel.find({}).countDocuments();

        responseReturn(res, 200, { categorys, totalCategory });
      } else {
        const categorys = await categoryModel.find({}).sort({ createdAt: -1 });

        const totalCategory = await categoryModel.find({}).countDocuments();

        responseReturn(res, 200, { categorys, totalCategory });
      }
    } catch (error) {
      console.log(error.message);
    }
  };
}

module.exports = new categoryController();
