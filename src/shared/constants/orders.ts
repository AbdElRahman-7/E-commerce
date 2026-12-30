export const SHIPPING_COST = 10;
export const MAX_ITEM_QUANTITY = 20;

export const orderStatuses = ["Processing", "Shipped", "Completed", "Cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

/** Orders with these statuses can no longer change. */
export const finalOrderStatuses: readonly OrderStatus[] = ["Completed", "Cancelled"];

export const shippingCountries = {
  EG: "Egypt",
  SA: "Saudi Arabia",
  AE: "UAE",
} as const;
export type CountryCode = keyof typeof shippingCountries;
