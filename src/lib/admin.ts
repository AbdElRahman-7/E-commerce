import "server-only";
import { getSessionUserId } from "@/lib/session";
import { getUserRole } from "@/server/user.repository";

/** Reads the role from the database, so removing admin access works before the session expires. */
export async function isAdmin() {
  const userId = await getSessionUserId();
  return userId !== undefined && (await getUserRole(userId)) === "admin";
}
