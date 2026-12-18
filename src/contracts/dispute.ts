import { z } from 'zod';
import { AuditVerdictResultSchema } from './audit';
import { EscalationStageSchema, NigerianDiscoSlugSchema } from './enums';
import { FeederSupplyDetailSchema } from './feeders';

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
