// Promote an existing account to admin: npm run db:admin -- you@example.com
// Add --only to also demote every other admin, leaving exactly one admin.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const only = process.argv.includes("--only");

  if (!email || email.startsWith("--")) {
    console.error("Usage: npm run db:admin -- user@example.com [--only]");
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No account found for ${email}. Register that email on the site first, then run this again.`);
    process.exitCode = 1;
    return;
  }

  await prisma.$transaction(async (tx) => {
    if (only) {
      await tx.user.updateMany({
        where: { role: "ADMIN", id: { not: user.id } },
        data: { role: "USER" },
      });
    }
    await tx.user.update({ where: { id: user.id }, data: { role: "ADMIN" } });
  });

  const admins = await prisma.user.findMany({
    where: { role: "ADMIN" },
    select: { email: true },
    orderBy: { createdAt: "asc" },
  });

  console.log(`${email} is now an admin.`);
  console.log(`Admins: ${admins.map((admin) => admin.email).join(", ")}`);
  console.log("The role applies immediately; open /admin on the site.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());