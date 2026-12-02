import Link from "next/link";
import { getViewer } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/user-menu";
import { MobileMenu } from "@/components/mobile-menu";

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="relative grid size-11 place-items-center rounded-xl border border-flame/50 bg-gradient-to-b from-[#33100b] to-[#150606] shadow-[0_0_28px_-6px_rgba(255,75,43,0.55)]">
        <span className="text-[13px] font-black tracking-tight text-white">BBT</span>
        <span className="absolute -bottom-1 h-1 w-6 rounded-full bg-flame/70 blur-[2px]" />
      </span>
      <span className="leading-tight">
        <span className="block text-[14px] font-extrabold tracking-tight text-white sm:text-[15px]">
          Baron <span className="text-flame">Betting</span> Tips
        </span>
        <span className="block text-[9px] font-semibold tracking-[0.24em] text-muted">
          EXPERT PREDICTIONS
        </span>
      </span>
    </Link>
  );
}

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/free-tips", label: "Free tips" },
  { href: "/vip", label: "VIP" },
  { href: "/vvip", label: "VVIP" },
  { href: "/history", label: "History" },
  { href: "/upgrade", label: "Pricing" },
];

export async function SiteHeader() {
  const { user, tier } = await getViewer();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ink/85 backdrop-blur-xl">
      <div className="h-px w-full bg-gradient-to-r from-transparent via-flame/70 to-transparent" />
      <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-panel-2 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <div className="hidden sm:block">
                <UserMenu
                  name={user.name}
                  email={user.email}
                  role={user.role}
                  tier={tier}
                />
              </div>
              <div className="hidden items-center gap-2 lg:flex">
                <Button asChild variant="subtle" size="sm">
                  <Link href="/dashboard">Dashboard</Link>
                </Button>
              </div>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost" size="md">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="md">
                <Link href="/register">Sign up</Link>
              </Button>
            </div>
          )}

          <MobileMenu
            signedIn={Boolean(user)}
            name={user?.name ?? null}
            email={user?.email}
            tier={tier}
            isAdmin={user?.role === "ADMIN"}
          />
        </div>
      </div>
    </header>
  );
}