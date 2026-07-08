/**
 * One-off backfill for the auto-accept rule change:
 * 1. Mark the admin's force-assigned demo shift (created via addShift before
 *    the isManual column existed) as manual.
 * 2. Auto-accept the remaining PENDING generated shifts of PUBLISHED plans —
 *    they came from the employees' own submitted availability.
 */
import "dotenv/config";
import { prisma } from "../src/config/db";

async function main() {
  // The only pre-column manual shift in the demo data: Jul 9, 18:00–22:00.
  const manual = await prisma.shift.updateMany({
    where: {
      date: new Date("2026-07-09T00:00:00.000Z"),
      startTime: new Date("2026-07-09T18:00:00.000Z"),
    },
    data: { isManual: true },
  });

  const accepted = await prisma.shift.updateMany({
    where: {
      weeklyPlan: { status: "PUBLISHED" },
      isManual: false,
      status: "PENDING",
    },
    data: { status: "ACCEPTED" },
  });

  console.log(
    JSON.stringify({ markedManual: manual.count, autoAccepted: accepted.count })
  );
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
