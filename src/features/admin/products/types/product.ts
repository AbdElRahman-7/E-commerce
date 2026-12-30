interface Product {
  id: string;
  title: string;
  categories: string;
  price: number;
  img: string;
  variants?: number;
  description?: string;
  colors?: { label: string; hex: string }[];
  sizes?: string[];
  images?: string[];
}

export interface Props {
  product: Product;
}
