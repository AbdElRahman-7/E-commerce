import { randomBytes } from "node:crypto";
import { connectDB } from "../lib/mongodb.ts";
import {
  finalOrderStatuses,
  SHIPPING_COST,
  type OrderStatus,
} from "../shared/constants/orders.ts";
import { OrderModel, type OrderDocument } from "./order.model.ts";
import type { CheckoutInput } from "./order.validation.ts";
import { ProductModel } from "./product.model.ts";

export type PlaceOrderResult =
  | { status: "placed"; number: string; total: number }
  | { status: "unavailable"; name: string; stock: number }
  | { status: "missing" }
  | { status: "price-changed"; prices: Record<string, number> };

type Reservation = { slug: string; quantity: number };

const roundMoney = (value: number) => Math.round(value * 100) / 100;

const returnStock = (reservations: Reservation[]) =>
  Promise.all(
    reservations.map(({ slug, quantity }) =>
      ProductModel.updateOne({ slug }, { $inc: { stock: quantity } }),
    ),
  );

const findPlacedOrder = async (checkoutId: string): Promise<PlaceOrderResult | null> => {
  const order = await OrderModel.findOne({ checkoutId }).select("number total").lean();
  return order && { status: "placed", number: order.number, total: order.total };
};

/** Prices come from the database, and stock is reserved before the order is saved. */
export async function placeOrder(
  input: CheckoutInput,
  userId?: string,
): Promise<PlaceOrderResult> {
  await connectDB();

  // Sending the same checkout again returns the first order instead of creating another.
  const existing = await findPlacedOrder(input.checkoutId);
  if (existing) return existing;

  const quantities = new Map<string, number>();
  for (const { productId, quantity } of input.items) {
    quantities.set(productId, (quantities.get(productId) ?? 0) + quantity);
  }

  const products = await ProductModel.find({ slug: { $in: [...quantities.keys()] } }).lean();
  const productsById = new Map(products.map((product) => [product.slug, product]));
  if (productsById.size !== quantities.size) return { status: "missing" };

  const items = input.items.map((item) => {
    const { name, price } = productsById.get(item.productId)!;
    return { ...item, name, price };
  });
  const subtotal = roundMoney(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );
  const total = roundMoney(subtotal + SHIPPING_COST);
  if (total !== roundMoney(input.expectedTotal)) {
    return {
      status: "price-changed",
      prices: Object.fromEntries(products.map(({ slug, price }) => [slug, price])),
    };
  }

  const reserved: Reservation[] = [];
  try {
    for (const [slug, quantity] of quantities) {
      // The stock condition is part of the update, so two customers cannot buy the last item.
      const { modifiedCount } = await ProductModel.updateOne(
        { slug, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
      );
      if (modifiedCount === 0) {
        await returnStock(reserved);
        const current = await ProductModel.findOne({ slug }).select("name stock").lean();
        return current
          ? { status: "unavailable", name: current.name, stock: current.stock }
          : { status: "missing" };
      }
      reserved.push({ slug, quantity });
    }

    const number = `ORD-${randomBytes(5).toString("hex").toUpperCase()}`;
    await OrderModel.create({
      number,
      checkoutId: input.checkoutId,
      userId,
      customer: input.customer,
      address: input.address,
      items,
      subtotal,
      shipping: SHIPPING_COST,
      total,
    });
    return { status: "placed", number, total };
  } catch (error) {
    await returnStock(reserved);
    const placed = await findPlacedOrder(input.checkoutId);
    if (placed) return placed;
    throw error;
  }
}

export type OrderSummary = Pick<
  OrderDocument,
  "number" | "subtotal" | "shipping" | "total" | "status"
> & {
  customer: CheckoutInput["customer"];
  address: CheckoutInput["address"];
  items: { name: string; size: string; price: number; quantity: number }[];
  createdAt: string;
};

export async function listOrders(): Promise<OrderSummary[]> {
  await connectDB();
  const orders = await OrderModel.find().sort({ createdAt: -1 }).limit(500).lean();
  return orders.map((order) => ({
    number: order.number,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    status: order.status,
    customer: { ...order.customer! },
    address: { ...order.address! },
    items: order.items.map(({ name, size, price, quantity }) => ({ name, size, price, quantity })),
    createdAt: order.createdAt.toISOString(),
  }));
}

/** Returns false when the order is missing or already completed or cancelled. */
export async function setOrderStatus(number: string, status: OrderStatus) {
  await connectDB();
  const order = await OrderModel.findOneAndUpdate(
    { number, status: { $nin: [...finalOrderStatuses] } },
    { $set: { status } },
    { runValidators: true },
  ).lean();
  if (!order) return false;

  if (status === "Cancelled") {
    await returnStock(
      order.items.map(({ productId, quantity }) => ({ slug: productId, quantity })),
    );
  }
  return true;
}
