import { catalog } from "./catalog";

export const collections = catalog.map((product) => ({
  id: product.id,
  title: product.name,
  categories: product.type,
  tags: product.tags,
  price: product.price,
  img: product.img,
  variants: product.extraColors,
}));
