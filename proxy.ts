import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "@/lib/session";

const publicRoutes = new Set(["/login", "/register"]);

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isProtectedRoute = path === "/dashboard" || path.startsWith("/dashboard/");
  const isPublicRoute = publicRoutes.has(path);
  const session = await decrypt(request.cookies.get("session")?.value);

  const isAdmin = session?.role === "admin";

  if (isProtectedRoute && !isAdmin) {
    const destination = session?.userId ? "/" : "/login";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  if (isPublicRoute && session?.userId) {
    const destination = isAdmin ? "/dashboard" : "/";
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
