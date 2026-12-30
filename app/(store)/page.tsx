import AdminPages from "@/features/admin/products/pages/AdminPages";
import { getStorefrontProducts } from "@/server/product.repository";

export default async function Page() {
  return <AdminPages products={await getStorefrontProducts()} />;
}
