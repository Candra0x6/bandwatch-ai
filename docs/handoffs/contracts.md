# Shared Boundary Contracts — BandWatch AI

This file is the **single source of truth** for everything that crosses a role boundary. Role 1 implements these exact schemas in `src/contracts/` (using `zod@4.6.7`). Roles 2, 3, and 4 build strictly against these contracts so Wave 2 runs in parallel without guesswork.

> **Contract Change Rule:** Never diverge silently from this file. If a role needs a new field, endpoint, or status code, post a `[CCR]` to the PM/Coordinator. The PM updates this file first, routes the `src/contracts/` update to Role 1, and notifies all consumers.

---

## 1. Canonical Domain Enums & Primitives (`src/contracts/enums.ts`)

```ts
import { z } from 'zod';

export const DiscoCodeSchema = z.enum(['AEDC', 'IE', 'EKEDC', 'OTHER']);
export type DiscoCode = z.infer<typeof DiscoCodeSchema>;

export const NigerianDiscoSlugSchema = z.enum([
  'AEDC',
  'IE',
  'EKEDC',
  'IBEDC',
  'EEDC',
  'BEDC',
  'PHED',
  'KEDCO',
  'KAEDCO',
  'JED',
  'YEDC',
  'ABA_POWER',
  'OTHER',
]);
export type NigerianDiscoSlug = z.infer<typeof NigerianDiscoSlugSchema>;

export const ServiceBandSchema = z.enum(['A', 'B', 'C', 'D', 'E', 'R1']);
export type ServiceBand = z.infer<typeof ServiceBandSchema>;

export const CustomerClassSchema = z.enum(['NON_MD', 'MD1', 'MD2', 'R1_LIFELINE']);
export type CustomerClass = z.infer<typeof CustomerClassSchema>;

export const DocumentTypeSchema = z.enum([
  'ESTIMATED_BILL',
  'POSTPAID_METERED',
  'PREPAID_RECEIPT',
  'PREPAID_SMS',
]);
export type DocumentType = z.infer<typeof DocumentTypeSchema>;

export const ConfidenceLevelSchema = z.enum(['high', 'medium', 'low']);
export type ConfidenceLevel = z.infer<typeof ConfidenceLevelSchema>;

export const VerdictSeveritySchema = z.enum(['red', 'amber', 'green']);
export type VerdictSeverity = z.infer<typeof VerdictSeveritySchema>;

export const VoiceLanguageSchema = z.enum(['en', 'pcm', 'yo', 'ha', 'ig']);
export type VoiceLanguage = z.infer<typeof VoiceLanguageSchema>;

export const SampleCaseIdSchema = z.enum(['tunde', 'amina', 'chinedu']);
export type SampleCaseId = z.infer<typeof SampleCaseIdSchema>;

export const FeederProvenanceSchema = z.enum([
  'sample_baseline',
  'live_uncorroborated',
  'community_corroborated',
]);
export type FeederProvenance = z.infer<typeof FeederProvenanceSchema>;

export const JurisdictionLevelSchema = z.enum([
  'disco_ccu',
  'state_regulator',
  'federal_nerc',
]);
export type JurisdictionLevel = z.infer<typeof JurisdictionLevelSchema>;

export const EscalationStageSchema = z.union([z.literal(1), z.literal(2)]);
export type EscalationStage = z.infer<typeof EscalationStageSchema>;

export const TariffSourceSchema = z.enum(['verified_default', 'manual_override']);
export type TariffSource = z.infer<typeof TariffSourceSchema>;
```

---

## 2. Standard API Error Envelope (`src/contracts/api.ts`)

Every non-2xx JSON response from `src/app/api/**` uses this exact envelope:

```ts
export const ApiErrorCodeSchema = z.enum([
  'VALIDATION_ERROR',
  'UNSUPPORTED_MEDIA_TYPE',
  'PAYLOAD_TOO_LARGE',
  'OCR_UNREADABLE',
  'PROVIDER_UNAVAILABLE',
  'FEEDER_NOT_FOUND',
  'RATE_LIMITED',
  'PDF_GENERATION_FAILED',
  'INTERNAL_ERROR',
]);
export type ApiErrorCode = z.infer<typeof ApiErrorCodeSchema>;

export const ApiErrorEnvelopeSchema = z.object({
  ok: z.literal(false),
  error: z.object({
    code: ApiErrorCodeSchema,
    message: z.string(),
    details: z.record(z.string(), z.array(z.string())).optional(),
  }),
});
export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>;
```

