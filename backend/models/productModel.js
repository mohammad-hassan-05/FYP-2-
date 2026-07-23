const { Schema, model } = require("mongoose");

const productSchema = new Schema(
  {
    sellerId: {
      type: Schema.ObjectId,
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    brand: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    stock: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    shopName: {
      type: String,
      required: true,
    },
    images: {
      type: Array,
      required: true,
    },
    rating: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    customizationEnabled: {
      type: Boolean,
      default: false,
    },
    allowCustomRequest: {
      type: Boolean,
      default: true,
    },
    customizationOptions: {
      type: [
        {
          label: { type: String, required: true },
          choices: [
            {
              name: { type: String, required: true },
              extraCost: { type: Number, default: 0 },
              image: { type: String, default: "" },
            },
          ],
        },
      ],
      default: [],
    },
  },
  { timestamps: true },
);

productSchema.index(
  {
    name: "text",
    category: "text",
    brand: "text",
    description: "text",
  },
  {
    weights: {
      name: 5,
      category: 4,
      brand: 3,
      description: 2,
    },
  },
);

module.exports = model("products", productSchema);
