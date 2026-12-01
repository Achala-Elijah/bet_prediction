"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Settings2,
  Users,
  Wallet,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/predictions", label: "Predictions", icon: ListChecks },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings2 },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-ink-2/95 lg:flex">
        <div className="flex h-[72px] items-center gap-3 border-b border-line px-5">
          <span className="grid size-9 place-items-center rounded-lg border border-flame/50 bg-[#1a0805] text-[11px] font-black text-white">
            BBT
          </span>
          <div className="leading-tight">
            <p className="text-sm font-extrabold text-white">Admin panel</p>
            <p className="text-[10px] tracking-[0.18em] text-muted-2 uppercase">Baron Betting Tips</p>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(href)
                  ? "bg-brand-soft/60 text-brand"
                  : "text-muted hover:bg-panel-2 hover:text-white",
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-1 border-t border-line p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-panel-2 hover:text-white"
          >
            <ArrowLeft className="size-4" /> Back to site
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-ink/90 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg border border-flame/50 bg-[#1a0805] text-[10px] font-black text-white">
                BBT
              </span>
              <span className="text-sm font-bold text-white">Admin</span>
            </div>
            <Link href="/" className="-mr-1 inline-flex min-h-10 items-center rounded-lg px-2 text-xs font-semibold text-brand">
              View site →
            </Link>
          </div>
          <nav className="grid grid-cols-5 gap-1 px-3 pb-2">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] leading-none font-semibold",
                  isActive(href) ? "bg-brand text-[#04120b]" : "bg-panel-2 text-muted",
                )}
              >
                <Icon className="size-4" /> {label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}