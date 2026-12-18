import { NextResponse } from 'next/server';
import {
  AuditCalculateInputSchema,
  type AuditCalculateResponse,
} from '@/contracts';
import { calculateAuditVerdict } from '@/lib/domain';
import { NO_STORE_HEADERS, apiError, zodFieldErrors } from '@/app/api/_lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError(400, 'VALIDATION_ERROR', 'Request body must be valid JSON.', {
      headers: NO_STORE_HEADERS,
    });
  }

  const parsed = AuditCalculateInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Invalid audit input. Please check the highlighted fields.',
      {
        details: zodFieldErrors(parsed.error),
        headers: NO_STORE_HEADERS,
      },
    );
  }

  const verdict = calculateAuditVerdict(parsed.data);
  const responseBody: AuditCalculateResponse = {
    ok: true,
    data: verdict,
  };

  return NextResponse.json(responseBody, {
    status: 200,
    headers: NO_STORE_HEADERS,
  });
}
