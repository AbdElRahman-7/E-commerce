import assert from "node:assert/strict";
import { test } from "node:test";
import { catalog } from "../src/features/admin/products/constants/catalog.ts";
import {
  filterProducts,
  toCategorySlug,
} from "../src/features/admin/products/utils/filterProducts.ts";

test("product ids are unique", () => {
  assert.equal(new Set(catalog.map((product) => product.id)).size, catalog.length);
});

test("every category link in the storefront returns products", () => {
  const labels = [
    "MEN", "WOMEN", "KIDS", "NEW", "SHIRTS", "POLO SHIRTS", "SHORTS",
    "BEST SELLERS", "T-SHIRTS", "JEANS", "JACKETS",
  ];
  for (const label of labels) {
    assert.ok(filterProducts(catalog, toCategorySlug(label), "").length > 0, label);
  }
});

test("no filter returns the whole catalog", () => {
  assert.equal(filterProducts(catalog, null, "  ").length, catalog.length);
});

test("search ignores case and applies inside the chosen category", () => {
  const results = filterProducts(catalog, "kids", "JACKET");
  assert.deepEqual(
    results.map((product) => product.id),
    ["kids-zip-jacket"],
  );
});

test("an unknown category returns nothing", () => {
  assert.equal(filterProducts(catalog, "unknown", "").length, 0);
});
