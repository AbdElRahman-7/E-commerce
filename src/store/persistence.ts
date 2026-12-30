import type { CartItem } from "./cartSlice";
import type { Product } from "./wishlistSlice";

const STORAGE_KEY = "storefront";

export interface PersistedStore {
  cart: CartItem[];
  wishlist: Product[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isProduct = (value: unknown): value is Product =>
  isRecord(value) &&
  typeof value.id === "string" &&
  typeof value.name === "string" &&
  typeof value.price === "number" &&
  typeof value.imageUrl === "string";

const isCartItem = (value: unknown): value is CartItem =>
  isRecord(value) &&
  isProduct(value.product) &&
  typeof value.key === "string" &&
  typeof value.size === "string" &&
  typeof value.color === "string" &&
  Number.isInteger(value.quantity) &&
  Number(value.quantity) > 0;

/** Reads saved data defensively: anything malformed is dropped instead of crashing the page. */
export function parsePersistedStore(raw: string | null): PersistedStore {
  const empty: PersistedStore = { cart: [], wishlist: [] };
  if (!raw) return empty;

  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data)) return empty;

    return {
      cart: Array.isArray(data.cart) ? data.cart.filter(isCartItem) : [],
      wishlist: Array.isArray(data.wishlist)
        ? data.wishlist.filter(isProduct)
        : [],
    };
  } catch {
    return empty;
  }
}

export function loadStore(): PersistedStore {
  try {
    return parsePersistedStore(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return parsePersistedStore(null);
  }
}

export function saveStore(data: PersistedStore) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage can be full or blocked. The cart still works for this visit.
  }
}
