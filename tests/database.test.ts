import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import mongoose from "mongoose";

const uri = process.env.TEST_MONGODB_URI;

describe("database", { skip: uri ? false : "TEST_MONGODB_URI is not set" }, () => {
  let products: typeof import("../src/server/product.repository.ts");
  let users: typeof import("../src/server/user.repository.ts");
  const input = { name: "Linen Shirt", type: "Shirt", price: 50, stock: 3, img: "/home.jpg", tags: ["men"] };

  before(async () => {
    process.env.MONGODB_URI = uri;
    process.env.MONGODB_DB = "ecommerce_test";
    products = await import("../src/server/product.repository.ts");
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
});
