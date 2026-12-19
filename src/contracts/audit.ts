import { z } from 'zod';
import {
  ConfidenceLevelSchema,
  CustomerClassSchema,
  DocumentTypeSchema,
  EscalationStageSchema,
  JurisdictionLevelSchema,
  NigerianDiscoSlugSchema,
  ServiceBandSchema,
  TariffSourceSchema,
  VerdictSeveritySchema,
} from './enums';

export const DeductionItemSchema = z.object({
  label: z.string(),
  amountNaira: z.number().nonnegative(),
  category: z.enum(['arrears_debt', 'vat_on_debt', 'service_charge', 'other']),
});
export type DeductionItem = z.infer<typeof DeductionItemSchema>;

export const BillExtractionFieldConfidenceSchema = z.object({
  disco: ConfidenceLevelSchema,
  documentType: ConfidenceLevelSchema,
  feederName: ConfidenceLevelSchema,
  serviceBand: ConfidenceLevelSchema,
  billedAmountNaira: ConfidenceLevelSchema,
  unitsKwh: ConfidenceLevelSchema,
  printedRateExVat: ConfidenceLevelSchema,
  deductionsTotalNaira: ConfidenceLevelSchema,
  billingMonth: ConfidenceLevelSchema,
});
export type BillExtractionFieldConfidence = z.infer<typeof BillExtractionFieldConfidenceSchema>;

export const BillExtractionSchema = z.object({
  disco: NigerianDiscoSlugSchema,
  discoNameRaw: z.string().nullable(),
  documentType: DocumentTypeSchema,
  accountNumber: z.string().nullable(),
  meterNumber: z.string().nullable(),
  feederName: z.string().nullable(),
  businessUnit: z.string().nullable(),
  stateHint: z.string().nullable(),
  tariffClassRaw: z.string().nullable(),
  customerClass: CustomerClassSchema,
  serviceBand: ServiceBandSchema.nullable(),
  billingMonth: z.string().nullable(),
  billedAmountNaira: z.number().nonnegative().nullable(),
  currentChargeNaira: z.number().nonnegative().nullable(),
  netArrearsNaira: z.number().nonnegative().nullable(),
  vatAmountNaira: z.number().nonnegative().nullable(),
  unitsKwh: z.number().nonnegative().nullable(),
  printedRateExVat: z.number().nonnegative().nullable(),
  deductions: z.array(DeductionItemSchema),
  deductionsTotalNaira: z.number().nonnegative().nullable(),
  stsToken20Digit: z.string().nullable(),
  fieldConfidence: BillExtractionFieldConfidenceSchema,
  extractionNotes: z.array(z.string()),
});
export type BillExtraction = z.infer<typeof BillExtractionSchema>;

export const ExtractResponseSchema = z.object({
  ok: z.literal(true),
  data: BillExtractionSchema,
  provider: z.enum([
    'gemini-3.8-flash',
    'gemini-3.5-flash-lite',
    'gpt-4.1-mini',
    'openrouter-gemini-flash',
    'openrouter-gpt-4o-mini',
  ]),
  latencyMs: z.number().nonnegative(),
});
export type ExtractResponse = z.infer<typeof ExtractResponseSchema>;

export const ApplianceIdSchema = z.enum([
  'led_bulb',
  'fan',
  'fridge_freezer',
  'clipper_salon',
  'television',
  'air_conditioner',
  'iron_dispenser',
]);
export type ApplianceId = z.infer<typeof ApplianceIdSchema>;

export const ApplianceEntrySchema = z.object({
  applianceId: ApplianceIdSchema,
  quantity: z.number().int().min(0).max(50),
});
export type ApplianceEntry = z.infer<typeof ApplianceEntrySchema>;

export const AuditCalculateInputSchema = z.object({
  disco: NigerianDiscoSlugSchema,
  documentType: DocumentTypeSchema,
  serviceBand: ServiceBandSchema,
  customerClass: CustomerClassSchema.default('NON_MD'),
  state: z.string().min(2),
  feederId: z.string().nullable().optional(),
  feederName: z.string().nullable().optional(),
  billingMonth: z.string().nullable().optional(),
  billedAmountNaira: z.number().positive(),
  currentChargeNaira: z.number().nonnegative().nullable().optional(),
  netArrearsNaira: z.number().nonnegative().default(0),
  unitsKwh: z.number().nonnegative().nullable().optional(),
  vatAmountNaira: z.number().nonnegative().nullable().optional(),
  deductionsTotalNaira: z.number().nonnegative().default(0),
  isNewTenantDisputingPriorDebt: z.boolean().default(false),
  tariffOverrideExVat: z.number().positive().nullable().optional(),
  capOverrideKwh: z.number().positive().nullable().optional(),
  appliances: z.array(ApplianceEntrySchema).default([]),
  loggedBandAAvgHours: z.number().min(0).max(24).nullable().optional(),
  bandAShortfallConsecutiveDays: z.number().int().min(0).max(31).default(0),
});
export type AuditCalculateInput = z.infer<typeof AuditCalculateInputSchema>;
export type AuditCalculateRawInput = z.input<typeof AuditCalculateInputSchema>;

