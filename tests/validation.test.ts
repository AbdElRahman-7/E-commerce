import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCheckoutForm } from "../src/server/order.validation.ts";
import { parseProductForm, slugify } from "../src/server/product.validation.ts";
import { parseRegistrationForm } from "../src/server/user.validation.ts";

const form = (values: Record<string, string | string[]>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    for (const item of [value].flat()) data.append(key, item);
  }
  return data;
};
const product = { name: " Linen Shirt ", type: "Shirt", price: "49.999", stock: "3", img: "/home.jpg" };

test("a valid product is trimmed, rounded, and keeps only known tags", () => {
  const result = parseProductForm(form({ ...product, tags: ["men", "men", "hacked"] }));
  assert.deepEqual(result, {
    success: true,
    data: { name: "Linen Shirt", type: "Shirt", price: 50, stock: 3, img: "/home.jpg", tags: ["men"] },
  });
});

test("categories from a multiple select are all kept", () => {
  const result = parseProductForm(form({ ...product, tags: "men,new,shirts" }));
  assert.ok(result.success);
  assert.deepEqual(result.data.tags, ["men", "new", "shirts"]);
});

test("invalid products are rejected", () => {
  const cases = [
    { name: " " }, { price: "0" }, { price: "abc" }, { price: "" }, { stock: "-1" },
    { stock: "1.5" }, { stock: "" }, { img: "//evil.test/a.jpg" },
    { img: "https://evil.test/a.jpg" }, { img: "javascript:alert(1)" },
  ];
  for (const change of cases) {
    assert.equal(parseProductForm(form({ ...product, ...change })).success, false, JSON.stringify(change));
  }
});

test("slugs are safe for addresses", () => {
  assert.equal(slugify("  Café T-Shirt / 2X! "), "cafe-t-shirt-2x");
  assert.equal(slugify("قميص"), "product");
});

test("registration normalizes the email and checks the password length", () => {
  const user = { name: "Sara", email: " Sara@Example.COM ", password: "long-enough" };
  const result = parseRegistrationForm(form(user));
  assert.ok(result.success);
  assert.equal(result.data.email, "sara@example.com");
  for (const change of [{ name: "" }, { email: "nope" }, { password: "short" }, { password: "x".repeat(73) }]) {
    assert.equal(parseRegistrationForm(form({ ...user, ...change })).success, false);
  }
});

test("checkout ignores prices from the browser and rejects bad details", () => {
  const item = { productId: "shirt", size: "M", color: "#000", quantity: 2 };
  const details = {
    email: " Sara@Example.com ", phone: "+20 100 000-0000", firstName: "Sara", lastName: "Ali",
    country: "EG", street: "1 Test Street", city: "Giza", checkoutId: "a".repeat(24),
    expectedTotal: "110", items: JSON.stringify([{ ...item, price: 1 }]),
  };
  const result = parseCheckoutForm(form(details));
  assert.ok(result.success);
  assert.deepEqual(result.data.items, [item]);
  assert.equal(result.data.customer.phone, "+201000000000");
  assert.equal(result.data.customer.email, "sara@example.com");

  const cases = [
    { email: "nope" }, { phone: "abc" }, { firstName: "" }, { country: "toString" }, { street: "" },
    { city: "" }, { items: "[]" }, { items: "not json" }, { checkoutId: "" }, { expectedTotal: "" },
    ...[0, -1, 1.5, 21, "2"].map((quantity) => ({ items: JSON.stringify([{ ...item, quantity }]) })),
  ];
  for (const change of cases) {
    assert.equal(parseCheckoutForm(form({ ...details, ...change })).success, false, JSON.stringify(change));
  }
});
