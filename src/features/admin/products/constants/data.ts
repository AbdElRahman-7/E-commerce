import { catalog } from "./catalog";

export const itemData = [
  {
    img: "/home.jpg",
    title: "white",
  },
  {
    img: "/home2.jpg",
    title: "black",
  },
];

export const productsData = catalog;

export const newProducts = catalog
  .filter((product) => product.tags.includes("new"))
  .map(({ id, name, type, price, img }) => ({
    id,
    title: name,
    categories: type,
    price,
    img,
  }));

export const categories = [
  "NEW",
  "SHIRTS",
  "POLO SHIRTS",
  "SHORTS",
  "BEST SELLERS",
  "T-SHIRTS",
  "JEANS",
  "JACKETS",
];
export const gallery =[
    {
    img: "/face1.jpg",
    title: "white",
  },
  {
    img: "/face2.jpg",
    title: "black",
  },
    {
    img: "/face3.jpg",
    title: "white",
  },
  {
    img: "/face4.jpg",
    title: "black",
  },
  
];