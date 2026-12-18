import { z } from 'zod';
import { AuditVerdictResultSchema } from './audit';
import { SampleCaseIdSchema, VoiceLanguageSchema } from './enums';

export const VoiceExplainRequestSchema = z.object({
  language: VoiceLanguageSchema,
  sampleCaseId: SampleCaseIdSchema.nullable().optional(),
  overridesApplied: z.boolean().default(false),
  verdict: AuditVerdictResultSchema,
});
export type VoiceExplainRequest = z.infer<typeof VoiceExplainRequestSchema>;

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
export type VoiceExplainResponse = z.infer<typeof VoiceExplainResponseSchema>;
