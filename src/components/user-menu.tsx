"use client";

import Link from "next/link";
import { LayoutDashboard, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { initials } from "@/lib/utils";

type Props = {
  name: string | null;
  email: string;
  role: "USER" | "ADMIN";
  tier: "FREE" | "VIP" | "VVIP";
};

export function UserMenu({ name, email, role, tier }: Props) {
  const display = name || email;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-xl border border-line bg-panel px-2 py-1.5 transition-colors outline-none hover:border-line-2">
        <span className="grid size-8 place-items-center rounded-lg bg-brand-soft text-xs font-bold text-brand">
          {initials(display)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium text-white sm:block">{display}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <span className="block truncate normal-case">{email}</span>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-brand-line bg-brand-soft px-2 py-0.5 text-[10px] font-bold text-brand">
            {tier} member
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">
            <LayoutDashboard className="size-4" /> Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/upgrade">
            <ShieldCheck className="size-4" /> Upgrade plan
          </Link>
        </DropdownMenuItem>
        {role === "ADMIN" && (
          <DropdownMenuItem asChild>
            <Link href="/admin">
              <UserRound className="size-4" /> Admin panel
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-red-400 outline-none transition-colors hover:bg-red-500/10"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MobileTierChip({ tier }: { tier: "FREE" | "VIP" | "VVIP" }) {
  const variant = tier === "VVIP" ? "vvip" : tier === "VIP" ? "vip" : "free";
  return <Badge variant={variant}>{tier}</Badge>;
}