import mongoose, { type InferSchemaType, type Model } from "mongoose";

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    type: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    img: { type: String, required: true },
    tags: { type: [String], default: [] },
    colorCode: { type: String },
    extraColors: { type: Number, min: 0 },
  },
  { timestamps: true },
);

export type ProductDocument = InferSchemaType<typeof productSchema>;

export const ProductModel =
  (mongoose.models.Product as Model<ProductDocument> | undefined) ??
  mongoose.model<ProductDocument>("Product", productSchema);
