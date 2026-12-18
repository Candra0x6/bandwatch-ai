import { NextResponse } from 'next/server';
import type { ExtractResponse } from '@/contracts';
import {
  NO_STORE_HEADERS,
  apiError,
  getClientIp,
  hmacSha256,
} from '@/app/api/_lib/http';
import {
  OcrUnreadableError,
  ProviderUnavailableError,
  extractBillFromBuffer,
} from '@/lib/ai/extract-bill';
import {
  MAX_PDF_BYTES,
  validateUploadBuffer,
  type DetectedMediaType,
} from '@/lib/ai/magic-bytes';
import { checkIpRateLimit } from '@/lib/ai/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_EXTRACT_MEDIA_TYPES: readonly DetectedMediaType[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];

const EXTRACT_RATE_LIMIT_MAX = 20;
const EXTRACT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request): Promise<NextResponse> {
  const ipHash = hmacSha256(getClientIp(request));
  const rateLimit = checkIpRateLimit({
    bucket: 'audit_extract',
    ipHash,
    maxRequests: EXTRACT_RATE_LIMIT_MAX,
    windowMs: EXTRACT_RATE_LIMIT_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    return apiError(
      429,
      'RATE_LIMITED',
      'Too many bill scan requests from this connection. Please wait a few minutes or enter your figures manually.',
      {
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateLimit.retryAfterSeconds),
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
      'Request must be multipart/form-data containing a bill photo or PDF file.',
      { headers: NO_STORE_HEADERS },
    );
  }

  const fileEntry = formData.get('file');
  if (!(fileEntry instanceof File) || fileEntry.size === 0) {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'A non-empty bill photo or PDF file is required in the "file" field.',
      {
        details: { file: ['Please attach a JPEG, PNG, WEBP, or PDF electricity bill.'] },
        headers: NO_STORE_HEADERS,
      },
    );
  }

  if (fileEntry.size > MAX_PDF_BYTES * 2) {
    return apiError(
      413,
      'PAYLOAD_TOO_LARGE',
      'Uploaded file exceeds the maximum allowed upload size (1 MB for images, 3.5 MB for PDFs).',
      { headers: NO_STORE_HEADERS },
    );
  }

  const buffer = Buffer.from(await fileEntry.arrayBuffer());
  const validation = validateUploadBuffer(buffer, ALLOWED_EXTRACT_MEDIA_TYPES);

  if (!validation.ok) {
    return apiError(validation.status, validation.code, validation.message, {
      headers: NO_STORE_HEADERS,
    });
  }

  try {
    const extracted = await extractBillFromBuffer({
      buffer,
      mediaType: validation.mediaType,
      filename: fileEntry.name,
    });

    const responseBody: ExtractResponse = {
      ok: true,
      data: extracted.data,
      provider: extracted.provider,
      latencyMs: extracted.latencyMs,
    };

    return NextResponse.json(responseBody, {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch (error) {
    if (error instanceof OcrUnreadableError) {
      return apiError(422, 'OCR_UNREADABLE', error.message, {
        headers: NO_STORE_HEADERS,
      });
    }
    if (error instanceof ProviderUnavailableError) {
      return apiError(503, 'PROVIDER_UNAVAILABLE', error.message, {
        headers: NO_STORE_HEADERS,
      });
    }
    return apiError(
      500,
      'INTERNAL_ERROR',
      'Unexpected error while scanning the uploaded bill. Please enter your bill figures manually.',
      { headers: NO_STORE_HEADERS },
    );
  }
}
