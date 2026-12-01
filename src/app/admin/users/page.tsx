import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { effectiveTier } from "@/lib/tier";
import { cn, formatDate } from "@/lib/utils";
import { UserRoleActions } from "@/components/admin/user-role-actions";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const viewer = await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      vipExpiresAt: true,
      vvipExpiresAt: true,
    },
  });

  const admins = users.filter((user) => user.role === "ADMIN").length;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Access</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Users &amp; admins
        </h1>
        <p className="mt-2 text-sm text-muted">
          Admins are the only accounts that can publish predictions and approve payments. Role
          changes take effect on the member&apos;s next page load — no re-login needed.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-line bg-panel/60">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="text-sm font-extrabold text-white">
            {users.length} {users.length === 1 ? "account" : "accounts"}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand-soft/40 px-2.5 py-1 text-[11px] font-bold text-brand">
            <ShieldCheck className="size-3.5" /> {admins} admin{admins === 1 ? "" : "s"}
          </span>
        </div>

        <ul className="divide-y divide-line">
          {users.map((user) => {
            const tier = effectiveTier(user);
            return (
              <li
                key={user.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-white">
                    <span className="truncate">{user.name ?? "Unnamed"}</span>
                    {user.role === "ADMIN" && (
                      <span className="rounded-full border border-brand/40 bg-brand-soft/50 px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-brand uppercase">
                        Admin
                      </span>
                    )}
                    {tier !== "FREE" && (
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-extrabold tracking-wider uppercase",
                          tier === "VVIP"
                            ? "border-violet-400/40 bg-violet-500/10 text-violet-300"
                            : "border-sky-400/40 bg-sky-500/10 text-sky-300",
                        )}
                      >
                        {tier}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">{user.email}</p>
                  <p className="mt-0.5 text-[11px] text-muted-2">Joined {formatDate(user.createdAt)}</p>
                </div>
                <UserRoleActions id={user.id} role={user.role} isSelf={user.id === viewer.user.id} />
              </li>
            );
          })}
        </ul>
      </section>

      <p className="text-xs text-muted-2">
        Locked out of the admin area? Run{" "}
        <code className="rounded bg-panel-2 px-1.5 py-0.5 text-[11px] text-white">
          npm run db:admin -- your@email.com
        </code>{" "}
        on the server to promote any existing account.
      </p>
    </div>
  );
}