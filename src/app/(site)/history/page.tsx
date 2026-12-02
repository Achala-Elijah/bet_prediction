import type { Metadata } from "next";
import Link from "next/link";
import { History as HistoryIcon } from "lucide-react";
import { ResultBadge, TierBadge } from "@/components/badges";
import { PickList } from "@/components/predictions/pick-list";
import { cardTitle, listPredictions } from "@/lib/predictions";
import { getViewer } from "@/lib/session";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "History",
  description:
    "Every settled Baron Betting Tips card: past free, VIP and VVIP predictions with their final results.",
};

export default async function HistoryPage() {
  const viewer = await getViewer();
  const cards = await listPredictions(
    { tier: viewer.tier, userId: viewer.user?.id ?? null },
    { tier: "ALL", status: "settled" },
  );

  const won = cards.filter((card) => card.result === "WON").length;
  const lost = cards.length - won;
  const winRate = cards.length > 0 ? Math.round((won / cards.length) * 100) : null;
  const stats = [
    { label: "Settled cards", value: cards.length.toString() },
    { label: "Won", value: won.toString() },
    { label: "Lost", value: lost.toString() },
    { label: "Win rate", value: winRate === null ? "—" : `${winRate}%` },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-line bg-brand-soft/60 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-brand uppercase">
          <HistoryIcon className="size-3" /> Track record
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Results history
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          Every card that has fully settled leaves the live pages and lands here. A card is only
          marked Won when all of its predictions win.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-line bg-panel/70 p-4 sm:p-5">
            <p className="text-[10px] leading-snug font-bold tracking-wider text-muted-2 uppercase sm:text-xs">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{stat.value}</p>
          </div>
        ))}
      </div>

      {cards.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-panel/40 px-6 py-16 text-center">
          <p className="text-sm font-semibold text-white">No settled cards yet</p>
          <p className="mt-1 text-xs text-muted">
            Cards appear here automatically once every prediction on them has a final result.
          </p>
          <Link
            href="/vip"
            className="mt-5 inline-flex min-h-10 items-center text-sm font-semibold text-brand hover:underline"
          >
            Browse live VIP cards →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const pickCount = card.picks.length;
            return (
              <article
                key={card.id}
                className="flex flex-col rounded-3xl border border-line bg-gradient-to-b from-panel-2/90 to-panel/70 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <TierBadge tier={card.tier} />
                    <span className="rounded-full border border-line bg-panel px-2 py-1 text-[10px] font-bold tracking-wider text-muted-2 uppercase">
                      {pickCount} {pickCount === 1 ? "pick" : "picks"}
                    </span>
                  </div>
                  <ResultBadge result={card.result} />
                </div>

                <Link
                  href={`/predictions/${card.id}`}
                  className="mt-3 text-base font-bold text-white hover:text-brand"
                >
                  {cardTitle(card)}
                </Link>
                <p className="mt-1 text-[11px] text-muted-2">
                  Settled {formatDate(card.updatedAt)}
                </p>

                <PickList className="mt-3" picks={card.picks} showContent />
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
