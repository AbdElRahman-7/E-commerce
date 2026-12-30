import type { CatalogProduct } from "../constants/catalog";

/** Shape used by the shared product card. */
export const toCardProduct = (product: CatalogProduct) => ({
  id: product.id,
  title: product.name,
  categories: product.type,
  price: product.price,
  img: product.img,
  variants: product.extraColors,
});
