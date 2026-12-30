import assert from "node:assert/strict";
import { test } from "node:test";
import { parsePersistedStore } from "../src/store/persistence.ts";

const product = { id: "shirt", name: "Shirt", price: 50, imageUrl: "/home.jpg" };
const item = { key: "shirt|M|#000", product, size: "M", color: "#000", quantity: 2 };
const empty = { cart: [], wishlist: [] };

test("restores a saved cart and wishlist", () => {
  const data = { cart: [item], wishlist: [product] };
  assert.deepEqual(parsePersistedStore(JSON.stringify(data)), data);
});

test("missing or broken data becomes an empty store", () => {
  for (const raw of [null, "", "not json", "null", "[]", '{"cart":5}']) {
    assert.deepEqual(parsePersistedStore(raw), empty);
  }
});

test("drops malformed items and keeps valid ones", () => {
  const raw = JSON.stringify({ cart: [item, { ...item, quantity: -1 }, { size: "M" }] });
  assert.deepEqual(parsePersistedStore(raw).cart, [item]);
});
