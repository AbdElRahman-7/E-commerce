import mongoose, { type InferSchemaType, type Model } from "mongoose";
import { orderStatuses, shippingCountries, type CountryCode } from "../shared/constants/orders.ts";

const required = { type: String, required: true } as const;
const amount = { type: Number, required: true, min: 0 } as const;

// Items keep a copy of the name and price, so later product changes do not alter past orders.
const orderItemSchema = new mongoose.Schema(
  {
    productId: required,
    name: required,
    size: required,
    color: required,
    price: amount,
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    number: { type: String, required: true, unique: true },
    checkoutId: { type: String, required: true, unique: true },
    userId: { type: String },
    customer: { name: required, email: required, phone: required },
    address: {
      country: { type: String, enum: Object.keys(shippingCountries) as CountryCode[], required: true },
      region: { type: String, default: "" },
      city: required,
      street: required,
      postalCode: { type: String, default: "" },
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: amount,
    shipping: amount,
    total: amount,
    status: { type: String, enum: orderStatuses, required: true, default: "Processing" },
  },
  { timestamps: true },
);

export type OrderDocument = InferSchemaType<typeof orderSchema>;

export const OrderModel =
  (mongoose.models.Order as Model<OrderDocument> | undefined) ??
  mongoose.model<OrderDocument>("Order", orderSchema);
