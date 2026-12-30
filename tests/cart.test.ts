import assert from "node:assert/strict";
import { test } from "node:test";
import reducer, {
  addToCart,
  getCartItemKey,
  getCartTotals,
  removeFromCart,
  updateQuantity,
} from "../src/store/cartSlice.ts";

const product = { id: "shirt", name: "Shirt", price: 50, imageUrl: "/home.jpg" };
const medium = addToCart({ product, size: "M", color: "#000" });
const large = addToCart({ product, size: "L", color: "#000" });
const empty = { items: [] };

test("adding the same product, size, and color increases the quantity", () => {
  const state = reducer(reducer(empty, medium), medium);
  assert.equal(state.items.length, 1);
  assert.equal(state.items[0].quantity, 2);
});

test("a different size is a separate cart line", () => {
  const state = reducer(reducer(empty, medium), large);
  assert.deepEqual(
    state.items.map((item) => item.size),
    ["M", "L"],
  );
});

test("removing one size keeps the other", () => {
  const both = reducer(reducer(empty, medium), large);
  const state = reducer(both, removeFromCart(getCartItemKey("shirt", "M", "#000")));
  assert.deepEqual(
    state.items.map((item) => item.size),
    ["L"],
  );
});

test("quantity never drops below one", () => {
  const key = getCartItemKey("shirt", "M", "#000");
  const state = reducer(reducer(empty, medium), updateQuantity({ key, quantity: 0 }));
  assert.equal(state.items[0].quantity, 1);
});

test("totals include shipping only when the cart has items", () => {
  assert.deepEqual(getCartTotals([]), { subtotal: 0, shipping: 0, total: 0 });
  const { items } = reducer(reducer(empty, medium), medium);
  assert.deepEqual(getCartTotals(items), { subtotal: 100, shipping: 10, total: 110 });
});
