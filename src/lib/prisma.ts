import { PrismaClient } from "@prisma/client";

/**
 * Supabase's session pooler allows only 15 clients for the whole project, so
 * serverless bursts (Vercel) hit EMAXCONNSESSION and pages fail with 500s.
 * Runtime traffic therefore uses the transaction pooler on 6543; CLI commands
 * and migrations keep using DATABASE_URL as-is.
 */
function runtimeDatabaseUrl(raw: string | undefined) {
  if (!raw) return undefined;

  const at = raw.lastIndexOf("@");
  const authority = at === -1 ? raw : raw.slice(at + 1);
  if (!authority.includes(".pooler.supabase.com")) return raw;

  const queryAt = raw.indexOf("?");
  const base = queryAt === -1 ? raw : raw.slice(0, queryAt);
  const params = new URLSearchParams(queryAt === -1 ? "" : raw.slice(queryAt + 1));
  if (!params.has("pgbouncer")) params.set("pgbouncer", "true");
  if (!params.has("connection_limit")) params.set("connection_limit", "10");
  if (!params.has("pool_timeout")) params.set("pool_timeout", "20");

  const url = base.replace(".pooler.supabase.com:5432", ".pooler.supabase.com:6543");
  return `${url}?${params.toString()}`;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: runtimeDatabaseUrl(process.env.DATABASE_URL),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