---

## 3. Canonical HTTP Endpoints (7 Routes Total)

### 3.1 `GET /api/health`
- **Response `200 OK`:**
```ts
export const HealthResponseSchema = z.object({
  ok: z.literal(true),
  persistence: z.enum(['neon', 'memory']),
  runtime: z.string(),
  providersConfigured: z.object({
    gemini: z.boolean(),
    openai: z.boolean(),
    spitch: z.boolean(),
    yarngpt: z.boolean(),
  }),
});
```

---

### 3.2 `POST /api/audit/extract` (Multimodal Bill & Prepaid Receipt Vision OCR)
- **Request:** `multipart/form-data`
  - `file` (`File`, required):
    - Allowed images: `image/jpeg`, `image/png`, `image/webp` — max **`1_048_576` bytes (1 MB)** after client Canvas compression.
    - Allowed PDFs: `application/pdf` — max **`3_670_016` bytes (3.5 MB)**.
    - Server validates **raw magic bytes** (`FF D8 FF`, `89 50 4E 47 0D 0A 1A 0A`, `52 49 46 46 ... 57 45 42 50`, or `25 50 44 46 2D`).
- **Headers:** Response MUST set `Cache-Control: no-store, private`. Zero disk/DB/object-storage persistence.
- **Schema (`src/contracts/audit.ts`):**
```ts
export const DeductionItemSchema = z.object({
  label: z.string(),
  amountNaira: z.number().nonnegative(),
  category: z.enum(['arrears_debt', 'vat_on_debt', 'service_charge', 'other']),
});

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
  provider: z.enum(['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gpt-4.1-mini']),
  latencyMs: z.number().nonnegative(),
});
```
- **Error Statuses:** `400 VALIDATION_ERROR`, `413 PAYLOAD_TOO_LARGE`, `415 UNSUPPORTED_MEDIA_TYPE`, `422 OCR_UNREADABLE`, `429 RATE_LIMITED`, `503 PROVIDER_UNAVAILABLE`.

---

### 3.3 `POST /api/audit/calculate` (Deterministic Billing, Cap & Prepaid Audit Engine)
- **Request:** `application/json` (`AuditCalculateInputSchema`)
```ts
export const ApplianceEntrySchema = z.object({
  applianceId: z.enum([
    'led_bulb',
    'fan',
    'fridge_freezer',
    'clipper_salon',
    'television',
    'air_conditioner',
    'iron_dispenser',
  ]),
  quantity: z.number().int().min(0).max(50),
});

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
```
- **Response `200 OK` (`AuditVerdictResultSchema` wrapped in `{ ok: true, data }`):**
```ts
export const MathBreakdownRowSchema = z.object({
  label: z.string(),
  formula: z.string().optional(),
  amountNaira: z.number().nullable(),
  unitDetail: z.string().optional(),
  isFlagged: z.boolean().default(false),
  isTotal: z.boolean().default(false),
});

export const JurisdictionTargetSchema = z.object({
  stage: EscalationStageSchema,
  level: JurisdictionLevelSchema,
  authorityName: z.string(),
  acronym: z.string().nullable(),
  state: z.string(),
  email: z.string().nullable(),
  emailEditableReason: z.string().nullable(),
  portalUrl: z.string().nullable(),
  phone: z.string().nullable(),
  address: z.string().nullable(),
  transitionNote: z.string().nullable(),
});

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
  antiDebtOffsetNotice: z.string(),
});

export const AuditVerdictResultSchema = z.object({
  verdictSeverity: VerdictSeveritySchema,
  verdictBadgeLabel: z.string(),
  verdictHeadline: z.string(),
  plainLanguageSummary: z.string(),
  moneySummary: z.object({
    billedOrPaidLabel: z.string(),
    billedOrPaidNaira: z.number(),
    regulatedOrFairLabel: z.string(),
    regulatedOrFairValueNaira: z.number(),
    varianceLabel: z.string(),
    varianceNaira: z.number(),
  }),
  appliedTariffExVat: z.number(),
  appliedTariffInclVat: z.number(),
  tariffSource: TariffSourceSchema,
  appliedCapKwh: z.number().nullable(),
  capSourceLabel: z.string().nullable(),
  mathBreakdown: z.array(MathBreakdownRowSchema),
  prepaidAnalysis: z.object({
    impliedEnergyCostNaira: z.number(),
    expectedVatNaira: z.number(),
    grossEnergyValueNaira: z.number(),
    totalDeductionsNaira: z.number(),
    deductionPercent: z.number(),
    expectedUnitsWithoutDeductionKwh: z.number(),
    lostUnitsKwh: z.number(),
    impliedEffectiveRateExVat: z.number().nullable(),
    suspectedBandMisclassification: z.boolean(),
    flags: z.array(z.string()),
  }).nullable(),
  applianceCheck: z.object({
    estimatedMonthlyKwhMin: z.number(),
    estimatedMonthlyKwhMax: z.number(),
    estimatedMonthlyCostMaxNaira: z.number(),
    exceedsRealisticLoad: z.boolean(),
    summary: z.string(),
  }).nullable(),
  bandARemedy: BandARemedySummarySchema.nullable(),
  jurisdictionStage1: JurisdictionTargetSchema,
  jurisdictionStage2: JurisdictionTargetSchema,
  regulatoryCitations: z.array(z.string()),
  disclaimer: z.string(),
});
export type AuditVerdictResult = z.infer<typeof AuditVerdictResultSchema>;
```

