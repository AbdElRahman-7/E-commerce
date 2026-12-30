import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { CatalogProduct } from "../constants/catalog";
import { filterProducts } from "../utils/filterProducts";

export const useProductsFilter = (initialProducts: CatalogProduct[]) => {
  const searchParams = useSearchParams();
  const categoryFilter = searchParams.get("category");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(
    () => filterProducts(initialProducts, categoryFilter, searchQuery),
    [initialProducts, categoryFilter, searchQuery],
  );

  return {
    categoryFilter,
    searchQuery,
    setSearchQuery,
    filteredProducts,
  };
};
