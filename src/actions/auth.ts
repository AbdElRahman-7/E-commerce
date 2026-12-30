"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createSession, deleteSession } from "@/lib/session";
import { isDatabaseConfigured } from "@/lib/mongodb";
import {
  createUser,
  verifyCredentials,
  type AuthenticatedUser,
} from "@/server/user.repository";
import { normalizeEmail, parseRegistrationForm } from "@/server/user.validation";

type AuthState = { error: string } | null;

const UNAVAILABLE = { error: "Accounts are unavailable right now. Try again later." };

async function startSession(user: AuthenticatedUser) {
  await createSession(user.id, user.role);
  redirect(user.role === "admin" ? "/dashboard" : "/");
}

export async function login(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  if (!isDatabaseConfigured()) return UNAVAILABLE;

  let user: AuthenticatedUser | null;
  try {
    user = await verifyCredentials(
      normalizeEmail(formData.get("email")),
      String(formData.get("password") ?? ""),
    );
  } catch (error) {
    console.error("Login failed:", error);
    return UNAVAILABLE;
  }

  // One message for both cases, so a response never reveals which emails exist.
  if (!user) return { error: "Email or password is incorrect." };

  await startSession(user);
  return null;
}

export async function register(_prevState: AuthState, formData: FormData): Promise<AuthState> {
  if (!isDatabaseConfigured()) return UNAVAILABLE;

  const parsed = parseRegistrationForm(formData);
  if (!parsed.success) return { error: parsed.error };

  let user: AuthenticatedUser | null;
  try {
    user = await createUser(parsed.data);
  } catch (error) {
    console.error("Registration failed:", error);
    return UNAVAILABLE;
  }

  if (!user) return { error: "An account with this email already exists." };

  await startSession(user);
  return null;
}

export async function logout() {
  await deleteSession();

  revalidatePath("/", "layout");

  redirect("/login");
}
