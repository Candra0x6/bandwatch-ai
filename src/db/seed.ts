import { VERIFIED_FEEDER_SEED_ROWS } from '@/lib/domain';
import { getNeonDb } from './client';
import { feederBaselinesTable, feedersTable } from './schema';

export async function seedDatabase(): Promise<{
  feedersSeeded: number;
  baselineRowsSeeded: number;
}> {
  const db = getNeonDb();
  let baselineRowsSeeded = 0;

  for (const feeder of VERIFIED_FEEDER_SEED_ROWS) {
    await db
      .insert(feedersTable)
      .values({
        id: feeder.id,
        discoCode: feeder.disco,
        businessUnit: feeder.businessUnit,
        name: feeder.name,
        state: feeder.state,
        band: feeder.band,
        promisedHours: feeder.promisedHours,
        publishedCapKwh: feeder.publishedCapKwh,
        capScheduleLabel: feeder.capScheduleLabel,
      })
      .onConflictDoUpdate({
        target: feedersTable.id,
        set: {
          discoCode: feeder.disco,
          businessUnit: feeder.businessUnit,
          name: feeder.name,
          state: feeder.state,
          band: feeder.band,
          promisedHours: feeder.promisedHours,
          publishedCapKwh: feeder.publishedCapKwh,
          capScheduleLabel: feeder.capScheduleLabel,
        },
      });

    for (const day of feeder.baselineDays) {
      await db
        .insert(feederBaselinesTable)
        .values({
          feederId: feeder.id,
          dayOffset: day.dayOffset,
          label: day.label,
          baselineHours: day.hours.toFixed(1),
          sourceLabel: 'Sample Baseline Data',
        })
        .onConflictDoUpdate({
          target: [feederBaselinesTable.feederId, feederBaselinesTable.dayOffset],
          set: {
            label: day.label,
            baselineHours: day.hours.toFixed(1),
            sourceLabel: 'Sample Baseline Data',
          },
        });
      baselineRowsSeeded += 1;
    }
  }

  return {
    feedersSeeded: VERIFIED_FEEDER_SEED_ROWS.length,
    baselineRowsSeeded,
  };
}

const isDirectExecution =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1]?.endsWith('seed.ts');

if (isDirectExecution) {
  seedDatabase()
    .then((result) => {
      process.stdout.write(
        `Seeded ${result.feedersSeeded} NERC feeders and ${result.baselineRowsSeeded} baseline rows.\n`,
      );
    })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      process.stderr.write(`Seed failed: ${message}\n`);
      process.exitCode = 1;
    });
}
