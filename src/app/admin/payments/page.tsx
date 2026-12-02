import type { Metadata } from "next";
import type { PaymentStatus } from "@prisma/client";
import Link from "next/link";
import { ExternalLink, Inbox } from "lucide-react";
import { StatusBadge, TierBadge } from "@/components/badges";
import { PaymentReview } from "@/components/admin/payment-review";
import { ReopenPaymentButton } from "@/components/admin/reopen-payment-button";
import { paymentReference } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { resolveReceiptUrl } from "@/lib/storage";
import {
  cn,
  formatDateTime,
  formatMoney,
  paymentCountryLabel,
  paymentPlanLabel,
} from "@/lib/utils";

export const metadata: Metadata = { title: "Payments" };

const STATUS_TABS = [
  { key: "all", label: "All decisions" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
] as const;

type StatusTab = (typeof STATUS_TABS)[number]["key"];

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const tab: StatusTab = status === "approved" || status === "rejected" ? status : "all";

  const historyWhere =
    tab === "all"
      ? { status: { in: ["APPROVED", "REJECTED"] as PaymentStatus[] } }
      : { status: (tab === "approved" ? "APPROVED" : "REJECTED") as PaymentStatus };

  const [pending, history, statusCounts] = await Promise.all([
    prisma.paymentRequest.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        user: { select: { email: true, name: true } },
        prediction: { select: { title: true, homeTeam: true, awayTeam: true, league: true } },
      },
    }),
    prisma.paymentRequest.findMany({
      where: historyWhere,
      orderBy: { reviewedAt: "desc" },
      take: 100,
      include: {
        user: { select: { email: true, name: true } },
        prediction: { select: { title: true, homeTeam: true, awayTeam: true, league: true } },
      },
    }),
    prisma.paymentRequest.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const countOf = (state: PaymentStatus) =>
    statusCounts.find((row) => row.status === state)?._count._all ?? 0;
  const tabCount = (key: StatusTab) =>
    key === "all" ? countOf("APPROVED") + countOf("REJECTED") : countOf(key === "approved" ? "APPROVED" : "REJECTED");

  const pendingWithReceipts = await Promise.all(
    pending.map(async (payment) => ({
      ...payment,
      receiptHref: await resolveReceiptUrl(payment.receiptUrl),
    })),
  );

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Finance</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Payment verification
        </h1>
        <p className="mt-2 text-sm text-muted">
          Approve a receipt to activate the customer&apos;s tier, reject it with a reason, or send a
          rejected request back to pending when the customer resubmits proof.
        </p>
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white">Awaiting review</h2>
          <span className="rounded-full border border-yellow-500/30 bg-yellow-500/10 px-2.5 py-1 text-[11px] font-bold text-yellow-300">
            {pendingWithReceipts.length} pending
          </span>
        </div>

        {pendingWithReceipts.length === 0 ? (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-14 text-center">
            <Inbox className="size-8 text-muted-2" />
            <p className="mt-3 text-sm font-semibold text-white">Nothing to review</p>
            <p className="mt-1 text-xs text-muted">New receipts will appear here automatically.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {pendingWithReceipts.map((payment) => (
              <article key={payment.id} className="rounded-2xl border border-line bg-panel/70 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{payment.user.email}</p>
                    <p className="text-xs text-muted-2">
                      {payment.user.name ?? "No name"} · {formatDateTime(payment.createdAt)}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted">
                      {paymentPlanLabel(payment)}
                    </p>
                    {paymentReference(payment) && (
                      <p className="mt-0.5 font-mono text-[11px] text-muted-2">
                        Ref {paymentReference(payment)}
                      </p>
                    )}
                  </div>
                  <TierBadge tier={payment.tier} />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                  <div className="rounded-xl border border-line/70 bg-ink-2/70 px-3 py-2.5">
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">Amount</p>
                    <p className="mt-0.5 text-sm font-extrabold text-white">
                      {formatMoney(payment.amount, payment.currency)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line/70 bg-ink-2/70 px-3 py-2.5">
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">Country</p>
                    <p className="mt-0.5 text-sm font-extrabold text-white">
                      {paymentCountryLabel(payment.country)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-line/70 bg-ink-2/70 px-3 py-2.5">
                    <p className="text-[10px] font-bold tracking-wider text-muted-2 uppercase">Receipt</p>
                    {payment.receiptHref ? (
                      <a
                        href={payment.receiptHref}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
                      >
                        View <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm text-muted-2">Unavailable</p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <PaymentReview
                    id={payment.id}
                    summary={`Approve ${payment.user.email} for ${paymentPlanLabel(payment)} (${formatMoney(payment.amount, payment.currency)})${
                      paymentReference(payment) ? ` · Ref ${paymentReference(payment)}` : ""
                    }`}
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-extrabold text-white">Recent decisions</h2>
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            {STATUS_TABS.map((entry) => {
              const active = tab === entry.key;
              return (
                <Link
                  key={entry.key}
                  href={entry.key === "all" ? "/admin/payments" : `/admin/payments?status=${entry.key}`}
                  className={cn(
                    "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                    active
                      ? "border-brand bg-brand text-[#04120b]"
                      : "border-line bg-panel/60 text-muted hover:text-white",
                  )}
                >
                  {entry.label}
                  <span className={cn("text-[11px]", active ? "text-[#04120b]/70" : "text-muted-2")}>
                    {tabCount(entry.key)}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
        {history.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-line bg-panel/60 px-5 py-10 text-center text-sm text-muted">
            No {tab === "all" ? "reviewed" : tab} payments yet.
          </p>
        ) : (
          <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-panel/60">
            <ul className="divide-y divide-line">
              {history.map((payment) => (
                <li key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{payment.user.email}</p>
                    <p className="text-xs text-muted-2">
                      {paymentPlanLabel(payment)} · {formatMoney(payment.amount, payment.currency)} ·{" "}
                      {paymentCountryLabel(payment.country)}
                      {paymentReference(payment) ? ` · Ref ${paymentReference(payment)}` : ""} ·{" "}
                      {payment.reviewedAt ? formatDateTime(payment.reviewedAt) : formatDateTime(payment.createdAt)}
                    </p>
                    {payment.rejectionReason && (
                      <p className="mt-1 text-xs text-red-300">Reason: {payment.rejectionReason}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusBadge status={payment.status} />
                    {payment.status === "REJECTED" && <ReopenPaymentButton id={payment.id} />}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}