import "server-only";
import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { getUserRole } from "@/server/user.repository";

/** Reads the role from the database, so removing admin access works before the session expires. */
export async function isAdmin() {
  const session = await decrypt((await cookies()).get("session")?.value);
  if (typeof session?.userId !== "string") return false;
  return (await getUserRole(session.userId)) === "admin";
}
