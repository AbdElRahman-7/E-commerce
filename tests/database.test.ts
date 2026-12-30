import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";

const uri = process.env.TEST_MONGODB_URI;

describe("database", { skip: uri ? false : "TEST_MONGODB_URI is not set" }, () => {
  let products: typeof import("../src/server/product.repository.ts");
  let orders: typeof import("../src/server/order.repository.ts");
  let users: typeof import("../src/server/user.repository.ts");
  const input = { name: "Linen Shirt", type: "Shirt", price: 50, stock: 3, img: "/home.jpg", tags: ["men"] };

  before(async () => {
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB = "ecommerce_test";
    products = await import("../src/server/product.repository.ts");
    orders = await import("../src/server/order.repository.ts");
    users = await import("../src/server/user.repository.ts");
    const { connectDB } = await import("../src/lib/mongodb.ts");
    await connectDB();
    await mongoose.connection.dropDatabase();
    await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  test("sample products are added once", async () => {
    const added = await products.addSampleProducts();
    assert.ok(added > 0);
    assert.equal(await products.addSampleProducts(), 0);
    assert.equal((await products.listProducts()).length, added);
  });

  test("products can be created, updated, and deleted", async () => {
    const id = await products.createProduct(input);
    assert.equal(id, "linen-shirt");
    assert.equal(await products.createProduct(input), "linen-shirt-2");

    assert.equal(await products.updateProduct(id, { ...input, price: 75 }), true);
    assert.equal((await products.getStorefrontProduct(id))?.price, 75);

    assert.equal(await products.deleteProduct(id), true);
    assert.equal(await products.getStorefrontProduct(id), null);
    assert.equal(await products.deleteProduct(id), false);
    assert.equal(await products.updateProduct(id, input), false);
  });

  test("accounts start as customers and emails are unique", async () => {
    const registration = { name: "Sara", email: "sara@example.com", password: "long-enough" };
    const created = await users.createUser(registration);
    assert.equal(created?.role, "customer");
    assert.equal(await users.createUser(registration), null);

    assert.deepEqual(await users.verifyCredentials("sara@example.com", "long-enough"), created);
    assert.equal(await users.verifyCredentials("sara@example.com", "wrong-password"), null);
    assert.equal(await users.verifyCredentials("nobody@example.com", "long-enough"), null);

    assert.equal(await users.getUserRole(created!.id), "customer");
    assert.equal(await users.getUserRole("not-an-id"), null);
  });

  const checkout = (productId: string, quantity: number, price: number) => ({
    checkoutId: crypto.randomUUID(),
    customer: { name: "Sara Ali", email: "sara@example.com", phone: "+201000000000" },
    address: { country: "EG" as const, region: "", city: "Giza", street: "1 Test Street", postalCode: "" },
    items: [{ productId, size: "M", color: "#000", quantity }],
    expectedTotal: price * quantity + 10,
  });
  const stockOf = async (id: string) => (await products.getStorefrontProduct(id))?.stock;

  test("an order uses database prices, takes stock once, and can be repeated safely", async () => {
    const id = await products.createProduct({ ...input, name: "Order Shirt", stock: 5 });
    const request = checkout(id, 2, input.price);

    const stale = await orders.placeOrder({ ...request, expectedTotal: 1 });
    assert.deepEqual(stale, { status: "price-changed", prices: { [id]: input.price } });
    assert.equal(await stockOf(id), 5);

    const placed = await orders.placeOrder(request);
    assert.ok(placed.status === "placed");
    assert.equal(placed.total, 110);
    assert.deepEqual(await orders.placeOrder(request), placed);
    assert.equal(await stockOf(id), 3);

    const saved = (await orders.listOrders()).find((order) => order.number === placed.number);
    assert.equal(saved?.status, "Processing");
    assert.equal(saved?.items[0].price, input.price);
  });

  test("the last item cannot be sold twice", async () => {
    const id = await products.createProduct({ ...input, name: "Last Shirt", stock: 1 });
    const results = await Promise.all(
      Array.from({ length: 5 }, () => orders.placeOrder(checkout(id, 1, input.price))),
    );
    assert.equal(results.filter(({ status }) => status === "placed").length, 1);
    assert.equal(results.filter(({ status }) => status === "unavailable").length, 4);
    assert.equal(await stockOf(id), 0);
  });

  test("a refused order returns the stock it had reserved", async () => {
    const available = await products.createProduct({ ...input, name: "Available Shirt", stock: 5 });
    const soldOut = await products.createProduct({ ...input, name: "Sold Out Shirt", stock: 0 });
    const request = checkout(available, 1, input.price);
    request.items.push({ ...request.items[0], productId: soldOut });
    request.expectedTotal = input.price * 2 + 10;

    const result = await orders.placeOrder(request);
    assert.deepEqual(result, { status: "unavailable", name: "Sold Out Shirt", stock: 0 });
    assert.equal(await stockOf(available), 5);

    request.items[1].productId = "not-a-product";
    assert.deepEqual(await orders.placeOrder(request), { status: "missing" });
  });

  test("cancelling returns the stock once and closes the order", async () => {
    const id = await products.createProduct({ ...input, name: "Cancelled Shirt", stock: 4 });
    const placed = await orders.placeOrder(checkout(id, 3, input.price));
    assert.ok(placed.status === "placed");

    assert.equal(await orders.setOrderStatus(placed.number, "Shipped"), true);
    assert.equal(await stockOf(id), 1);
    assert.equal(await orders.setOrderStatus(placed.number, "Cancelled"), true);
    assert.equal(await orders.setOrderStatus(placed.number, "Cancelled"), false);
    assert.equal(await stockOf(id), 4);
  });
});
