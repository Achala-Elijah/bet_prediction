import "server-only";
import type { Prisma, Tier } from "@prisma/client";
import { prisma } from "./prisma";
import type { TierName } from "./tier";
import { parseOdds } from "./utils";

/**
 * Metadata columns only. `predictionContent` is deliberately absent so locked
 * rows can never leak the tip through a serialized RSC payload.
 */
const cardSelect = {
  id: true,
  league: true,
  homeTeam: true,
  awayTeam: true,
  matchTime: true,
  odds: true,
  tier: true,
  result: true,
  cardPrice: true,
  createdAt: true,
} satisfies Prisma.PredictionSelect;

export type PredictionCard = Prisma.PredictionGetPayload<{ select: typeof cardSelect }> & {
  unlocked: boolean;
  predictionContent: string | null;
};

export type ViewerAccess = { tier: TierName; userId: string | null };

async function purchasedCardIds(
  rows: Prisma.PredictionGetPayload<{ select: typeof cardSelect }>[],
  viewer: ViewerAccess,
) {
  if (!viewer.userId || viewer.tier === "VVIP" || viewer.tier === "VIP") return new Set<string>();
  const vipIds = rows.filter((row) => row.tier === "VIP").map((row) => row.id);
  if (vipIds.length === 0) return new Set<string>();

  const accesses = await prisma.predictionAccess.findMany({
    where: { userId: viewer.userId, predictionId: { in: vipIds } },
    select: { predictionId: true },
  });
  return new Set(accesses.map((access) => access.predictionId));
}

function isUnlocked(
  row: Prisma.PredictionGetPayload<{ select: typeof cardSelect }>,
  viewer: ViewerAccess,
  purchased: Set<string>,
) {
  if (row.tier === "FREE") return true;
  if (viewer.tier === "VVIP") return true;
  if (row.tier === "VIP") return viewer.tier === "VIP" || purchased.has(row.id);
  return false;
}

async function attachContent(
  rows: Prisma.PredictionGetPayload<{ select: typeof cardSelect }>[],
  viewer: ViewerAccess,
): Promise<PredictionCard[]> {
  const purchased = await purchasedCardIds(rows, viewer);
  const unlockedIds = rows.filter((row) => isUnlocked(row, viewer, purchased)).map((row) => row.id);
  const contents = unlockedIds.length
    ? await prisma.prediction.findMany({
        where: { id: { in: unlockedIds } },
        select: { id: true, predictionContent: true },
      })
    : [];
  const contentById = new Map(contents.map((row) => [row.id, row.predictionContent]));

  return rows.map((row) => {
    const unlocked = isUnlocked(row, viewer, purchased);
    return {
      ...row,
      unlocked,
      predictionContent: unlocked ? (contentById.get(row.id) ?? null) : null,
    };
  });
}

export async function listPredictions(
  viewer: ViewerAccess,
  options: { tier?: Tier | "ALL"; minOdds?: number } = {},
): Promise<PredictionCard[]> {
  const where: Prisma.PredictionWhereInput = {};
  if (options.tier && options.tier !== "ALL") where.tier = options.tier;

  const rows = await prisma.prediction.findMany({
    where,
    select: cardSelect,
    orderBy: [{ matchTime: "asc" }, { createdAt: "desc" }],
  });

  const filtered = options.minOdds
    ? rows.filter((row) => parseOdds(row.odds) >= options.minOdds!)
    : rows;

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
