import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const HOUR = 60 * 60 * 1000;

function offset(hours: number) {
  return new Date(Date.now() + hours * HOUR);
}

const predictions = [
  { league: "UEFA Europa League", homeTeam: "Marseille", awayTeam: "PFC Levski Sofia", matchTime: offset(5), odds: "1.62", predictionContent: "Home Over 1.5 Goals", tier: "FREE", result: "PENDING" },
  { league: "UEFA Europa League", homeTeam: "Olympiacos", awayTeam: "AC Milan", matchTime: offset(7), odds: "1.90", predictionContent: "Draw or Away", tier: "FREE", result: "PENDING" },
  { league: "UEFA Conference League", homeTeam: "Union Saint-Gilloise", awayTeam: "KKS Lech Poznan", matchTime: offset(26), odds: "2.05", predictionContent: "1X2 2UP – Home Win", tier: "FREE", result: "PENDING" },
  { league: "UEFA Champions League", homeTeam: "FC Viktoria Plzen", awayTeam: "Benfica", matchTime: offset(29), odds: "1.75", predictionContent: "Away Over 1.5 Goals", tier: "FREE", result: "PENDING" },
  { league: "Premier League", homeTeam: "Crystal Palace", awayTeam: "Real Sociedad", matchTime: offset(-30), odds: "2.20", predictionContent: "Home Total Corners – Over 3.5", tier: "FREE", result: "WON" },
  { league: "Serie A", homeTeam: "Atalanta", awayTeam: "Bologna", matchTime: offset(-54), odds: "1.85", predictionContent: "Both Teams To Score", tier: "FREE", result: "LOST" },
  { league: "La Liga", homeTeam: "Real Betis", awayTeam: "Sevilla", matchTime: offset(52), odds: "2.40", predictionContent: "Home Win or Draw", tier: "FREE", result: "PENDING" },
  { league: "Ligue 1", homeTeam: "Lille", awayTeam: "Nice", matchTime: offset(75), odds: "3.10", predictionContent: "Under 2.5 Goals", tier: "FREE", result: "PENDING" },

  { league: "Champions League", homeTeam: "Manchester City", awayTeam: "Inter", matchTime: offset(8), odds: "3.25", predictionContent: "City Win & Over 2.5 Goals", tier: "VIP", result: "PENDING", cardPrice: 30 },
  { league: "Premier League", homeTeam: "Arsenal", awayTeam: "Chelsea", matchTime: offset(31), odds: "4.50", predictionContent: "Arsenal Win & Both Teams To Score", tier: "VIP", result: "PENDING", cardPrice: 40 },
  { league: "Bundesliga", homeTeam: "Bayern Munich", awayTeam: "Dortmund", matchTime: offset(55), odds: "2.90", predictionContent: "Over 3.5 Goals", tier: "VIP", result: "PENDING", cardPrice: 30 },
  { league: "La Liga", homeTeam: "Barcelona", awayTeam: "Atletico Madrid", matchTime: offset(-26), odds: "3.40", predictionContent: "Barcelona Win & Over 1.5 Goals", tier: "VIP", result: "WON", cardPrice: 40 },
  { league: "Serie A", homeTeam: "Juventus", awayTeam: "Napoli", matchTime: offset(78), odds: "5.50", predictionContent: "Correct Score 2-1", tier: "VIP", result: "PENDING", cardPrice: 30 },

  { league: "Big Single Fixed", homeTeam: "Paris Saint-Germain", awayTeam: "Lyon", matchTime: offset(6), odds: "50+", predictionContent: "PSG Win & Over 2.5 & Both Teams To Score", tier: "VVIP", result: "PENDING" },
  { league: "Sure Double Correct Score", homeTeam: "Real Madrid", awayTeam: "Valencia", matchTime: offset(30), odds: "50+", predictionContent: "3-0 Madrid & 2-1 Madrid (Double CS)", tier: "VVIP", result: "PENDING" },
  { league: "VVIP Banker", homeTeam: "Liverpool", awayTeam: "Everton", matchTime: offset(54), odds: "28.0", predictionContent: "Liverpool Win & Over 3.5 & Salah Scores", tier: "VVIP", result: "PENDING" },
  { league: "VVIP Banker", homeTeam: "Newcastle", awayTeam: "Brighton", matchTime: offset(-50), odds: "22.0", predictionContent: "Home Win & Over 2.5 & Clean Sheet No", tier: "VVIP", result: "LOST" },
] as const;

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before seeding.");
  }
  if (adminPassword.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters.");
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", passwordHash },
    create: { email: adminEmail, name: "Baron Admin", passwordHash, role: "ADMIN" },
  });

  await prisma.appSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      currency: "GHS",
      vipPrice: 30,
      vvipPrice: 500,
      vipDurationDays: 30,
      vvipDurationDays: 30,
      paymentInstructions: "",
      ngnRate: 12,
      ghanaAccounts:
        "Telecel | 0503116441 | ABDUL RAHMAN\nMTN | 0599936841 | VICTORIA AMATSI",
      nigeriaAccounts: "Opay | 8133096304 | JULIANA APOBA",
    },
  });

  const existing = await prisma.prediction.count();
  if (existing === 0) {
    await prisma.prediction.createMany({ data: predictions.map((prediction) => ({ ...prediction })) });
    console.log(`Seeded ${predictions.length} predictions.`);
  } else {
    console.log(`Predictions already present (${existing}); skipped seeding tips.`);
  }

  const unpriced = await prisma.prediction.updateMany({
    where: { tier: "VIP", cardPrice: 0 },
    data: { cardPrice: 30 },
  });
  if (unpriced.count > 0) {
    console.log(`Set the default GHS 30 card price on ${unpriced.count} VIP prediction(s).`);
  }

  const unpicked = await prisma.prediction.findMany({
    where: { picks: { none: {} } },
    select: {
      id: true,
      league: true,
      homeTeam: true,
      awayTeam: true,
      matchTime: true,
      odds: true,
      predictionContent: true,
      result: true,
    },
  });
  if (unpicked.length > 0) {
    await prisma.predictionPick.createMany({
      data: unpicked.map((prediction) => ({
        predictionId: prediction.id,
        league: prediction.league,
        homeTeam: prediction.homeTeam,
        awayTeam: prediction.awayTeam,
        matchTime: prediction.matchTime,
        odds: prediction.odds,
        predictionContent: prediction.predictionContent,
        result: prediction.result,
      })),
    });
    console.log(`Backfilled ${unpicked.length} existing card pick(s).`);
  }

  console.log(`Admin ready: ${admin.email} (role ${admin.role})`);
  console.log("Seed complete. Demo VVIP price is intentionally high; adjust in /admin/settings.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });