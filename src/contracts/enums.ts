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
