import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe slice of the auth config. It must not import Prisma, bcrypt or any
 * other Node-only module because middleware runs on the edge runtime.
 */
export const authConfig = {
  // Derive the origin from each request's Host / X-Forwarded-* headers so the app
  // keeps working when its domain or hosting provider changes, with no AUTH_URL.
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string | undefined) ?? "";
        session.user.role = (token.role as "USER" | "ADMIN" | undefined) ?? "USER";
      }
      return session;
    },
  },
} satisfies NextAuthConfig;