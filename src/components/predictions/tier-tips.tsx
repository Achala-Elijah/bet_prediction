import Link from "next/link";
import { ArrowRight, Crown, Gem, Lock, Unlock } from "lucide-react";
import { PaymentDialog } from "@/components/payments/payment-dialog";
import { FreeTipRow } from "@/components/predictions/free-tip-row";
import { OddsFilter } from "@/components/predictions/odds-filter";
import { PremiumCard } from "@/components/predictions/premium-card";
import { Button } from "@/components/ui/button";
import { parseAccounts } from "@/lib/payment-accounts";
import { amountInCountry, vvipReference } from "@/lib/payments";
import { listPredictions } from "@/lib/predictions";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { canAccess, type TierName } from "@/lib/tier";
import { formatMoney } from "@/lib/utils";

const ODDS_BUCKETS = [2, 5, 10, 20];

const COPY = {
  FREE: {
    path: "/free-tips",
    eyebrow: "Open to everyone",
    title: "Free Football Tips",
    lead: "Daily predictions from our analysts, free for every visitor. Open any tip to see the full match breakdown.",
    empty: "No free tips match this filter. Try another odds bracket or check back later.",
  },
  VIP: {
    path: "/vip",
    eyebrow: "Sold per card",
    title: "VIP Fixed-Odds Slips",
    lead: "Each VIP card is priced individually — buy only the pick you want. VVIP members already see every card.",
    empty: "No VIP slips match this filter yet — check back shortly.",
  },
  VVIP: {
    path: "/vvip",
    eyebrow: "VVIP members",
    title: "VVIP Bankers & Big Singles",
    lead: "Our highest-return slips: 20+ odds bankers, big single fixed and double correct scores.",
    empty: "No VVIP slips match this filter yet — check back shortly.",
  },
} as const;

const HEADER_TONE = {
  FREE: { chip: "border-brand-line bg-brand-soft/60 text-brand", icon: Unlock },
  VIP: { chip: "border-amber-400/40 bg-amber-400/10 text-amber-300", icon: Crown },
  VVIP: { chip: "border-fuchsia-400/40 bg-fuchsia-500/10 text-fuchsia-300", icon: Gem },
} as const;

export async function TierTips({
  tier,
  searchParams,
}: {
  tier: TierName;
  searchParams: Promise<{ odds?: string }>;
}) {
  const { odds } = await searchParams;
  const parsedOdds = Number(odds);
  const minOdds = ODDS_BUCKETS.includes(parsedOdds) ? parsedOdds : undefined;

  const viewer = await getViewer();
  const [settings, cards] = await Promise.all([
    getSettings(),
    listPredictions(
      { tier: viewer.tier, userId: viewer.user?.id ?? null },
      { tier, minOdds },
    ),
  ]);

  const copy = COPY[tier];
  const tone = HEADER_TONE[tier];
  const Icon = tone.icon;
  const isPremium = tier !== "FREE";
  const hasAccess = canAccess(viewer.tier, tier);
  const vipMin = cards.reduce(
    (min, card) =>
      card.tier === "VIP" && card.cardPrice > 0 ? Math.min(min, card.cardPrice) : min,
    Number.POSITIVE_INFINITY,
  );
  const vipFrom = Number.isFinite(vipMin) ? vipMin : 30;
  const accounts = {
    GHANA: parseAccounts(settings.ghanaAccounts),
    NIGERIA: parseAccounts(settings.nigeriaAccounts),
  };
  const vvipAmounts = {
    GHANA: settings.vvipPrice,
    NIGERIA: amountInCountry(settings.vvipPrice, "NIGERIA", settings.ngnRate),
  };
  const vvipRef = viewer.user ? vvipReference(viewer.user.id) : undefined;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-bold tracking-[0.18em] uppercase ${tone.chip}`}
          >
            <Icon className="size-3" /> {copy.eyebrow}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{copy.lead}</p>
        </div>

        {isPremium && (
          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            {hasAccess ? (
              <span className="rounded-xl border border-brand-line/50 bg-brand-soft/30 px-3 py-2 text-xs font-semibold text-brand">
                Included in your {viewer.tier} plan
              </span>
            ) : tier === "VVIP" ? (
              <>
                <span className="text-xs text-muted-2">
                  VVIP ·{" "}
                  <span className="text-base font-extrabold text-white">
                    {formatMoney(settings.vvipPrice, "GHS")}
                  </span>{" "}
                  / {settings.vvipDurationDays} days
                </span>
                <PaymentDialog
                  kind="VVIP"
                  label="VVIP membership"
                  reference={vvipRef}
                  amounts={vvipAmounts}
                  accounts={accounts}
                  isAuthed={Boolean(viewer.user)}
                  loginNext="/upgrade?tier=VVIP"
                  title="Unlock VVIP all-access"
                  variant="flame"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <Lock className="size-4" /> Unlock VVIP
                </PaymentDialog>
              </>
            ) : (
              <>
                <span className="text-xs text-muted-2">
                  Cards from{" "}
                  <span className="text-base font-extrabold text-white">
                    {formatMoney(vipFrom, "GHS")}
                  </span>{" "}
                  each · VVIP unlocks everything
                </span>
                <PaymentDialog
                  kind="VVIP"
                  label="VVIP membership"
                  reference={vvipRef}
                  amounts={vvipAmounts}
                  accounts={accounts}
                  isAuthed={Boolean(viewer.user)}
                  loginNext="/upgrade?tier=VVIP"
                  title="Unlock VVIP all-access"
                  variant="flame"
                  size="lg"
                  className="w-full sm:w-auto"
                >
                  <Lock className="size-4" /> Get VVIP
                </PaymentDialog>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mt-8">
        <OddsFilter activeOdds={odds} basePath={copy.path} />
      </div>

      {cards.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-14 text-center">
          <p className="text-sm font-semibold text-white">Nothing here right now</p>
          <p className="mt-1 text-xs text-muted">{copy.empty}</p>
        </div>
      ) : isPremium ? (
        <div className="mt-6 grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((prediction) => (
            <PremiumCard
              key={prediction.id}
              prediction={prediction}
              membershipPrice={settings.vvipPrice}
              membershipAmounts={vvipAmounts}
              accounts={accounts}
              ngnRate={settings.ngnRate}
              isAuthed={Boolean(viewer.user)}
              userId={viewer.user?.id}
              currency="GHS"
            />
          ))}
        </div>
      ) : (
        <div className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel/60">
          {cards.map((prediction) => (
            <FreeTipRow key={prediction.id} prediction={prediction} />
          ))}
        </div>
      )}

      {tier === "FREE" && (
        <section className="mt-10 flex flex-col items-start gap-4 rounded-3xl border border-brand-line/50 bg-gradient-to-br from-brand-soft/50 via-panel to-panel p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-lg font-extrabold text-white">Want the higher-return slips?</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
              Buy VIP cards one at a time, or take VVIP membership and unlock every game on the
              site.
            </p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/vip">Browse VIP</Link>
            </Button>
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/upgrade">
                See plans <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      )}

      {isPremium && !hasAccess && (
        <p className="mt-8 flex items-start gap-2 rounded-2xl border border-line bg-panel/50 p-4 text-xs leading-relaxed text-muted">
          <Lock className="mt-0.5 size-4 shrink-0 text-brand" />
          Locked picks never leave our servers. VIP cards unlock one at a time after payment; VVIP
          unlocks every VIP and VVIP card for {settings.vvipDurationDays} days.
        </p>
      )}
    </main>
  );
}
