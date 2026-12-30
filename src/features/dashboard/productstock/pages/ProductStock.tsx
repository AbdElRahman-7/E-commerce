import { Alert } from "@mui/material";
import type { CatalogProduct } from "@/features/admin/products/constants/catalog";
import { listProducts } from "@/server/product.repository";
import ProductTable from "../components/ProductTable";

const ProductStock = async () => {
  let products: CatalogProduct[];

  try {
    products = await listProducts();
  } catch (error) {
    console.error("Could not load product stock:", error);
    return (
      <Alert severity="error">
        Products could not be loaded. Check the database connection and refresh the page.
      </Alert>
    );
  }

  return <ProductTable products={products} />;
};

export default ProductStock;
