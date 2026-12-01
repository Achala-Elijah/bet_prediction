import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  ListChecks,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { ResultBadge, StatusBadge, TierBadge } from "@/components/badges";
import { PaymentReview } from "@/components/admin/payment-review";
import { PredictionFormDialog } from "@/components/admin/prediction-form-dialog";
import { paymentReference } from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { formatDateTime, formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  const now = new Date();
  const [
    totalUsers,
    activeUsers,
    pendingCount,
    won,
    lost,
    upcomingCount,
    recentPending,
    upcoming,
  ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({
        where: { OR: [{ vipExpiresAt: { gt: now } }, { vvipExpiresAt: { gt: now } }] },
      }),
      prisma.paymentRequest.count({ where: { status: "PENDING" } }),
      prisma.prediction.count({ where: { result: "WON" } }),
      prisma.prediction.count({ where: { result: "LOST" } }),
      prisma.prediction.count({ where: { matchTime: { gte: now } } }),
      prisma.paymentRequest.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          user: { select: { email: true } },
          prediction: { select: { homeTeam: true, awayTeam: true } },
        },
      }),
      prisma.prediction.findMany({
        where: { matchTime: { gte: now } },
        orderBy: { matchTime: "asc" },
        take: 5,
      }),
    ]);

  const decided = won + lost;
  const winRate = decided > 0 ? Math.round((won / decided) * 100) : null;

  const stats = [
    {
      label: "Active subscribers",
      value: activeUsers.toString(),
      sub: `${totalUsers} total users`,
      icon: Users,
    },
    {
      label: "Pending payments",
      value: pendingCount.toString(),
      sub: pendingCount > 0 ? "Needs review" : "All caught up",
      icon: Wallet,
      link: "/admin/payments",
    },
    {
      label: "Prediction win rate",
      value: winRate === null ? "—" : `${winRate}%`,
      sub: `${won} won · ${lost} lost`,
      icon: TrendingUp,
    },
    {
      label: "Published tips",
      value: upcomingCount.toString(),
      sub: "Upcoming kick-offs",
      icon: ListChecks,
      link: "/admin/predictions",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-brand/80 uppercase">Dashboard</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Operations overview
          </h1>
          <p className="mt-2 text-sm text-muted">
            Create predictions, settle results, and approve or reject payments from here.
          </p>
        </div>
        <PredictionFormDialog />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, sub, icon: Icon, link }) => (
          <div key={label} className="rounded-2xl border border-line bg-panel/70 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2 text-muted">
              <span className="text-[10px] leading-snug font-bold tracking-wider uppercase sm:text-xs">{label}</span>
              <Icon className="mt-0.5 size-4 shrink-0 text-brand/80" />
            </div>
            <p className="mt-3 text-2xl font-extrabold text-white sm:text-3xl">{value}</p>
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <p className="text-[11px] text-muted-2 sm:text-xs">{sub}</p>
              {link && (
                <Link
                  href={link}
                  className="-my-2 inline-flex min-h-10 items-center gap-1 px-1 text-xs font-semibold text-brand hover:underline"
                >
                  Open <ArrowUpRight className="size-3" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-panel/70">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-sm font-bold text-white">Pending payments</h2>
            <Link href="/admin/payments" className="inline-flex min-h-9 items-center text-xs font-semibold text-brand hover:underline">
              Review all
            </Link>
          </div>
          {recentPending.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No payments waiting for review.</p>
          ) : (
            <ul className="divide-y divide-line">
              {recentPending.map((payment) => (
                <li key={payment.id} className="flex flex-col gap-3 px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{payment.user.email}</p>
                      <p className="text-xs text-muted-2">
                        {payment.tier}
                        {payment.prediction
                          ? ` · ${payment.prediction.homeTeam} vs ${payment.prediction.awayTeam}`
                          : " · membership"}{" "}
                        · {formatDateTime(payment.createdAt)}
                      </p>
                      {paymentReference(payment) && (
                        <p className="font-mono text-[11px] text-muted-2">
                          Ref {paymentReference(payment)}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-bold text-white">
                        {formatMoney(payment.amount, payment.currency)}
                      </span>
                      <StatusBadge status={payment.status} />
                    </div>
                  </div>
                  <PaymentReview
                    id={payment.id}
                    summary={`Approve ${payment.user.email} for ${payment.tier}${
                      payment.prediction
                        ? ` (${payment.prediction.homeTeam} vs ${payment.prediction.awayTeam})`
                        : ""
                    } (${formatMoney(payment.amount, payment.currency)})${
                      paymentReference(payment) ? ` · Ref ${paymentReference(payment)}` : ""
                    }`}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-panel/70">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-sm font-bold text-white">Upcoming kick-offs</h2>
            <Link href="/admin/predictions" className="inline-flex min-h-9 items-center text-xs font-semibold text-brand hover:underline">
              Manage
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No upcoming predictions yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((prediction) => (
                <li key={prediction.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {prediction.homeTeam} vs {prediction.awayTeam}
                    </p>
                    <p className="flex items-center gap-1.5 text-xs text-muted-2">
                      <CalendarClock className="size-3" /> {formatDateTime(prediction.matchTime)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <TierBadge tier={prediction.tier} />
                    <ResultBadge result={prediction.result} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}