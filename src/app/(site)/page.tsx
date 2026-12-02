import Link from "next/link";
import { ArrowRight, Crown, Gem, Lock, Sparkles, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { listPredictions } from "@/lib/predictions";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { canAccess, type TierName } from "@/lib/tier";
import { cn, formatMoney } from "@/lib/utils";

const WIDGETS: {
  tier: TierName;
  href: string;
  title: string;
  blurb: string;
  icon: typeof Unlock;
  card: string;
  iconBox: string;
  accent: string;
}[] = [
  {
    tier: "FREE",
    href: "/free-tips",
    title: "Free Tips",
    blurb: "Open daily picks across Europe's top leagues — no account needed.",
    icon: Unlock,
    card: "border-brand-line/40 bg-gradient-to-br from-brand-soft/40 via-panel to-panel hover:border-brand/60",
    iconBox: "border-brand-line bg-[#06150f] text-brand",
    accent: "text-brand",
  },
  {
    tier: "VIP",
    href: "/vip",
    title: "VIP Slips",
    blurb: "Value fixed-odds slips priced per card — buy only the card you want, keep it forever.",
    icon: Crown,
    card: "border-amber-400/30 bg-gradient-to-br from-amber-400/10 via-panel to-panel hover:border-amber-300/60",
    iconBox: "border-amber-400/40 bg-[#1a1204] text-amber-300",
    accent: "text-amber-300",
  },
  {
    tier: "VVIP",
    href: "/vvip",
    title: "VVIP Bankers",
    blurb: "20+ odds bankers, big singles and double correct scores for maximum return.",
    icon: Gem,
    card: "border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-500/10 via-panel to-panel hover:border-fuchsia-300/60",
    iconBox: "border-fuchsia-400/40 bg-[#1a0616] text-fuchsia-300",
    accent: "text-fuchsia-300",
  },
];

export default async function HomePage() {
  const viewer = await getViewer();
  const [settings, cards] = await Promise.all([
    getSettings(),
    listPredictions({ tier: viewer.tier, userId: viewer.user?.id ?? null }),
  ]);

  const counts: Record<TierName, number> = { FREE: 0, VIP: 0, VVIP: 0 };
  for (const card of cards) counts[card.tier] += 1;

  const vipMin = cards.reduce(
    (min, card) =>
      card.tier === "VIP" && card.cardPrice > 0 ? Math.min(min, card.cardPrice) : min,
    Number.POSITIVE_INFINITY,
  );
  const vipFrom = Number.isFinite(vipMin) ? vipMin : 30;
  const widgetPrice = (tier: "VIP" | "VVIP") =>
    tier === "VIP"
      ? `from ${formatMoney(vipFrom, "GHS")} / card`
      : `${formatMoney(settings.vvipPrice, "GHS")} / ${settings.vvipDurationDays} days`;

  return (
    <main>
      <section className="relative overflow-hidden border-b border-line/60">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70rem_30rem_at_80%_-20%,rgba(44,243,139,0.10),transparent_60%)]" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-brand-soft/60 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-brand uppercase">
            <span className="size-1.5 rounded-full bg-brand" /> Daily tips
          </span>
          <h1 className="mt-5 max-w-2xl text-4xl leading-[1.05] font-extrabold tracking-tight text-white sm:text-5xl">
            Sharp Football Picks, <span className="text-gradient-flame">Delivered Daily</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Three channels from the Baron desk: free public picks, VIP fixed-odds slips, and VVIP
            bankers for the highest returns.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/free-tips">
                Browse free tips <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/vip">Buy VIP cards</Link>
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-2">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="size-4 text-brand" />
              {cards.length} tips available
            </span>
            <span className="inline-flex items-center gap-2">
              <Lock className="size-4 text-brand" />
              {counts.VIP + counts.VVIP} premium slips
            </span>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">
              Pick your channel
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Free, VIP and VVIP — one page each
            </h2>
          </div>
          <Link
            href="/upgrade"
            className="-my-2.5 inline-flex min-h-10 items-center py-2.5 text-sm font-semibold text-brand hover:underline"
          >
            Compare plans →
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:gap-5 md:grid-cols-3">
          {WIDGETS.map((widget) => {
            const Icon = widget.icon;
            const locked = !canAccess(viewer.tier, widget.tier);
            return (
              <Link
                key={widget.tier}
                href={widget.href}
                className={cn(
                  "group flex flex-col rounded-3xl border p-5 transition-colors sm:p-6",
                  widget.card,
                )}
              >
                <span
                  className={cn(
                    "grid size-11 place-items-center rounded-xl border",
                    widget.iconBox,
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-extrabold text-white">{widget.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{widget.blurb}</p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="text-xs font-semibold text-muted-2">
                    {counts[widget.tier]} tip{counts[widget.tier] === 1 ? "" : "s"}
                    {locked && widget.tier !== "FREE" ? ` · ${widgetPrice(widget.tier)}` : ""}
                  </span>
                  <span className={cn("inline-flex items-center gap-1 text-sm font-bold", widget.accent)}>
                    {locked ? "Unlock" : "View"}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {viewer.tier !== "VVIP" && (
          <section className="mt-10 overflow-hidden rounded-3xl border border-brand-line/50 bg-gradient-to-br from-brand-soft/50 via-panel to-panel p-6 sm:p-10">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-brand-line bg-[#06150f] text-brand">
                  <Lock className="size-5" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-white">Want more premium picks?</h3>
                  <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
                    VIP cards are sold one at a time from ₵{vipFrom}. VVIP membership takes you
                    further with every VIP and VVIP pick for {settings.vvipDurationDays} days.
                  </p>
                </div>
              </div>
              <Button asChild size="lg" className="w-full shrink-0 sm:w-auto">
                <Link href="/upgrade">See VVIP all-access</Link>
              </Button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}