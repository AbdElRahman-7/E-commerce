import type { CatalogProduct } from "../constants/catalog";

/** Turns a label such as "POLO SHIRTS" into the slug used in product tags. */
export function toCategorySlug(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, "-");
}

export function filterProducts(
  products: CatalogProduct[],
  category: string | null,
  searchQuery: string,
) {
  const slug = category ? toCategorySlug(category) : "";
  const query = searchQuery.trim().toLowerCase();

  return products.filter((product) => {
    const matchesCategory = !slug || product.tags.includes(slug);
    const matchesSearch =
      !query ||
      product.name.toLowerCase().includes(query) ||
      product.type.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
}