export const MathBreakdownRowSchema = z.object({
  label: z.string().max(200),
  formula: z.string().max(200).optional(),
  amountNaira: z.number().nullable(),
  unitDetail: z.string().max(200).optional(),
  isFlagged: z.boolean().default(false),
  isTotal: z.boolean().default(false),
});
export type MathBreakdownRow = z.infer<typeof MathBreakdownRowSchema>;

export const JurisdictionTargetSchema = z.object({
  stage: EscalationStageSchema,
  level: JurisdictionLevelSchema,
  authorityName: z.string().max(200),
  acronym: z.string().max(60).nullable(),
  state: z.string().max(100),
  email: z.string().max(200).nullable(),
  emailEditableReason: z.string().max(400).nullable(),
  portalUrl: z.string().max(400).nullable(),
  phone: z.string().max(120).nullable(),
  address: z.string().max(300).nullable(),
  transitionNote: z.string().max(600).nullable(),
});
export type JurisdictionTarget = z.infer<typeof JurisdictionTargetSchema>;

export const BandARemedySummarySchema = z.object({
  promisedHours: z.literal(20),
  avgLoggedHours: z.number(),
  dailyShortfallHours: z.number(),
  requiresPublicNotice: z.boolean(),
  downgradeEligible: z.boolean(),
  recommendedTargetBand: ServiceBandSchema.nullable(),
  estimatedTariffSavingsExVat: z.number().nonnegative(),
  compensationBand: z.enum(['none', 'partial_18_to_20h', 'special_20pct_under_18h']),
  estimatedCreditKwh: z.number().nonnegative(),
  estimatedCreditNaira: z.number().nonnegative(),
  antiDebtOffsetNotice: z.string().max(600),
});
export type BandARemedySummary = z.infer<typeof BandARemedySummarySchema>;

export const AuditVerdictResultSchema = z.object({
  verdictSeverity: VerdictSeveritySchema,
  verdictBadgeLabel: z.string().max(200),
  verdictHeadline: z.string().max(1000),
  plainLanguageSummary: z.string().max(1000),
  moneySummary: z.object({
    billedOrPaidLabel: z.string().max(200),
    billedOrPaidNaira: z.number(),
    regulatedOrFairLabel: z.string().max(200),
    regulatedOrFairValueNaira: z.number(),
    varianceLabel: z.string().max(200),
    varianceNaira: z.number(),
  }),
  appliedTariffExVat: z.number(),
  appliedTariffInclVat: z.number(),
  tariffSource: TariffSourceSchema,
  appliedCapKwh: z.number().nullable(),
  capSourceLabel: z.string().max(300).nullable(),
  mathBreakdown: z.array(MathBreakdownRowSchema).max(30),
  prepaidAnalysis: z
    .object({
      impliedEnergyCostNaira: z.number(),
      expectedVatNaira: z.number(),
      grossEnergyValueNaira: z.number(),
      totalDeductionsNaira: z.number(),
      deductionPercent: z.number(),
      expectedUnitsWithoutDeductionKwh: z.number(),
      lostUnitsKwh: z.number(),
      impliedEffectiveRateExVat: z.number().nullable(),
      suspectedBandMisclassification: z.boolean(),
      flags: z.array(z.string().max(600)).max(20),
    })
    .nullable(),
  applianceCheck: z
    .object({
      estimatedMonthlyKwhMin: z.number(),
      estimatedMonthlyKwhMax: z.number(),
      estimatedMonthlyCostMaxNaira: z.number(),
      exceedsRealisticLoad: z.boolean(),
      summary: z.string().max(1000),
    })
    .nullable(),
  bandARemedy: BandARemedySummarySchema.nullable(),
  jurisdictionStage1: JurisdictionTargetSchema,
  jurisdictionStage2: JurisdictionTargetSchema,
  regulatoryCitations: z.array(z.string().max(400)).max(20),
  disclaimer: z.string().max(1000),
});
export type AuditVerdictResult = z.infer<typeof AuditVerdictResultSchema>;

export const AuditCalculateResponseSchema = z.object({
  ok: z.literal(true),
  data: AuditVerdictResultSchema,
});
export type AuditCalculateResponse = z.infer<typeof AuditCalculateResponseSchema>;
