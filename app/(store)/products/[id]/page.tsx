import { notFound } from "next/navigation";
import { catalog } from "@/features/admin/products/constants/catalog";
import SingleProductPage from "@/features/admin/products/components/SingleProductPage";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const product = catalog.find((item) => item.id === id);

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
