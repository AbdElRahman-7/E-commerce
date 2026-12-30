"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/admin";
import {
  addSampleProducts,
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/server/product.repository";
import { parseProductForm } from "@/server/product.validation";

export type ProductActionState = { error?: string; success?: boolean } | null;

const NOT_ALLOWED = { error: "You need an admin account to change products." };
const NOT_FOUND = { error: "This product no longer exists. Refresh the page." };

async function runAsAdmin(
  change: () => Promise<ProductActionState>,
): Promise<ProductActionState> {
  try {
    if (!(await isAdmin())) return NOT_ALLOWED;
    const result = await change();
    if (result?.success) revalidatePath("/", "layout");
    return result;
  } catch (error) {
    console.error("Product change failed:", error);
    return { error: "The change could not be saved. Try again." };
  }
}

export async function saveProductAction(
  id: string | null,
  _previousState: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  return runAsAdmin(async () => {
    const parsed = parseProductForm(formData);
    if (!parsed.success) return { error: parsed.error };

    if (id === null) {
      await createProduct(parsed.data);
      return { success: true };
    }
    return (await updateProduct(String(id), parsed.data)) ? { success: true } : NOT_FOUND;
  });
}

export async function deleteProductAction(id: string): Promise<ProductActionState> {
  return runAsAdmin(async () =>
    (await deleteProduct(String(id))) ? { success: true } : NOT_FOUND,
  );
}

export async function addSampleProductsAction(): Promise<ProductActionState> {
  return runAsAdmin(async () => {
    await addSampleProducts();
    return { success: true };
  });
}
