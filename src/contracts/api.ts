import { z } from 'zod';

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

export const HealthResponseSchema = z.object({
  ok: z.literal(true),
  persistence: z.enum(['neon', 'memory']),
  runtime: z.string(),
  providersConfigured: z.object({
    gemini: z.boolean(),
    openai: z.boolean(),
    openrouter: z.boolean(),
    spitch: z.boolean(),
    yarngpt: z.boolean(),
  }),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
