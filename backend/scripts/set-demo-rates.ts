/** One-off: give seeded demo employees realistic hourly rates (24–38/h). */
import "dotenv/config";
import { prisma } from "../src/config/db";

async function main() {
  const users = await prisma.user.findMany({
    select: { id: true },
    orderBy: { email: "asc" },
  });
  let i = 0;
  for (const u of users) {
    await prisma.user.update({
      where: { id: u.id },
      data: { hourlyRate: 24 + (i % 8) * 2 },
    });
    i++;
  }
  const sample = await prisma.user.findFirst({
    select: { email: true, hourlyRate: true },
  });
  console.log(`updated ${i} users; sample:`, JSON.stringify(sample));
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
