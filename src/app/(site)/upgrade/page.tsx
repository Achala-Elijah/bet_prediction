import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck, Banknote, Crown, Gem, Send, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NetworkLogo } from "@/components/payments/network-logo";
import { PaymentDialog } from "@/components/payments/payment-dialog";
import { parseAccounts } from "@/lib/payment-accounts";
import {
  amountInCountry,
  getPendingPayment,
  PENDING_PAYMENT_MESSAGE,
  vvipReference,
} from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { formatMoney, paymentCountryLabel } from "@/lib/utils";

export const metadata: Metadata = { title: "VVIP membership" };

const VVIP_FEATURES = [
  "Every VIP card on the site",
  "All VVIP bankers and big singles",
  "Double correct scores included",
  "Result history and bet codes",
];

export default async function UpgradePage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const { tier } = await searchParams;
  if (tier === "VIP") redirect("/vip");

  const viewer = await getViewer();
  const [settings, minVip] = await Promise.all([
    getSettings(),
    prisma.prediction.aggregate({
      where: { tier: "VIP", cardPrice: { gt: 0 }, result: "PENDING" },
      _min: { cardPrice: true },
    }),
  ]);
  const pending = viewer.user ? await getPendingPayment(viewer.user.id, "VVIP") : null;

  const vipFrom = minVip._min.cardPrice ?? 30;
  const reference = viewer.user ? vvipReference(viewer.user.id) : null;
  const amounts = {
    GHANA: settings.vvipPrice,
    NIGERIA: amountInCountry(settings.vvipPrice, "NIGERIA", settings.ngnRate),
  };
  const accounts = {
    GHANA: parseAccounts(settings.ghanaAccounts),
    NIGERIA: parseAccounts(settings.nigeriaAccounts),
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-brand-soft/60 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-brand uppercase">
          <Crown className="size-3" /> Membership
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Unlock Every Prediction
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          VIP cards are sold one by one, priced on each card. VVIP membership opens every game on
          the site for {settings.vvipDurationDays} days.
          {viewer.user ? (
            <>
              {" "}You are currently on the{" "}
              <span className="font-bold text-brand">{viewer.tier}</span> plan.
            </>
          ) : (
            <> You need an account to purchase access.</>
          )}
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-400/10 via-panel to-panel p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-muted uppercase">Pay per card</p>
              <h2 className="mt-1 text-2xl font-extrabold text-white">VIP</h2>
            </div>
            <Badge variant="vip">Per card</Badge>
          </div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{formatMoney(vipFrom, "GHS")}</span>
            <span className="text-sm text-muted">from · per card</span>
          </div>
          <ul className="mt-5 flex flex-col gap-2.5">
            {[
              "Each card shows its own price — ₵30 or ₵40 (₦5,000 or ₦8,000)",
              "Pay only for the card you want",
              "Unlocked permanently after approval",
            ].map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm text-muted">
                <BadgeCheck className="mt-0.5 size-4 shrink-0 text-amber-300" />
                {feature}
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link href="/vip">Browse VIP cards</Link>
          </Button>
        </div>

        <div className="relative overflow-hidden rounded-3xl border border-fuchsia-400/40 bg-gradient-to-br from-fuchsia-500/10 via-panel to-panel p-6 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-muted uppercase">All access</p>
              <h2 className="mt-1 text-2xl font-extrabold text-white">VVIP</h2>
            </div>
            <Badge variant="vvip">Everything</Badge>
          </div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">
              {formatMoney(settings.vvipPrice, "GHS")}
            </span>
            <span className="text-sm text-muted">/ {settings.vvipDurationDays} days</span>
          </div>
          <p className="mt-2 text-xs text-muted-2">
            Nigeria: {formatMoney(amounts.NIGERIA, "NGN")} · cards ₦5,000 / ₦8,000
          </p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {VVIP_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2 text-sm text-muted">
                <Gem className="mt-0.5 size-4 shrink-0 text-fuchsia-300" />
                {feature}
              </li>
            ))}
          </ul>
          <div className="mt-5">
            {pending ? (
              <p className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-xs font-semibold text-yellow-200">
                VVIP payment awaiting approval.
              </p>
            ) : (
              <PaymentDialog
                kind="VVIP"
                label={`VVIP membership · ${settings.vvipDurationDays} days`}
                reference={reference ?? undefined}
                amounts={amounts}
                accounts={accounts}
                isAuthed={Boolean(viewer.user)}
                loginNext="/upgrade"
                title="Pay for VVIP membership"
                variant="flame"
                size="lg"
                className="w-full"
              >
                <Crown className="size-4" />
                {viewer.tier === "VVIP" ? "Extend VVIP" : "Pay for VVIP"}
              </PaymentDialog>
            )}
          </div>
          {viewer.tier === "VVIP" && (
            <p className="mt-5 rounded-lg border border-brand-line/50 bg-brand-soft/30 px-3 py-2 text-xs font-semibold text-brand">
              Active until {viewer.user?.vvipExpiresAt?.toLocaleDateString("en-GB")}. Renewing extends
              from your current expiry.
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-panel/70 p-6">
          <div className="flex items-center gap-2 text-white">
            <Banknote className="size-5 text-brand" />
            <h2 className="text-lg font-bold">How to pay</h2>
          </div>
          <div className="mt-4 rounded-xl border border-line/70 bg-ink-2/80 p-4">
            <p className="text-[10px] font-bold tracking-[0.2em] text-muted-2 uppercase">
              Ghana and Nigeria accounts
            </p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Choose your country on the payment form. The exact account numbers, network and
              account name appear before you pay.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <NetworkLogo network="MTN" />
              <NetworkLogo network="Telecel" />
              <NetworkLogo network="Opay" />
            </div>
          </div>
          <ol className="mt-5 flex flex-col gap-3 text-sm text-muted">
            <li className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-panel-2 text-xs font-bold text-brand">1</span>
              Send the exact amount to the account for your country.
            </li>
            <li className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-panel-2 text-xs font-bold text-brand">2</span>
              Screenshot the transaction receipt.
            </li>
            <li className="flex gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-panel-2 text-xs font-bold text-brand">3</span>
              Upload it and wait for admin approval.
            </li>
          </ol>
          <p className="mt-5 flex items-center gap-1.5 text-xs text-muted-2">
            <ShieldCheck className="size-4 text-brand/70" /> Never share your PIN or OTP with anyone.
          </p>
        </section>

        <section className="rounded-2xl border border-line bg-panel/70 p-6">
          <div className="flex items-center gap-2 text-white">
            <Send className="size-5 text-brand" />
            <h2 className="text-lg font-bold">Pay for VVIP</h2>
          </div>
          <div className="mt-4">
            {viewer.user ? (
              pending ? (
                <div className="rounded-xl border border-yellow-500/30 bg-yellow-500/5 p-5">
                  <p className="text-sm font-bold text-yellow-300">VVIP payment awaiting approval</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {PENDING_PAYMENT_MESSAGE}{" "}
                    {formatMoney(pending.amount, pending.currency)} ·{" "}
                    {paymentCountryLabel(pending.country)}.
                  </p>
                  {reference && (
                    <p className="mt-2 text-xs text-muted-2">
                      Reference <span className="font-mono font-bold text-white">{reference}</span>
                    </p>
                  )}
                  <Button asChild variant="outline" className="mt-4 w-full">
                    <Link href="/dashboard">View payment history</Link>
                  </Button>
                </div>
              ) : (
                <div className="rounded-xl border border-line bg-ink-2/70 p-5">
                  <p className="text-sm leading-relaxed text-muted">
                    Pay{" "}
                    <span className="font-bold text-white">{formatMoney(settings.vvipPrice, "GHS")}</span>{" "}
                    in Ghana or{" "}
                    <span className="font-bold text-white">{formatMoney(amounts.NIGERIA, "NGN")}</span>{" "}
                    in Nigeria, then upload your receipt. Every VIP and VVIP card unlocks for{" "}
                    {settings.vvipDurationDays} days after approval.
                  </p>
                  <PaymentDialog
                    kind="VVIP"
                    label={`VVIP membership · ${settings.vvipDurationDays} days`}
                    reference={reference ?? undefined}
                    amounts={amounts}
                    accounts={accounts}
                    isAuthed={Boolean(viewer.user)}
                    loginNext="/upgrade"
                    title="Pay for VVIP membership"
                    variant="flame"
                    size="lg"
                    className="mt-4 w-full"
                  >
                    <Send className="size-4" /> Pay for VVIP
                  </PaymentDialog>
                </div>
              )
            ) : (
              <div className="rounded-xl border border-line bg-ink-2/70 p-6 text-center">
                <p className="text-sm text-muted">
                  Log in or create a free account to submit a payment receipt.
                </p>
                <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                  <Button asChild>
                    <Link href={`/login?next=${encodeURIComponent("/upgrade")}`}>Log in</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href={`/register?next=${encodeURIComponent("/upgrade")}`}>Create account</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
