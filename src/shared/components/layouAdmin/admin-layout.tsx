import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import AdminWrapper from "./AdminWrapper";

/** The storefront is public. The session only decides which account links to show. */
export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const session = await decrypt(cookieStore.get("session")?.value);

  return (
    <AdminWrapper
      isAuthenticated={Boolean(session?.userId)}
      isAdmin={session?.role === "admin"}
    >
      {children}
    </AdminWrapper>
  );
}
