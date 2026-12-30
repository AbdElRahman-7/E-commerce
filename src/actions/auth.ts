"use server";

import bcrypt from "bcrypt";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, deleteSession } from "@/lib/session";

const mockUser = {
  id: "1",
  email: "test@test.com",
  passwordHash: "$2b$10$hpkJRwgBpL.8Kf6/fa15quIGjmndQLZWerXkcgmAZudUKr8BbNZr2",
};

export async function login(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "").trim();

  // Always compare the hash and return one message, so a response never reveals which emails exist.
  const isPasswordValid = await bcrypt.compare(password, mockUser.passwordHash);

  if (email !== mockUser.email || !isPasswordValid) {
    return { error: "Email or password is incorrect." };
  }

  await createSession(mockUser.id);
  redirect("/dashboard");
}

export async function register(_prevState: unknown, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password || !name) {
    return { error: "Please enter all the data." };
  }

  if (password.length < 6) {
    return { error: "The password must be at least 6 characters long." };
  }

  return { error: "Account registration is not available in this demo yet." };
}

export async function logout() {
  await deleteSession();

  revalidatePath("/", "layout");

  redirect("/login");
}
