import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isAdminArea = pathname.startsWith("/admin");
  const isUserArea = pathname.startsWith("/dashboard");
  if (!isAdminArea && !isUserArea) return NextResponse.next();

  if (!req.auth?.user) {
    const loginUrl = new URL("/login", req.nextUrl);
    loginUrl.searchParams.set("next", pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  // Admin role is enforced server-side in the admin layout and every admin action,
  // reading the role fresh from the database so promotions apply without re-login.
  return NextResponse.next();
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};