---

### 3.4 `POST /api/voice` (5-Language Nigerian Voice Explainer)
- **Request:** `application/json`
```ts
export const VoiceExplainRequestSchema = z.object({
  language: VoiceLanguageSchema,
  sampleCaseId: SampleCaseIdSchema.nullable().optional(),
  overridesApplied: z.boolean().default(false),
  verdict: AuditVerdictResultSchema,
});
export type VoiceExplainRequest = z.infer<typeof VoiceExplainRequestSchema>;
```
- **Response `200 OK`:**
```ts
export const VoiceExplainResponseSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    mode: z.enum(['audio_url', 'audio_base64', 'transcript_only']),
    audioUrl: z.string().nullable(),
    audioBase64: z.string().nullable(),
    mimeType: z.literal('audio/mpeg'),
    transcript: z.string(),
    language: VoiceLanguageSchema,
    provider: z.enum(['static_sample', 'spitch', 'yarngpt', 'openai', 'fallback']),
    cached: z.boolean(),
  }),
});
```
- **Short-Circuit Rule:** When `sampleCaseId` is `'tunde' | 'amina' | 'chinedu'` AND `overridesApplied === false`, return `mode: 'audio_url'`, `audioUrl: '/samples/audio/${sampleCaseId}-${language}.mp3'`, `provider: 'static_sample'`, `cached: true` (0 external API calls).

---

### 3.5 `GET /api/feeders` & `POST /api/feeders/[id]/reports` (20-Hour Band A Supply Tracker)
- **`GET /api/feeders?disco=AEDC|IE|EKEDC&q=...&feederId=...`**
```ts
export const FeederListItemSchema = z.object({
  id: z.string(),
  disco: DiscoCodeSchema,
  businessUnit: z.string(),
  name: z.string(),
  state: z.string(),
  band: ServiceBandSchema,
  promisedHours: z.number(),
  publishedCapKwh: z.number().nullable(),
  capScheduleLabel: z.string(),
});

export const BaselineDayPointSchema = z.object({
  dayOffset: z.number().int().min(-6).max(0),
  label: z.string(),
  hours: z.number().min(0).max(24),
});

export const LiveDayPointSchema = z.object({
  reportDateWat: z.string(),
  avgHours: z.number().min(0).max(24),
  distinctReporters: z.number().int().nonnegative(),
});

export const FeederSupplyDetailSchema = z.object({
  feeder: FeederListItemSchema,
  baselineSeries: z.object({
    dataLabel: z.literal('Sample Baseline Data'),
    days: z.array(BaselineDayPointSchema),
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
    dailySeries: z.array(LiveDayPointSchema),
  }),
  remedy: BandARemedySummarySchema.nullable(),
});
```
- **`POST /api/feeders/[id]/reports`**
  - Request JSON: `{ hoursSupplied: z.number().min(0).max(24).multipleOf(0.5) }`
  - Cookie behavior: reads `bw_anon_id` cookie or generates a fresh UUID (`HttpOnly; SameSite=Lax; Secure` in prod; `Path=/; Max-Age=2592000`).
  - Rate Limit: max 10 submissions per `ip_hash` in 15 minutes (`429 RATE_LIMITED` + `Retry-After: 900`).
  - Response `200 OK`: `{ ok: true, data: FeederSupplyDetail, reportRecorded: { reportDateWat: string, hoursSupplied: number, updated: boolean } }`.

