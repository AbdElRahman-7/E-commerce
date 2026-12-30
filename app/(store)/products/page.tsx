import ProductsAdmin from "@/features/admin/products/components/ProductsPage";
import { getStorefrontProducts } from "@/server/product.repository";

export default async function ProductsPage() {
  return <ProductsAdmin products={await getStorefrontProducts()} />;
}
