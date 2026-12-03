import "server-only";
import type { Prisma, PredictionResult, Tier } from "@prisma/client";
import { prisma } from "./prisma";
import type { TierName } from "./tier";
import { parseOdds } from "./utils";

/**
 * Metadata columns only. Tip text is deliberately absent so locked rows can
 * never leak the picks through a serialized RSC payload.
 */
const pickMetaSelect = {
  id: true,
  predictionId: true,
  league: true,
  homeTeam: true,
  awayTeam: true,
  matchTime: true,
  odds: true,
  result: true,
} satisfies Prisma.PredictionPickSelect;

const cardSelect = {
  id: true,
  title: true,
  league: true,
  homeTeam: true,
  awayTeam: true,
  matchTime: true,
  odds: true,
  tier: true,
  result: true,
  cardPrice: true,
  cardPriceNgn: true,
  createdAt: true,
  updatedAt: true,
  picks: { select: pickMetaSelect, orderBy: [{ matchTime: "asc" }, { createdAt: "asc" }] },
} satisfies Prisma.PredictionSelect;

type CardRow = Prisma.PredictionGetPayload<{ select: typeof cardSelect }>;
type PickRow = Prisma.PredictionPickGetPayload<{ select: typeof pickMetaSelect }>;

export type PredictionPickCard = PickRow & { predictionContent: string | null };

export type PredictionCard = Omit<CardRow, "picks"> & {
  unlocked: boolean;
  predictionContent: string | null;
  picks: PredictionPickCard[];
};

export type ViewerAccess = { tier: TierName; userId: string | null };

/** Card headline: an explicit title, otherwise the first pick's fixture. */
export function cardTitle(card: PredictionCard) {
  if (card.title?.trim()) return card.title.trim();
  const first = card.picks[0];
  if (!first) return `${card.homeTeam} vs ${card.awayTeam}`;
  return first.homeTeam + " vs " + first.awayTeam;
}

/** A single league name, or a count when a card mixes competitions. */
export function cardLeagueLabel(card: PredictionCard) {
  const leagues = new Set(card.picks.map((pick) => pick.league));
  if (leagues.size === 0) return card.league;
  return leagues.size === 1 ? [...leagues][0] : `${leagues.size} leagues`;
}

/** A card is settled once every pick has a final result; a card only wins on a full house. */
export function aggregateResult(results: PredictionResult[]): PredictionResult {
  if (results.length === 0 || results.some((result) => result === "PENDING")) return "PENDING";
  return results.every((result) => result === "WON") ? "WON" : "LOST";
}

function legacyPicks(row: CardRow): PickRow[] {
  if (row.picks.length > 0) return row.picks;
  return [
    {
      id: row.id,
      predictionId: row.id,
      league: row.league,
      homeTeam: row.homeTeam,
      awayTeam: row.awayTeam,
      matchTime: row.matchTime,
      odds: row.odds,
      result: row.result,
    },
  ];
}

async function purchasedCardIds(rows: CardRow[], viewer: ViewerAccess) {
  if (!viewer.userId || viewer.tier === "VVIP" || viewer.tier === "VIP") return new Set<string>();
  const vipIds = rows.filter((row) => row.tier === "VIP").map((row) => row.id);
  if (vipIds.length === 0) return new Set<string>();

  const accesses = await prisma.predictionAccess.findMany({
    where: { userId: viewer.userId, predictionId: { in: vipIds } },
    select: { predictionId: true },
  });
  return new Set(accesses.map((access) => access.predictionId));
}

function isUnlocked(row: CardRow, viewer: ViewerAccess, purchased: Set<string>) {
  if (row.result !== "PENDING") return true;
  if (row.tier === "FREE") return true;
  if (viewer.tier === "VVIP") return true;
  if (row.tier === "VIP") return viewer.tier === "VIP" || purchased.has(row.id);
  return false;
}

async function attachContent(rows: CardRow[], viewer: ViewerAccess): Promise<PredictionCard[]> {
  const purchased = await purchasedCardIds(rows, viewer);
  const unlockedIds = rows.filter((row) => isUnlocked(row, viewer, purchased)).map((row) => row.id);

  const [cards, pickContents] = unlockedIds.length
    ? await Promise.all([
        prisma.prediction.findMany({
          where: { id: { in: unlockedIds } },
          select: { id: true, predictionContent: true },
        }),
        prisma.predictionPick.findMany({
          where: { predictionId: { in: unlockedIds } },
          select: { id: true, predictionContent: true },
        }),
      ])
    : [[], []];

  const cardContentById = new Map(cards.map((row) => [row.id, row.predictionContent]));
  const pickContentById = new Map(pickContents.map((row) => [row.id, row.predictionContent]));

  return rows.map((row) => {
    const unlocked = isUnlocked(row, viewer, purchased);
    const picks = legacyPicks(row).map((pick) => ({
      ...pick,
      predictionContent: unlocked
        ? (pickContentById.get(pick.id) ?? cardContentById.get(row.id) ?? null)
        : null,
    }));

    return {
      ...row,
      unlocked,
      predictionContent: unlocked ? (cardContentById.get(row.id) ?? null) : null,
      picks,
    };
  });
}

export async function listPredictions(
  viewer: ViewerAccess,
  options: { tier?: Tier | "ALL"; minOdds?: number; status?: "active" | "settled" } = {},
): Promise<PredictionCard[]> {
  const where: Prisma.PredictionWhereInput = {};
  if (options.tier && options.tier !== "ALL") where.tier = options.tier;
  where.result = options.status === "settled" ? { not: "PENDING" } : "PENDING";

  const rows = await prisma.prediction.findMany({
    where,
    select: cardSelect,
    orderBy: [{ matchTime: "asc" }, { createdAt: "desc" }],
  });

  const filtered = options.minOdds
    ? rows.filter((row) => parseOdds(row.odds) >= options.minOdds!)
    : rows;

  if (options.status === "settled") {
    return attachContent(
      [...filtered].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()),
      viewer,
    );
  }

  // Upcoming kick-offs first (soonest first), settled matches after (newest first).
  const now = Date.now();
  const upcoming = filtered
    .filter((row) => row.matchTime.getTime() >= now)
    .sort((a, b) => a.matchTime.getTime() - b.matchTime.getTime());
  const past = filtered
    .filter((row) => row.matchTime.getTime() < now)
    .sort((a, b) => b.matchTime.getTime() - a.matchTime.getTime());

  return attachContent([...upcoming, ...past], viewer);
}

export async function getPrediction(
  id: string,
  viewer: ViewerAccess,
): Promise<PredictionCard | null> {
  const row = await prisma.prediction.findUnique({ where: { id }, select: cardSelect });
  if (!row) return null;
  const [detail] = await attachContent([row], viewer);
  return detail;
}