---

### 3.6 `POST /api/pdf` (Official PDF Dispute Pack)
- **Request:** `multipart/form-data`
  - `payload`: JSON string matching `DisputePackInputSchema`:
```ts
export const DisputePackInputSchema = z.object({
  stage: EscalationStageSchema,
  state: z.string().min(2),
  disco: NigerianDiscoSlugSchema,
  discoCustomName: z.string().nullable().optional(),
  consumerName: z.string().min(2).max(120),
  consumerContact: z.string().min(5).max(120),
  accountOrMeterNumber: z.string().max(40).nullable().optional(),
  serviceAddress: z.string().max(240).nullable().optional(),
  stage1TicketNumber: z.string().max(80).nullable().optional(),
  stage1SubmittedDate: z.string().max(30).nullable().optional(),
  recipientEmailOverride: z.string().email().nullable().optional(),
  uploadedDocumentType: z.enum(['image', 'pdf_statement', 'none']).default('none'),
  uploadedFileName: z.string().max(160).nullable().optional(),
  verdict: AuditVerdictResultSchema,
  feederSummary: FeederSupplyDetailSchema.nullable().optional(),
});
export type DisputePackInput = z.infer<typeof DisputePackInputSchema>;
```
  - `billImage` (`File`, optional): JPEG or PNG `<= 1_048_576` bytes (validated via magic bytes; embedded on Page 2 / Appendix A). If `uploadedDocumentType === 'pdf_statement'`, Page 2 renders a structured reference notice instructing the consumer to attach the original PDF statement.
- **Response `200 OK`:** Binary `application/pdf` with headers:
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="bandwatch-stage-<1|2>-dispute-<YYYYMMDD>.pdf"`
  - `Cache-Control: no-store, no-cache, must-revalidate, private`
  - `X-Content-Type-Options: nosniff`

---

## 4. Pure Client-Safe Domain Exports (`src/lib/domain/index.ts`)

Role 1 exports pure, browser-safe (zero Node/DB imports) modules so both Role 2 (server APIs) and Role 3 (instant UI previews/sample cards/mailto links) share identical logic:
- `ALL_NIGERIAN_DISCOS`, `MYTO_TARIFFS`, `VAT_RATE` (`0.075`), `getDefaultTariffExVat(disco, band, customerClass)`
- `VERIFIED_FEEDERS` (all 30 NERC Order 307/2022 feeders for AEDC, IE, EKEDC) + `getFeederById(id)`
- `APPLIANCE_CATALOG` + `estimateApplianceLoad(appliances)`
- `STATE_REGULATORS` (all 17 transitioned states) + `NERC_FORUM_OFFICES` + `DISCO_CCU_CONTACTS` + `resolveJurisdiction(stage, disco, state, recipientEmailOverride?)`
- `calculateAuditVerdict(input: AuditCalculateInput): AuditVerdictResult`
- `evaluateBandASupply(avgHours, consecutiveDays, feederBand, disco, monthlyKwhBasis): BandARemedySummary`
- `SAMPLE_CASES` (`tunde`, `amina`, `chinedu` — reconciled fixtures + pre-computed verdicts + 15 static localized transcripts)
- `buildDisputeLetterContent(input: DisputePackInput)` & `buildMailtoHref(input: DisputePackInput)`
- `ADMINISTRATIVE_DISCLAIMER` (single canonical text string reused identically in UI and PDF footer)

---

## 5. Canonical Environment Variables (`.env.example`)

```bash
GOOGLE_GENERATIVE_AI_API_KEY=
OPENAI_API_KEY=
SPITCH_API_KEY=
YARNGPT_API_KEY=
DATABASE_URL=
REPORT_HASH_SECRET=
```

No other environment variables or feature flags may be added without explicit user approval.
