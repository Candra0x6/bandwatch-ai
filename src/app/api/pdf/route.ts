import { NextResponse } from 'next/server';
import { DisputePackInputSchema } from '@/contracts';
import {
  NO_STORE_HEADERS,
  apiError,
  getClientIp,
  hmacSha256,
  zodFieldErrors,
} from '@/app/api/_lib/http';
import {
  MAX_IMAGE_BYTES,
  validateUploadBuffer,
  type DetectedMediaType,
} from '@/lib/ai/magic-bytes';
import { checkIpRateLimit } from '@/lib/ai/rate-limit';
import type { EmbeddedBillImage } from '@/lib/pdf/DisputePackDocument';
import { renderDisputePackPdf } from '@/lib/pdf/render-pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_PDF_IMAGE_TYPES: readonly DetectedMediaType[] = [
  'image/jpeg',
  'image/png',
];
const MAX_PAYLOAD_BYTES = 65_536;
const PDF_RATE_LIMIT_MAX = 20;
const PDF_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const PDF_RETRY_AFTER_SECONDS = 900;

export async function POST(request: Request): Promise<NextResponse> {
  const ipHash = hmacSha256(getClientIp(request));
  const rateLimit = checkIpRateLimit({
    bucket: 'pdf_generate',
    ipHash,
    maxRequests: PDF_RATE_LIMIT_MAX,
    windowMs: PDF_RATE_LIMIT_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    return apiError(
      429,
      'RATE_LIMITED',
      'Too many PDF dispute pack requests from this connection. Please wait 15 minutes and try again.',
      {
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(PDF_RETRY_AFTER_SECONDS),
        },
      },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Request must be multipart/form-data containing a JSON "payload" field.',
      { headers: NO_STORE_HEADERS },
    );
  }

  const rawPayloadField = formData.get('payload');
  if (typeof rawPayloadField !== 'string' || rawPayloadField.trim().length === 0) {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Missing required JSON string field "payload".',
      {
        details: { payload: ['Dispute pack payload is required.'] },
        headers: NO_STORE_HEADERS,
      },
    );
  }

  if (Buffer.byteLength(rawPayloadField, 'utf8') > MAX_PAYLOAD_BYTES) {
    return apiError(
      413,
      'PAYLOAD_TOO_LARGE',
      'Dispute pack payload exceeds the 64 KB limit.',
      { headers: NO_STORE_HEADERS },
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawPayloadField);
  } catch {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Field "payload" must contain valid JSON.',
      {
        details: { payload: ['Invalid JSON syntax.'] },
        headers: NO_STORE_HEADERS,
      },
    );
  }

  const parsedInput = DisputePackInputSchema.safeParse(parsedJson);
  if (!parsedInput.success) {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Invalid dispute pack details. Please check the highlighted fields.',
      {
        details: zodFieldErrors(parsedInput.error),
        headers: NO_STORE_HEADERS,
      },
    );
  }

  let billImage: EmbeddedBillImage | null = null;
  const imageEntry = formData.get('billImage');

  if (imageEntry instanceof File && imageEntry.size > 0) {
    if (imageEntry.size > MAX_IMAGE_BYTES * 2) {
      return apiError(
        413,
        'PAYLOAD_TOO_LARGE',
        'Bill image exceeds the 1 MB attachment limit.',
        { headers: NO_STORE_HEADERS },
      );
    }

    const buffer = Buffer.from(await imageEntry.arrayBuffer());
    const validation = validateUploadBuffer(buffer, ALLOWED_PDF_IMAGE_TYPES);

    if (!validation.ok) {
      return apiError(validation.status, validation.code, validation.message, {
        headers: NO_STORE_HEADERS,
      });
    }

    billImage = {
      data: buffer,
      format: validation.mediaType === 'image/png' ? 'png' : 'jpg',
    };
  }

  try {
    const { buffer, filename } = await renderDisputePackPdf(parsedInput.data, billImage);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Cache-Control': 'no-store, no-cache, must-revalidate, private',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return apiError(
      500,
      'PDF_GENERATION_FAILED',
      'Unable to generate the Official PDF Dispute Pack right now. Please try again.',
      { headers: NO_STORE_HEADERS },
    );
  }
}
