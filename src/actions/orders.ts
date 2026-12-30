"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import { isDatabaseConfigured } from "@/lib/mongodb";
import { getSessionUserId } from "@/lib/session";
import { placeOrder, setOrderStatus, type PlaceOrderResult } from "@/server/order.repository";
import { parseCheckoutForm } from "@/server/order.validation";
import { orderStatuses, type OrderStatus } from "@/shared/constants/orders";

export type CheckoutState = {
  error?: string;
  /** Current prices, sent when the cart shows old ones. */
  prices?: Record<string, number>;
  order?: { number: string; total: number };
} | null;

const UNAVAILABLE = { error: "Orders are unavailable right now. Try again later." };

export async function placeOrderAction(
  _previousState: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  if (!isDatabaseConfigured()) return UNAVAILABLE;

  const parsed = parseCheckoutForm(formData);
  if (!parsed.success) return { error: parsed.error };

  let result: PlaceOrderResult;
  try {
    result = await placeOrder(parsed.data, await getSessionUserId());
  } catch (error) {
    console.error("Order failed:", error);
    return UNAVAILABLE;
  }

  switch (result.status) {
    case "placed":
      revalidatePath("/", "layout");
      return { order: { number: result.number, total: result.total } };
    case "unavailable":
      return {
        error:
          result.stock > 0
            ? `Only ${result.stock} of ${result.name} left. Change the quantity in your cart.`
            : `${result.name} is sold out. Remove it from your cart to continue.`,
      };
    case "price-changed":
      return {
        error: "Some prices have changed. Check the new total, then place the order again.",
        prices: result.prices,
      };
    case "missing":
      return { error: "An item in your cart is no longer sold. Remove it to continue." };
  }
}

export async function setOrderStatusAction(
  number: string,
  status: OrderStatus,
): Promise<{ error?: string }> {
  try {
    if (!(await isAdmin())) return { error: "You need an admin account to change orders." };
    if (!orderStatuses.includes(status)) return { error: "Choose a valid status." };
    if (!(await setOrderStatus(String(number), status))) {
      return { error: "This order can no longer be changed. Refresh the page." };
    }
    revalidatePath("/", "layout");
    return {};
  } catch (error) {
    console.error("Order status change failed:", error);
    return { error: "The status could not be saved. Try again." };
  }
}
