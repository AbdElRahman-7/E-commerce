import {
  MAX_ITEM_QUANTITY,
  shippingCountries,
  type CountryCode,
} from "../shared/constants/orders.ts";

export interface OrderItemInput {
  productId: string;
  size: string;
  color: string;
  quantity: number;
}

export interface CheckoutInput {
  checkoutId: string;
  customer: { name: string; email: string; phone: string };
  address: {
    country: CountryCode;
    region: string;
    city: string;
    street: string;
    postalCode: string;
  };
  items: OrderItemInput[];
  /** The total the customer saw. The order is refused when it no longer matches. */
  expectedTotal: number;
}

type CheckoutResult =
  | { success: true; data: CheckoutInput }
  | { success: false; error: string };

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.length > 0 && value.length <= max;

/** Prices sent by the browser are ignored on purpose. They always come from the database. */
function parseItems(raw: string): OrderItemInput[] | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(data) || data.length === 0 || data.length > 50) return null;

  const items: OrderItemInput[] = [];
  for (const value of data) {
    if (typeof value !== "object" || value === null) return null;
    const { productId, size, color, quantity } = value as Record<string, unknown>;
    if (!isText(productId, 200) || !isText(size, 20) || !isText(color, 40)) return null;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1) return null;
    items.push({ productId, size, color, quantity });
  }
  return items;
}

export function parseCheckoutForm(formData: FormData): CheckoutResult {
  const text = (field: string) => String(formData.get(field) ?? "").trim();
  const fail = (error: string): CheckoutResult => ({ success: false, error });

  const firstName = text("firstName");
  const lastName = text("lastName");
  const email = text("email").toLowerCase();
  const phone = text("phone").replace(/[\s()-]/g, "");
  const country = text("country");
  const region = text("region");
  const city = text("city");
  const street = text("street");
  const postalCode = text("postalCode");
  const checkoutId = text("checkoutId");
  const expectedTotal = Number(text("expectedTotal") || NaN);
  const items = parseItems(text("items"));

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return fail("Enter a valid email address.");
  }
  if (!/^\+?\d{7,15}$/.test(phone)) return fail("Enter a valid phone number.");
  if (!isText(firstName, 60) || !isText(lastName, 60)) return fail("Enter your first and last name.");
  if (!Object.hasOwn(shippingCountries, country)) return fail("Choose a country.");
  if (!isText(street, 200)) return fail("Enter an address of up to 200 characters.");
  if (!isText(city, 80)) return fail("Enter your city.");
  if (region.length > 80) return fail("Enter a state or region of up to 80 characters.");
  if (postalCode.length > 20) return fail("Enter a postal code of up to 20 characters.");
  if (!items) return fail("Your cart is empty or has an item that cannot be ordered.");
  if (items.some((item) => item.quantity > MAX_ITEM_QUANTITY)) {
    return fail(`You can order up to ${MAX_ITEM_QUANTITY} of each item.`);
  }
  if (!/^[\w-]{16,64}$/.test(checkoutId) || !Number.isFinite(expectedTotal)) {
    return fail("The order could not be read. Refresh the page and try again.");
  }

  return {
    success: true,
    data: {
      checkoutId,
      customer: { name: `${firstName} ${lastName}`, email, phone },
      address: { country: country as CountryCode, region, city, street, postalCode },
      items,
      expectedTotal,
    },
  };
}
