export interface CardProductsProps {
  product: {
    id: string;
    img: string;
    title: string;
    categories?: string;
    variants?: number;
    price: number;
  };
}