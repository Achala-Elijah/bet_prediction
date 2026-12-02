"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { LogOut, Menu, ShieldCheck, X } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { MobileTierChip } from "@/components/user-menu";

type Props = {
  signedIn: boolean;
  name: string | null;
  email?: string;
  tier: "FREE" | "VIP" | "VVIP";
  isAdmin: boolean;
};

const links = [
  { href: "/", label: "Home" },
  { href: "/free-tips", label: "Free tips" },
  { href: "/vip", label: "VIP tips" },
  { href: "/vvip", label: "VVIP tips" },
  { href: "/history", label: "History" },
  { href: "/upgrade", label: "Pricing" },
];

export function MobileMenu({ signedIn, name, email, tier, isAdmin }: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="grid size-11 place-items-center rounded-xl border border-line bg-panel text-muted transition-colors hover:text-white lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {open &&
        createPortal(
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <div className="absolute top-0 right-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-l border-line bg-ink-2 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[-24px_0_60px_-20px_rgba(0,0,0,0.9)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.22em] text-muted uppercase">Menu</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="grid size-11 place-items-center rounded-lg border border-line text-muted transition-colors hover:text-white"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-1">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="rounded-xl px-3 py-3.5 text-base font-medium text-muted transition-colors hover:bg-panel-2 hover:text-white"
                  >
                  {link.label}
                </Link>
              ))}
              {signedIn && (
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3.5 text-base font-medium text-muted transition-colors hover:bg-panel-2 hover:text-white"
                >
                  Dashboard
                </Link>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3.5 text-base font-medium text-muted transition-colors hover:bg-panel-2 hover:text-white"
                >
                  Admin panel
                </Link>
              )}
            </div>

            <div className="mt-auto flex flex-col gap-3 border-t border-line pt-5">
              {signedIn ? (
                <>
                  <div className="flex items-center justify-between rounded-xl border border-line bg-panel px-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{name || email}</p>
                      <p className="truncate text-xs text-muted">{email}</p>
                    </div>
                    <MobileTierChip tier={tier} />
                  </div>
                  <Button asChild>
                    <Link href="/upgrade" onClick={() => setOpen(false)}>
                      <ShieldCheck className="size-4" /> Unlock VIP picks
                    </Link>
                  </Button>
                  <form action={logoutAction}>
                    <Button type="submit" variant="outline" className="w-full">
                      <LogOut className="size-4" /> Sign out
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <Button asChild variant="outline">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Log in
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link href="/register" onClick={() => setOpen(false)}>
                      Create free account
                    </Link>
                  </Button>
                </>
              )}
            </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}