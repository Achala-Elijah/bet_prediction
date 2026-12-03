"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { approvePayment, rejectPayment, reopenPayment } from "@/lib/payments";
import { aggregateResult } from "@/lib/predictions";
import { prisma } from "@/lib/prisma";
import { getViewer } from "@/lib/session";

export type AdminFormState = { ok?: boolean; error?: string; message?: string } | undefined;

async function assertAdmin() {
  const viewer = await getViewer();
  if (!viewer.user || viewer.user.role !== "ADMIN") {
    throw new Error("Unauthorized");
  }
  return viewer.user;
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the form values and try again.";
}

const pickSchema = z.object({
  league: z.string().trim().min(2, "League is required.").max(80),
  homeTeam: z.string().trim().min(2, "Home team is required.").max(60),
  awayTeam: z.string().trim().min(2, "Away team is required.").max(60),
  matchTime: z.coerce.date({ message: "Kick-off date is invalid." }),
  odds: z
    .string()
    .trim()
    .regex(/^\d{1,4}(\.\d{1,2})?\+?$/, "Odds must look like 1.75 or 20+."),
  predictionContent: z
    .string()
    .trim()
    .min(3, "Prediction content is required.")
    .max(300, "Prediction content must be 300 characters or fewer."),
  result: z.enum(["PENDING", "WON", "LOST"]).default("PENDING"),
});

const predictionSchema = z
  .object({
    title: z.string().trim().max(80).optional(),
    tier: z.enum(["FREE", "VIP", "VVIP"]),
    cardPrice: z.coerce.number().min(0, "Card price cannot be negative.").max(1_000_000).default(0),
    cardPriceNgn: z.coerce
      .number()
      .min(0, "Naira price cannot be negative.")
      .max(100_000_000)
      .default(0),
    picks: z
      .array(pickSchema)
      .min(1, "Add at least one prediction to the card.")
      .max(20, "A card can hold at most 20 predictions."),
  })
  .superRefine((data, ctx) => {
    if (data.tier === "VIP" && data.cardPrice > 0 && data.cardPriceNgn <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["cardPriceNgn"],
        message: "Enter the Naira price for this VIP card.",
      });
    }
  });

function readPredictionForm(formData: FormData) {
  let picks: unknown = [];
  try {
    picks = JSON.parse(String(formData.get("picks") ?? "[]"));
  } catch {
    picks = [];
  }

  return predictionSchema.safeParse({
    title: formData.get("title") ?? "",
    tier: formData.get("tier"),
    cardPrice: formData.get("cardPrice") ?? 0,
    cardPriceNgn: formData.get("cardPriceNgn") ?? 0,
    picks,
  });
}

/** Card-level columns mirror the earliest pick so legacy lists keep sorting correctly. */
function cardSummary(picks: z.infer<typeof pickSchema>[]) {
  const first = [...picks].sort((a, b) => a.matchTime.getTime() - b.matchTime.getTime())[0];
  return {
    league: first.league,
    homeTeam: first.homeTeam,
    awayTeam: first.awayTeam,
    matchTime: first.matchTime,
    odds: first.odds,
    predictionContent: first.predictionContent,
  };
}

function revalidatePredictionSurfaces() {
  revalidatePath("/");
  revalidatePath("/free-tips");
  revalidatePath("/vip");
  revalidatePath("/vvip");
  revalidatePath("/history");
  revalidatePath("/predictions/[id]", "page");
  revalidatePath("/admin");
  revalidatePath("/admin/predictions");
}

export async function createPredictionAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await assertAdmin();
  const parsed = readPredictionForm(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const { title, tier, cardPrice, cardPriceNgn, picks } = parsed.data;
  await prisma.prediction.create({
    data: {
      ...cardSummary(picks),
      title: title || null,
      tier,
      cardPrice: tier === "VIP" ? cardPrice : 0,
      cardPriceNgn: tier === "VIP" ? cardPriceNgn : 0,
      result: aggregateResult(picks.map((pick) => pick.result)),
      picks: { create: picks },
    },
  });
  revalidatePredictionSurfaces();
  return { ok: true, message: "Card published." };
}

export async function updatePredictionAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await assertAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing prediction id." };

  const parsed = readPredictionForm(formData);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  const { title, tier, cardPrice, cardPriceNgn, picks } = parsed.data;
  await prisma.prediction.update({
    where: { id },
    data: {
      ...cardSummary(picks),
      title: title || null,
      tier,
      cardPrice: tier === "VIP" ? cardPrice : 0,
      cardPriceNgn: tier === "VIP" ? cardPriceNgn : 0,
      result: aggregateResult(picks.map((pick) => pick.result)),
      picks: { deleteMany: {}, create: picks },
    },
  });
  revalidatePredictionSurfaces();
  return { ok: true, message: "Card updated." };
}

