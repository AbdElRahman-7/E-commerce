import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { SHIPPING_COST } from "../shared/constants/orders.ts";
import type { Product } from "./wishlistSlice";

export interface CartItem {
  /** Identifies one line: the same product in another size or color is a separate line. */
  key: string;
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

type AddToCartPayload = Pick<CartItem, "product" | "size" | "color">;

const initialState: CartState = {
  items: [],
};

export const getCartItemKey = (productId: string, size: string, color: string) =>
  [productId, size, color].join("|");

export function getCartTotals(items: CartItem[]) {
  const subtotal = items.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );
  const shipping = subtotal > 0 ? SHIPPING_COST : 0;

  return { subtotal, shipping, total: subtotal + shipping };
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
    addToCart: (state, action: PayloadAction<AddToCartPayload>) => {
      const { product, size, color } = action.payload;
      const key = getCartItemKey(product.id, size, color);
      const existingItem = state.items.find((item) => item.key === key);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ key, product, size, color, quantity: 1 });
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.key !== action.payload);
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ key: string; quantity: number }>,
    ) => {
      const item = state.items.find((item) => item.key === action.payload.key);
      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity;
      }
    },
    updatePrices: (state, action: PayloadAction<Record<string, number>>) => {
      for (const { product } of state.items) {
        product.price = action.payload[product.id] ?? product.price;
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const {
  hydrateCart,
  addToCart,
  removeFromCart,
  updateQuantity,
  updatePrices,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;
