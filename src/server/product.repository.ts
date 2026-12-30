import {
  catalog,
  type CatalogProduct,
} from "../features/admin/products/constants/catalog.ts";
import { connectDB, isDatabaseConfigured } from "../lib/mongodb.ts";
import { ProductModel, type ProductDocument } from "./product.model.ts";
import { slugify, type ProductInput } from "./product.validation.ts";

const toCatalogProduct = (product: ProductDocument): CatalogProduct => ({
  id: product.slug,
  name: product.name,
  type: product.type,
  price: product.price,
  stock: product.stock,
  img: product.img,
  tags: [...product.tags],
  colorCode: product.colorCode ?? undefined,
  extraColors: product.extraColors ?? undefined,
});

/** Products straight from the database. Used by the dashboard, where stale data would mislead. */
export async function listProducts() {
  await connectDB();
  const products = await ProductModel.find().sort({ createdAt: 1, _id: 1 }).lean();
  return products.map(toCatalogProduct);
}

/**
 * Products for the storefront. Sample products are shown when no database is
 * configured or it cannot be reached, so visitors never see a broken shop.
 */
export async function getStorefrontProducts() {
  if (!isDatabaseConfigured()) return catalog;

  try {
    return await listProducts();
  } catch (error) {
    console.error("Could not load products from the database:", error);
    return catalog;
  }
}

export async function getStorefrontProduct(id: string) {
  const products = await getStorefrontProducts();
  return products.find((product) => product.id === id) ?? null;
}

const isDuplicateKeyError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: unknown }).code === 11000;

export async function createProduct(input: ProductInput) {
  await connectDB();
  const base = slugify(input.name);

  for (let attempt = 1; attempt <= 20; attempt += 1) {
    const slug = attempt === 1 ? base : `${base}-${attempt}`;
    try {
      await ProductModel.create({ ...input, slug });
      return slug;
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }

  throw new Error("Could not create a unique product address.");
}

/** Returns false when the product no longer exists. */
export async function updateProduct(id: string, input: ProductInput) {
  await connectDB();
  const result = await ProductModel.updateOne(
    { slug: id },
    { $set: input },
    { runValidators: true },
  );
  return result.matchedCount === 1;
}

/** Returns false when the product no longer exists. */
export async function deleteProduct(id: string) {
  await connectDB();
  const result = await ProductModel.deleteOne({ slug: id });
  return result.deletedCount === 1;
}

/** Adds the sample products to an empty shop. Returns how many were added. */
export async function addSampleProducts() {
  await connectDB();
  if (await ProductModel.exists({})) return 0;

  await ProductModel.insertMany(
    catalog.map(({ id, ...product }) => ({ ...product, slug: id })),
  );
  return catalog.length;
}
