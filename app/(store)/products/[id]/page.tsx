import { notFound } from "next/navigation";
import SingleProductPage from "@/features/admin/products/components/SingleProductPage";
import { getStorefrontProduct } from "@/server/product.repository";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const product = await getStorefrontProduct(id);

  if (!product) {
    notFound();
  }

  return (
    <SingleProductPage
      product={{
        id: product.id,
        title: product.name,
        categories: product.type,
        price: product.price,
        img: product.img,
      }}
    />
  );
}
