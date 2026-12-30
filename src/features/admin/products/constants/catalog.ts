export interface CatalogProduct {
  id: string;
  name: string;
  type: string;
  price: number;
  stock: number;
  img: string;
  /** Slugs used by the category links and filter chips, for example "men" or "t-shirts". */
  tags: string[];
  colorCode?: string;
  extraColors?: number;
}

/** Single source of truth for the storefront's sample products. */
export const catalog: CatalogProduct[] = [
  {
    id: "basic-slim-fit-t-shirt",
    name: "Basic Slim Fit T-Shirt",
    type: "Cotton T-Shirt",
    price: 99,
    stock: 40,
    img: "/home.jpg",
    tags: ["men", "new", "t-shirts", "best-sellers"],
    colorCode: "#F5F5DC",
    extraColors: 5,
  },
  {
    id: "basic-heavy-weight-t-shirt",
    name: "Basic Heavy Weight T-Shirt",
    type: "Crewneck T-Shirt",
    price: 119,
    stock: 25,
    img: "/home2.jpg",
    tags: ["men", "t-shirts", "best-sellers"],
    colorCode: "#222222",
    extraColors: 6,
  },
  {
    id: "embroidered-seersucker-shirt",
    name: "Embroidered Seersucker Shirt",
    type: "Shirt",
    price: 149,
    stock: 18,
    img: "/home.jpg",
    tags: ["women", "new", "shirts"],
    colorCode: "#F5F5DC",
    extraColors: 2,
  },
  {
    id: "blurred-print-t-shirt",
    name: "Blurred Print T-Shirt",
    type: "Henley T-Shirt",
    price: 109,
    stock: 30,
    img: "/home2.jpg",
    tags: ["women", "new", "t-shirts"],
    colorCode: "#222222",
    extraColors: 3,
  },
  {
    id: "full-sleeve-zipper",
    name: "Full Sleeve Zipper",
    type: "Jacket",
    price: 199,
    stock: 12,
    img: "/home2.jpg",
    tags: ["men", "new", "jackets"],
    colorCode: "#222222",
  },
  {
    id: "classic-pique-polo",
    name: "Classic Pique Polo",
    type: "Polo Shirt",
    price: 129,
    stock: 22,
    img: "/home.jpg",
    tags: ["men", "polo-shirts", "best-sellers"],
    colorCode: "#F5F5DC",
    extraColors: 4,
  },
  {
    id: "straight-leg-jeans",
    name: "Straight Leg Jeans",
    type: "Jeans",
    price: 179,
    stock: 16,
    img: "/home2.jpg",
    tags: ["women", "jeans"],
    colorCode: "#222222",
    extraColors: 1,
  },
  {
    id: "relaxed-cotton-shorts",
    name: "Relaxed Cotton Shorts",
    type: "Shorts",
    price: 89,
    stock: 28,
    img: "/home.jpg",
    tags: ["women", "shorts"],
    colorCode: "#F5F5DC",
    extraColors: 2,
  },
  {
    id: "kids-graphic-t-shirt",
    name: "Kids Graphic T-Shirt",
    type: "Cotton T-Shirt",
    price: 59,
    stock: 35,
    img: "/home.jpg",
    tags: ["kids", "new", "t-shirts"],
    colorCode: "#F5F5DC",
    extraColors: 3,
  },
  {
    id: "kids-zip-jacket",
    name: "Kids Zip Jacket",
    type: "Jacket",
    price: 99,
    stock: 14,
    img: "/home2.jpg",
    tags: ["kids", "jackets"],
    colorCode: "#222222",
  },
];
