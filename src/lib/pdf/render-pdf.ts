import { renderToBuffer } from '@react-pdf/renderer';
import type { DisputePackInput } from '@/contracts';
import { formatWatDate } from '@/lib/domain';
import {
  DisputePackDocument,
  registerPdfFonts,
  type EmbeddedBillImage,
} from './DisputePackDocument';

export interface RenderDisputePackResult {
  readonly buffer: Buffer;
  readonly filename: string;
}

export async function renderDisputePackPdf(
  input: DisputePackInput,
  billImage?: EmbeddedBillImage | null,
  now: Date = new Date(),
): Promise<RenderDisputePackResult> {
  registerPdfFonts();
  const compactDate = formatWatDate(now).replace(/-/g, '');
  const filename = `bandwatch-stage-${input.stage}-dispute-${compactDate}.pdf`;

  const element = DisputePackDocument({
    input,
    billImage,
    now,
  });

  const buffer = await renderToBuffer(element);
  return { buffer, filename };
}
