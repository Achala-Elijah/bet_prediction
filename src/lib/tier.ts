import "server-only";
import type { Prisma, Tier } from "@prisma/client";
import { prisma } from "./prisma";

export type TierName = "FREE" | "VIP" | "VVIP";

export const TIER_RANK: Record<TierName, number> = { FREE: 0, VIP: 1, VVIP: 2 };

export const TIER_LABEL: Record<TierName, string> = {
  FREE: "Free",
  VIP: "VIP",
  VVIP: "VVIP",
};

/** Paid tier a user currently holds, based on expiry timestamps. */
export function effectiveTier(
  user: { vipExpiresAt: Date | null; vvipExpiresAt: Date | null } | null | undefined,
  now: Date = new Date(),
): TierName {
  if (!user) return "FREE";
  if (user.vvipExpiresAt && user.vvipExpiresAt > now) return "VVIP";
  if (user.vipExpiresAt && user.vipExpiresAt > now) return "VIP";
  return "FREE";
}

/** Tier hierarchy: VVIP sees VIP content, VIP never sees VVIP content. */
export function canAccess(viewer: TierName, required: Tier) {
  return TIER_RANK[viewer] >= TIER_RANK[required as TierName];
}

export function addDays(base: Date, days: number) {
  const next = new Date(base);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

/** Renewal extends from the current expiry when still active, otherwise from now. */
export function nextExpiry(current: Date | null, days: number, now: Date = new Date()) {
  const base = current && current > now ? current : now;
  return addDays(base, days);
}

/**
 * Single source of truth for granting access. Admin approval, the seeded demo
 * data and any future payment webhook must all go through this function.
 *
 * VVIP extends VVIP only; VIP extends VIP only. Visibility is derived from the
 * hierarchy in `canAccess`, so a VVIP also keeps VIP-viewing rights.
 */
export async function activateTier(
  userId: string,
  tier: Exclude<TierName, "FREE">,
  durationDays: number,
  db: Prisma.TransactionClient = prisma,
) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { vipExpiresAt: true, vvipExpiresAt: true },
  });
  if (!user) throw new Error("Cannot activate a tier for a missing user");

  const now = new Date();
  const field = tier === "VIP" ? "vipExpiresAt" : "vvipExpiresAt";
  const expiresAt = nextExpiry(user[field], durationDays, now);

  return db.user.update({
    where: { id: userId },
    data: { [field]: expiresAt },
    select: { id: true, vipExpiresAt: true, vvipExpiresAt: true },
  });
}