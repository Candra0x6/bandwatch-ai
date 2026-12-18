import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const feedersTable = pgTable('feeders', {
  id: text('id').primaryKey(),
  discoCode: text('disco_code').notNull(),
  businessUnit: text('business_unit').notNull(),
  name: text('name').notNull(),
  state: text('state').notNull(),
  band: text('band').notNull(),
  promisedHours: integer('promised_hours').notNull().default(20),
  publishedCapKwh: integer('published_cap_kwh'),
  capScheduleLabel: text('cap_schedule_label').notNull(),
});

export const feederBaselinesTable = pgTable(
  'feeder_baselines',
  {
    id: serial('id').primaryKey(),
    feederId: text('feeder_id')
      .notNull()
      .references(() => feedersTable.id, { onDelete: 'cascade' }),
    dayOffset: integer('day_offset').notNull(),
    label: text('label').notNull(),
    baselineHours: numeric('baseline_hours', { precision: 4, scale: 1 }).notNull(),
    sourceLabel: text('source_label').notNull().default('Sample Baseline Data'),
  },
  (table) => [
    uniqueIndex('feeder_baselines_feeder_offset_uidx').on(
      table.feederId,
      table.dayOffset,
    ),
  ],
);

export const supplyReportsTable = pgTable(
  'supply_reports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    feederId: text('feeder_id')
      .notNull()
      .references(() => feedersTable.id, { onDelete: 'cascade' }),
    reportDateWat: text('report_date_wat').notNull(),
    hoursSupplied: numeric('hours_supplied', { precision: 4, scale: 1 }).notNull(),
    reporterHash: text('reporter_hash').notNull(),
    ipHash: text('ip_hash').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    check(
      'supply_reports_hours_range_chk',
      sql`${table.hoursSupplied} >= 0 AND ${table.hoursSupplied} <= 24`,
    ),
    uniqueIndex('supply_reports_feeder_date_reporter_uidx').on(
      table.feederId,
      table.reportDateWat,
      table.reporterHash,
    ),
    index('supply_reports_ip_created_idx').on(table.ipHash, table.createdAt),
    index('supply_reports_feeder_date_idx').on(
      table.feederId,
      table.reportDateWat,
    ),
  ],
);
