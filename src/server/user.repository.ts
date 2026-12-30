import bcrypt from "bcrypt";
import { connectDB } from "../lib/mongodb.ts";
import { UserModel } from "./user.model.ts";
import type { RegistrationInput } from "./user.validation.ts";

export type UserRole = "customer" | "admin";
export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

const HASH_ROUNDS = 12;
// Compared when the email is unknown, so both cases take a similar time.
const placeholderHash = bcrypt.hash("placeholder-password", HASH_ROUNDS);

/** Returns null when the email is already registered. New users are always customers. */
export async function createUser({
  name,
  email,
  password,
}: RegistrationInput): Promise<AuthenticatedUser | null> {
  await connectDB();
  const passwordHash = await bcrypt.hash(password, HASH_ROUNDS);

  try {
    const user = await UserModel.create({
      name,
      email,
      passwordHash,
      role: "customer",
    });
    return { id: String(user._id), role: "customer" };
  } catch (error) {
    if ((error as { code?: unknown }).code === 11000) return null;
    throw error;
  }
}

export async function verifyCredentials(
  email: string,
  password: string,
): Promise<AuthenticatedUser | null> {
  await connectDB();
  const user = await UserModel.findOne({ email }).select("+passwordHash role").lean();
  const matches = await bcrypt.compare(
    password,
    user?.passwordHash ?? (await placeholderHash),
  );

  return user && matches ? { id: String(user._id), role: user.role } : null;
}

export async function getUserRole(id: string): Promise<UserRole | null> {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  await connectDB();
  const user = await UserModel.findById(id).select("role").lean();
  return user?.role ?? null;
}