export async function setPredictionResultAction(
  id: string,
  result: "PENDING" | "WON" | "LOST",
): Promise<{ ok: boolean; error?: string }> {
  await assertAdmin();
  const parsed = z.enum(["PENDING", "WON", "LOST"]).safeParse(result);
  if (!parsed.success) return { ok: false, error: "Invalid result." };

  await prisma.$transaction([
    prisma.predictionPick.updateMany({
      where: { predictionId: id },
      data: { result: parsed.data },
    }),
    prisma.prediction.update({ where: { id }, data: { result: parsed.data } }),
  ]);
  revalidatePredictionSurfaces();
  return { ok: true };
}

export async function setPickResultAction(
  pickId: string,
  result: "PENDING" | "WON" | "LOST",
): Promise<{ ok: boolean; error?: string }> {
  await assertAdmin();
  const parsed = z.enum(["PENDING", "WON", "LOST"]).safeParse(result);
  if (!parsed.success) return { ok: false, error: "Invalid result." };

  const pick = await prisma.predictionPick.findUnique({
    where: { id: pickId },
    select: { predictionId: true },
  });
  if (!pick) return { ok: false, error: "Pick not found." };

  await prisma.$transaction(async (tx) => {
    await tx.predictionPick.update({ where: { id: pickId }, data: { result: parsed.data } });
    const siblings = await tx.predictionPick.findMany({
      where: { predictionId: pick.predictionId },
      select: { result: true },
    });
    await tx.prediction.update({
      where: { id: pick.predictionId },
      data: { result: aggregateResult(siblings.map((sibling) => sibling.result)) },
    });
  });

  revalidatePredictionSurfaces();
  return { ok: true };
}

export async function deletePredictionAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  await assertAdmin();
  await prisma.prediction.delete({ where: { id } });
  revalidatePredictionSurfaces();
  return { ok: true };
}

export async function approvePaymentAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  await assertAdmin();
  try {
    await approvePayment(id);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Approval failed." };
  }
  revalidatePath("/admin");
  revalidatePath("/admin/payments");
  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath("/vip");
  revalidatePath("/vvip");
  revalidatePath("/predictions/[id]", "page");
  return { ok: true };
}

export async function rejectPaymentAction(
  id: string,
  reason: string,
): Promise<{ ok: boolean; error?: string }> {
  await assertAdmin();
  const parsed = z
    .string()
    .trim()
    .min(3, "Give the user a short reason.")
    .max(300)
    .safeParse(reason);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message };

  try {
    await rejectPayment(id, parsed.data);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Rejection failed." };
  }
  revalidatePath("/admin");
  revalidatePath("/admin/payments");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function reopenPaymentAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  await assertAdmin();
  try {
    await reopenPayment(id);
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Reopen failed." };
  }
  revalidatePath("/admin");
  revalidatePath("/admin/payments");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function setUserRoleAction(
  userId: string,
  role: "ADMIN" | "USER",
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const admin = await assertAdmin();
  const parsed = z.enum(["ADMIN", "USER"]).safeParse(role);
  if (!parsed.success) return { ok: false, error: "Invalid role." };
  if (userId === admin.id) return { ok: false, error: "You cannot change your own role." };

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, email: true },
  });
  if (!target) return { ok: false, error: "User not found." };
  if (target.role === parsed.data) return { ok: true };

  if (parsed.data === "USER") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) return { ok: false, error: "At least one admin must remain." };
  }

  await prisma.user.update({ where: { id: userId }, data: { role: parsed.data } });
  revalidatePath("/admin/users");
  return {
    ok: true,
    message:
      parsed.data === "ADMIN"
        ? `${target.email} is now an admin.`
        : `${target.email} is no longer an admin.`,
  };
}

const accountLinesSchema = z
  .string()
  .trim()
  .min(3, "Add at least one payment account.")
  .max(4000)
  .refine(
    (value) =>
      value
        .split(/\r?\n/)
        .filter((line) => line.trim())
        .every((line) => line.split("|").filter((part) => part.trim()).length >= 3),
    "Use one account per line: Network | Number | ACCOUNT NAME.",
  );

const settingsSchema = z.object({
  vvipPrice: z.coerce.number().min(1, "VVIP price must be greater than zero.").max(1_000_000),
  vvipDurationDays: z.coerce.number().int().min(1).max(3650),
  ngnRate: z.coerce
    .number()
    .min(0.01, "The naira rate must be greater than zero.")
    .max(1000, "The naira rate looks too high."),
  ghanaAccounts: accountLinesSchema,
  nigeriaAccounts: accountLinesSchema,
});

export async function updateSettingsAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await assertAdmin();
  const parsed = settingsSchema.safeParse({
    vvipPrice: formData.get("vvipPrice"),
    vvipDurationDays: formData.get("vvipDurationDays"),
    ngnRate: formData.get("ngnRate"),
    ghanaAccounts: formData.get("ghanaAccounts"),
    nigeriaAccounts: formData.get("nigeriaAccounts"),
  });
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  await prisma.appSettings.upsert({
    where: { id: 1 },
    update: parsed.data,
    create: { id: 1, ...parsed.data },
  });
  revalidatePath("/admin/settings");
  revalidatePath("/upgrade");
  revalidatePath("/vip");
  revalidatePath("/vvip");
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/predictions/[id]", "page");
  return { ok: true, message: "Settings saved." };
}