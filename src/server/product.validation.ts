export const productTags = [
  "men",
  "women",
  "kids",
  "new",
  "best-sellers",
  "shirts",
  "polo-shirts",
  "t-shirts",
  "shorts",
  "jeans",
  "jackets",
] as const;

export interface ProductInput {
  name: string;
  type: string;
  price: number;
  stock: number;
  img: string;
  tags: string[];
}

type ValidationResult =
  | { success: true; data: ProductInput }
  | { success: false; error: string };

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "product";

/** next/image only loads local files and the hosts allowed in next.config.ts. */
function isAllowedImage(value: string) {
  if (/^\/(?!\/)[\w./-]+$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "images.unsplash.com";
  } catch {
    return false;
  }
}

export function parseProductForm(formData: FormData): ValidationResult {
  const text = (field: string) => String(formData.get(field) ?? "").trim();
  const fail = (error: string): ValidationResult => ({ success: false, error });

  const name = text("name");
  const type = text("type");
  const img = text("img");
  const price = Number(text("price") || NaN);
  const stock = Number(text("stock") || NaN);
  const allowedTags = new Set<string>(productTags);
  // A multiple select submits its choices as one comma-separated value.
  const submittedTags = formData.getAll("tags").flatMap((value) => String(value).split(","));
  const tags = [...new Set(submittedTags)].filter((tag) => allowedTags.has(tag));

  if (!name || name.length > 120) return fail("Enter a name of up to 120 characters.");
  if (!type || type.length > 60) return fail("Enter a type of up to 60 characters.");
  if (!Number.isFinite(price) || price <= 0 || price > 100000) {
    return fail("Enter a price between 0.01 and 100,000.");
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 1000000) {
    return fail("Enter the stock as a whole number, 0 or more.");
  }
  if (!isAllowedImage(img)) {
    return fail("Use an image path such as /home.jpg or an images.unsplash.com link.");
  }

  return {
    success: true,
    data: { name, type, price: Math.round(price * 100) / 100, stock, img, tags },
  };
}
