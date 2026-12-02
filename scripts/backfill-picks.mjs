import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const rows = await prisma.prediction.findMany({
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

if (rows.length === 0) {
  console.log("Every card already has at least one pick.");
} else {
  await prisma.predictionPick.createMany({
    data: rows.map((prediction) => ({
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
  console.log(`Backfilled ${rows.length} card pick(s).`);
}

await prisma.$disconnect();
