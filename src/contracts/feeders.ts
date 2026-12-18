import { z } from 'zod';
import { BandARemedySummarySchema } from './audit';
import { DiscoCodeSchema, FeederProvenanceSchema, ServiceBandSchema } from './enums';

export const FeederListItemSchema = z.object({
  id: z.string().max(120),
  disco: DiscoCodeSchema,
  businessUnit: z.string().max(200),
  name: z.string().max(200),
  state: z.string().max(100),
  band: ServiceBandSchema,
  promisedHours: z.number(),
  publishedCapKwh: z.number().nullable(),
  capScheduleLabel: z.string().max(200),
});
export type FeederListItem = z.infer<typeof FeederListItemSchema>;

export const BaselineDayPointSchema = z.object({
  dayOffset: z.number().int().min(-6).max(0),
  label: z.string().max(60),
  hours: z.number().min(0).max(24),
});
export type BaselineDayPoint = z.infer<typeof BaselineDayPointSchema>;

export const LiveDayPointSchema = z.object({
  reportDateWat: z.string().max(20),
  avgHours: z.number().min(0).max(24),
  distinctReporters: z.number().int().nonnegative(),
});
export type LiveDayPoint = z.infer<typeof LiveDayPointSchema>;

export const FeederSupplyDetailSchema = z.object({
  feeder: FeederListItemSchema,
  baselineSeries: z.object({
    dataLabel: z.literal('Sample Baseline Data'),
    days: z.array(BaselineDayPointSchema).max(14),
    avgHours: z.number(),
    consecutiveShortfallDays: z.number().int().nonnegative(),
  }),
  liveCommunity: z.object({
    windowDays: z.literal(7),
    reportCount: z.number().int().nonnegative(),
    distinctReporters: z.number().int().nonnegative(),
    shortfallReporters: z.number().int().nonnegative(),
    avgHours: z.number().nullable(),
    isCorroborated: z.boolean(),
    provenance: FeederProvenanceSchema,
    dailySeries: z.array(LiveDayPointSchema).max(14),
  }),
  remedy: BandARemedySummarySchema.nullable(),
});
export type FeederSupplyDetail = z.infer<typeof FeederSupplyDetailSchema>;

export const SupplyReportInputSchema = z.object({
  hoursSupplied: z.number().min(0).max(24).multipleOf(0.5),
});
export type SupplyReportInput = z.infer<typeof SupplyReportInputSchema>;

export const SupplyReportResponseSchema = z.object({
  ok: z.literal(true),
  data: FeederSupplyDetailSchema,
  reportRecorded: z.object({
    reportDateWat: z.string(),
    hoursSupplied: z.number(),
    updated: z.boolean(),
  }),
});
export type SupplyReportResponse = z.infer<typeof SupplyReportResponseSchema>;

export const FeederListResponseSchema = z.object({
  ok: z.literal(true),
  data: z.array(FeederListItemSchema),
  detail: FeederSupplyDetailSchema.nullable().optional(),
});
export type FeederListResponse = z.infer<typeof FeederListResponseSchema>;
