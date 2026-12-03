import "server-only";
import type { Tier } from "@prisma/client";
import { prisma } from "./prisma";
import { activateTier } from "./tier";

export const PENDING_PAYMENT_MESSAGE =
  "You already have a payment awaiting admin approval. Access is granted as soon as it is reviewed.";

export const COUNTRY_CURRENCY = { GHANA: "GHS", NIGERIA: "NGN" } as const;

export type PaymentCountryName = keyof typeof COUNTRY_CURRENCY;

/**
 * Fixed naira prices for the standard price points. Nigeria is not a straight
 * conversion of the cedi price; any other amount falls back to the configured
 * cedi-to-naira rate.
 */
const NGN_FIXED_PRICES: Record<number, number> = {
  30: 5_000,
  40: 8_000,
  500: 60_000,
};

/** Ghana is billed in cedis; Nigeria uses fixed prices or the fallback rate. */
export function amountInCountry(
  amountGhs: number,
  country: PaymentCountryName,
  ngnRate: number,
) {
  if (country === "GHANA") return amountGhs;
  return NGN_FIXED_PRICES[amountGhs] ?? Math.round(amountGhs * ngnRate);
}

/**
 * A VIP card can carry its own Naira price set by the admin. Older cards
 * without one fall back to the GHS-based conversion.
 */
export function cardAmountInCountry(
  card: { cardPrice: number; cardPriceNgn: number },
  country: PaymentCountryName,
  ngnRate: number,
) {
  if (country === "GHANA") return card.cardPrice;
  if (card.cardPriceNgn > 0) return card.cardPriceNgn;
  return amountInCountry(card.cardPrice, country, ngnRate);
}

export function getPendingPayment(userId: string, tier?: Tier) {
  return prisma.paymentRequest.findFirst({
    where: { userId, status: "PENDING", ...(tier ? { tier } : {}) },
    orderBy: { createdAt: "desc" },
  });
}

export function getPendingCardPayment(userId: string, predictionId: string) {
  return prisma.paymentRequest.findFirst({
    where: { userId, predictionId, status: "PENDING" },
    orderBy: { createdAt: "desc" },
  });
}

const REFERENCE_SUFFIX = /[^a-z0-9]/gi;

function referenceSuffix(id: string) {
  return id.replace(REFERENCE_SUFFIX, "").slice(-6).toUpperCase();
}

/**
 * Short code the customer puts on the transfer (MoMo/bank reference or note).
 * Derived from the record it pays for, so checkout, admin review and dashboard
 * show the same code without storing it.
 */
export function vipCardReference(predictionId: string) {
  return `BBT-VIP-${referenceSuffix(predictionId)}`;
}

export function vvipReference(userId: string) {
  return `BBT-VVIP-${referenceSuffix(userId)}`;
}

export function paymentReference(payment: {
  tier: Tier;
  userId: string;
  predictionId: string | null;
}) {
  if (payment.tier === "VVIP") return vvipReference(payment.userId);
  if (payment.predictionId) return vipCardReference(payment.predictionId);
  return null;
}

/**
 * Approves a payment and grants access. This is the only approval entry point:
 * the admin UI calls it today, and a future payment-gateway webhook must call
 * the same function with the provider's request id, so both paths stay identical.
 *
 * VVIP requests start a membership; VIP requests unlock the single card they
 * were paid for. Legacy VIP requests without a card still activate membership.
 */
export async function approvePayment(requestId: string) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.paymentRequest.findUnique({ where: { id: requestId } });
    if (!payment) throw new Error("Payment request not found");
    if (payment.status !== "PENDING") throw new Error("This payment has already been reviewed");
    if (payment.tier === "FREE") throw new Error("Free tier cannot be purchased");

    const settings = await tx.appSettings.findUnique({ where: { id: 1 } });

    const updated = await tx.paymentRequest.update({
      where: { id: requestId },
      data: { status: "APPROVED", reviewedAt: new Date(), rejectionReason: null },
    });

    if (payment.tier === "VVIP") {
      await activateTier(
        payment.userId,
        "VVIP",
        settings?.vvipDurationDays ?? 30,
        tx,
      );
    } else if (payment.predictionId) {
      await tx.predictionAccess.upsert({
        where: {
          userId_predictionId: { userId: payment.userId, predictionId: payment.predictionId },
        },
        update: {},
        create: { userId: payment.userId, predictionId: payment.predictionId },
      });
    } else {
      await activateTier(payment.userId, "VIP", settings?.vipDurationDays ?? 30, tx);
    }

    return updated;
  });
}

export async function rejectPayment(requestId: string, reason: string) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.paymentRequest.findUnique({ where: { id: requestId } });
    if (!payment) throw new Error("Payment request not found");
    if (payment.status !== "PENDING") throw new Error("This payment has already been reviewed");

    return tx.paymentRequest.update({
      where: { id: requestId },
      data: { status: "REJECTED", rejectionReason: reason, reviewedAt: new Date() },
    });
  });
}

/**
 * Moves a rejected request back into the review queue. Approved payments are
 * intentionally not reopened: their access grant would have to be revoked first.
 */
export async function reopenPayment(requestId: string) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.paymentRequest.findUnique({ where: { id: requestId } });
    if (!payment) throw new Error("Payment request not found");
    if (payment.status !== "REJECTED") {
      throw new Error("Only rejected payments can be set back to pending");
    }

    return tx.paymentRequest.update({
      where: { id: requestId },
      data: { status: "PENDING", reviewedAt: null, rejectionReason: null },
    });
  });
}
