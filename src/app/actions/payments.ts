"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  amountInCountry,
  cardAmountInCountry,
  COUNTRY_CURRENCY,
  getPendingCardPayment,
  getPendingPayment,
  PENDING_PAYMENT_MESSAGE,
} from "@/lib/payments";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { deleteReceipt, saveReceipt, validateReceiptFile } from "@/lib/storage";

export type PaymentState = { ok?: boolean; error?: string; message?: string } | undefined;

const kindSchema = z.enum(["CARD", "VVIP"]);
const countrySchema = z.enum(["GHANA", "NIGERIA"]);

function revalidatePurchaseSurfaces() {
  revalidatePath("/");
  revalidatePath("/vip");
  revalidatePath("/vvip");
  revalidatePath("/upgrade");
  revalidatePath("/dashboard");
  revalidatePath("/predictions/[id]", "page");
}

export async function submitPaymentAction(
  _prev: PaymentState,
  formData: FormData,
): Promise<PaymentState> {
  const viewer = await getViewer();
  if (!viewer.user) return { error: "Please log in to submit a payment." };

  const parsedKind = kindSchema.safeParse(formData.get("kind"));
  const parsedCountry = countrySchema.safeParse(formData.get("country"));
  if (!parsedKind.success || !parsedCountry.success) {
    return { error: "Choose what you are paying for and your country." };
  }
  const kind = parsedKind.data;
  const country = parsedCountry.data;

  const receipt = formData.get("receipt");
  if (!(receipt instanceof File)) return { error: "Attach a screenshot of your payment receipt." };
  const invalid = validateReceiptFile(receipt);
  if (invalid) return { error: invalid };

  const settings = await getSettings();
  const userId = viewer.user.id;
  const currency = COUNTRY_CURRENCY[country];

  let amount: number;
  let predictionId: string | null = null;

  if (kind === "CARD") {
    predictionId = String(formData.get("predictionId") ?? "");
    if (!predictionId) return { error: "Missing prediction." };

    const prediction = await prisma.prediction.findUnique({
      where: { id: predictionId },
      select: { id: true, tier: true, cardPrice: true, cardPriceNgn: true },
    });
    if (!prediction || prediction.tier !== "VIP" || prediction.cardPrice <= 0) {
      return { error: "This card is not available for individual purchase." };
    }
    if (viewer.tier === "VIP" || viewer.tier === "VVIP") {
      return { error: "This card is already included in your plan." };
    }

    const owned = await prisma.predictionAccess.findUnique({
      where: { userId_predictionId: { userId, predictionId } },
    });
    if (owned) return { error: "You already own this card." };
    if (await getPendingCardPayment(userId, predictionId)) {
      return { error: PENDING_PAYMENT_MESSAGE };
    }

    amount = cardAmountInCountry(prediction, country, settings.ngnRate);
  } else {
    if (await getPendingPayment(userId, "VVIP")) {
      return { error: PENDING_PAYMENT_MESSAGE };
    }
    amount = amountInCountry(settings.vvipPrice, country, settings.ngnRate);
  }

  let receiptUrl: string | null = null;
  try {
    const uploaded = await saveReceipt(receipt);
    receiptUrl = uploaded;

    // Remote (Supabase) latency can exceed the 5s interactive default.
    await prisma.$transaction(
      async (tx) => {
        if (kind === "CARD" && predictionId) {
          const owned = await tx.predictionAccess.findUnique({
            where: { userId_predictionId: { userId, predictionId } },
          });
          if (owned) throw new Error("ALREADY_OWNED");
          const existing = await tx.paymentRequest.findFirst({
            where: { userId, predictionId, status: "PENDING" },
          });
          if (existing) throw new Error("PENDING_EXISTS");
        } else {
          const existing = await tx.paymentRequest.findFirst({
            where: { userId, tier: "VVIP", status: "PENDING" },
          });
          if (existing) throw new Error("PENDING_EXISTS");
        }

        await tx.paymentRequest.create({
          data: {
            userId,
            tier: kind === "CARD" ? "VIP" : "VVIP",
            country,
            currency,
            amount,
            predictionId,
            receiptUrl: uploaded,
          },
        });
      },
      { timeout: 20_000 },
    );
  } catch (error) {
    if (receiptUrl) {
      // A slow commit can report failure after the row landed (P2028), so check
      // before discarding the uploaded receipt.
      let saved: boolean | null = null;
      try {
        saved = Boolean(
          await prisma.paymentRequest.findFirst({ where: { userId, receiptUrl }, select: { id: true } }),
        );
      } catch {
        saved = null;
      }
      if (saved) {
        revalidatePurchaseSurfaces();
        return { ok: true, message: "Receipt submitted. An admin will review it shortly." };
      }
      if (saved === false) {
        await deleteReceipt(receiptUrl).catch(() => {});
      }
    }
    if (error instanceof Error && error.message === "PENDING_EXISTS") {
      return { error: PENDING_PAYMENT_MESSAGE };
    }
    if (error instanceof Error && error.message === "ALREADY_OWNED") {
      return { error: "You already own this card." };
    }
    console.error("submitPaymentAction failed", error);
    return { error: "We could not save your receipt. Please try again." };
  }

  revalidatePurchaseSurfaces();
  return { ok: true, message: "Receipt submitted. An admin will review it shortly." };
}
