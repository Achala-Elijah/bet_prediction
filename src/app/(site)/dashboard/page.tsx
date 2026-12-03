import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarClock,
  CreditCard,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserRound,
} from "lucide-react";
import { ResultBadge, StatusBadge, TierBadge } from "@/components/badges";
import { Button } from "@/components/ui/button";
import { paymentReference } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { requireViewer } from "@/lib/session";
import { resolveReceiptUrl } from "@/lib/storage";
import {
  formatDate,
  formatDateTime,
  formatMoney,
  paymentCountryLabel,
  paymentPlanLabel,
  predictionLabel,
} from "@/lib/utils";

export const metadata: Metadata = { title: "My dashboard" };

export default async function DashboardPage() {
  const { user, tier } = await requireViewer("/dashboard");
  const [payments, ownedCards] = await Promise.all([
    prisma.paymentRequest.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        prediction: { select: { title: true, homeTeam: true, awayTeam: true, league: true } },
      },
    }),
    prisma.predictionAccess.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        prediction: {
          select: {
            id: true,
            title: true,
            league: true,
            homeTeam: true,
            awayTeam: true,
            matchTime: true,
            result: true,
            tier: true,
          },
        },
      },
    }),
  ]);
  const rows = await Promise.all(
    payments.map(async (payment) => ({
      ...payment,
      receiptHref: await resolveReceiptUrl(payment.receiptUrl),
    })),
  );

  const paidExpiry =
    tier === "VVIP" ? user.vvipExpiresAt : tier === "VIP" ? user.vipExpiresAt : null;
  const lastExpiry = user.vvipExpiresAt ?? user.vipExpiresAt;
  const daysLeft =
    paidExpiry && paidExpiry > new Date()
      ? Math.ceil((paidExpiry.getTime() - Date.now()) / 86_400_000)
      : 0;
  const pending = rows.find((payment) => payment.status === "PENDING");

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Member area</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-white">
            Hello, {user.name || user.email.split("@")[0]}
          </h1>
          <p className="mt-2 text-sm text-muted">
            Track your membership, unlocked cards and payment receipts.
          </p>
        </div>
        <Button asChild variant="flame" size="lg" className="w-full sm:w-auto">
          <Link href="/upgrade">
            <Sparkles className="size-4" /> {tier === "VVIP" ? "Extend VVIP" : "Upgrade membership"}
          </Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <section className="rounded-2xl border border-line bg-panel/70 p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-muted uppercase">
              <ShieldCheck className="size-4 text-brand" /> Membership
            </span>
            <TierBadge tier={tier} />
          </div>
          <p className="mt-4 text-3xl font-extrabold text-white">{tier}</p>
          {paidExpiry ? (
            <>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
                <CalendarClock className="size-4 text-brand/80" />
                Expires {formatDate(paidExpiry)}
              </p>
              <p className="mt-1 text-xs text-muted-2">{daysLeft} day{daysLeft === 1 ? "" : "s"} remaining</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-sm text-muted">
                {lastExpiry
                  ? `Last membership expired ${formatDate(lastExpiry)}.`
                  : "No active membership. Free tips are always open."}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-2">
                VIP cards are bought one at a time; VVIP unlocks every card.
              </p>
              <Link href="/vip" className="mt-3 inline-flex text-xs font-semibold text-brand hover:underline">
                Buy a VIP card →
              </Link>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-panel/70 p-5">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-muted uppercase">
            <CreditCard className="size-4 text-brand" /> Latest payment
          </span>
          {pending ? (
            <>
              <p className="mt-4 text-lg font-bold text-yellow-300">
                {formatMoney(pending.amount, pending.currency)}
              </p>
              <p className="mt-1 text-sm font-semibold break-words text-white">
                {paymentPlanLabel(pending)}
              </p>
              <p className="mt-1 text-xs text-muted">
                {paymentCountryLabel(pending.country)} · Submitted {formatDateTime(pending.createdAt)}
              </p>
              {paymentReference(pending) && (
                <p className="mt-1 font-mono text-xs text-muted-2">Ref {paymentReference(pending)}</p>
              )}
              <p className="mt-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-xs text-yellow-200">
                Your payment is pending admin approval.
              </p>
            </>
          ) : (
            <>
              <p className="mt-4 text-lg font-bold text-white">No pending payment</p>
              <p className="mt-1 text-xs text-muted">
                Buy a VIP card or VVIP membership to submit a receipt.
              </p>
            </>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-panel/70 p-5">
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wider text-muted uppercase">
            <UserRound className="size-4 text-brand" /> Account
          </span>
          <p className="mt-4 truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="mt-1 truncate text-sm text-muted">{user.email}</p>
          <p className="mt-3 text-xs text-muted-2">Joined {formatDate(user.createdAt)}</p>
          <p className="mt-2 text-xs text-muted-2">
            {ownedCards.length} unlocked card{ownedCards.length === 1 ? "" : "s"}
          </p>
        </section>
      </div>

      {ownedCards.length > 0 && (
        <section className="mt-10">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-extrabold tracking-tight text-white">Unlocked cards</h2>
            <span className="text-xs text-muted-2">
              {ownedCards.length} card{ownedCards.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-panel/60">
            <ul className="divide-y divide-line">
              {ownedCards.map(({ id, prediction, createdAt }) => (
                <li
                  key={id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Ticket className="size-4 text-amber-300" />
                      <p className="text-sm font-bold break-words text-white">
                        {predictionLabel(prediction)}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-2">
                      {prediction.league} · {formatDateTime(prediction.matchTime)} · unlocked{" "}
                      {formatDate(createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <TierBadge tier={prediction.tier} />
                    <ResultBadge result={prediction.result} />
                    <Button asChild variant="outline" size="sm" className="h-9">
                      <Link href={`/predictions/${prediction.id}`}>View</Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-xl font-extrabold tracking-tight text-white">Payment history</h2>
          <span className="text-xs text-muted-2">{rows.length} request{rows.length === 1 ? "" : "s"}</span>
        </div>

        {rows.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-12 text-center">
            <p className="text-sm font-semibold text-white">No payments yet</p>
            <p className="mt-1 text-xs text-muted">Your receipts will appear here after you submit them.</p>
            <Button asChild className="mt-5">
              <Link href="/vip">Browse VIP cards</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-panel/60">
            <div className="hidden grid-cols-[1.4fr_0.7fr_0.8fr_0.9fr_0.9fr] gap-4 border-b border-line bg-panel-2/60 px-5 py-3 text-[11px] font-bold tracking-wider text-muted-2 uppercase sm:grid">
              <span>Plan</span>
              <span>Amount</span>
              <span>Submitted</span>
              <span>Status</span>
              <span>Receipt</span>
            </div>
            <ul className="divide-y divide-line">
              {rows.map((payment) => (
                <li
                  key={payment.id}
                  className="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 sm:grid-cols-[1.4fr_0.7fr_0.8fr_0.9fr_0.9fr] sm:items-center sm:gap-4 sm:px-5"
                >
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-sm font-bold text-white">{paymentPlanLabel(payment)}</p>
                    <p className="mt-0.5 text-xs text-muted-2">
                      {paymentCountryLabel(payment.country)}
                    </p>
                    {paymentReference(payment) && (
                      <p className="font-mono text-[11px] text-muted-2">
                        Ref {paymentReference(payment)}
                      </p>
                    )}
                    {payment.rejectionReason && (
                      <p className="mt-1 text-xs text-red-300">Reason: {payment.rejectionReason}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase sm:hidden">
                      Amount
                    </p>
                    <p className="text-sm text-muted">
                      {formatMoney(payment.amount, payment.currency)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase sm:hidden">
                      Submitted
                    </p>
                    <p className="text-sm text-muted">{formatDateTime(payment.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase sm:hidden">
                      Status
                    </p>
                    <StatusBadge status={payment.status} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase sm:hidden">
                      Receipt
                    </p>
                    {payment.receiptHref ? (
                      <a
                        href={payment.receiptHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        View <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-muted-2">Unavailable</span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </main>
  );
}
