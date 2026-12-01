import "server-only";
import { prisma } from "./prisma";

export type AppSettingsRecord = Awaited<ReturnType<typeof getSettings>>;

const DEFAULTS = {
  id: 1,
  currency: "GHS",
  vipPrice: 30,
  vvipPrice: 500,
  vipDurationDays: 30,
  vvipDurationDays: 30,
  paymentInstructions: "",
  ngnRate: 12,
  ghanaAccounts: "Telecel | 0503116441 | ABDUL RAHMAN\nMTN | 0599936841 | VICTORIA AMATSI",
  nigeriaAccounts: "Opay | 8133096304 | JULIANA APOBA",
};

export async function getSettings() {
  const existing = await prisma.appSettings.findUnique({ where: { id: 1 } });
  if (existing) return existing;
  return prisma.appSettings.upsert({
    where: { id: 1 },
    update: {},
    create: DEFAULTS,
  });
}
