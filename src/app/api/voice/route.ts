import { NextResponse } from 'next/server';
import {
  VoiceExplainRequestSchema,
  type VoiceExplainResponse,
} from '@/contracts';
import {
  NO_STORE_HEADERS,
  apiError,
  getClientIp,
  hmacSha256,
  zodFieldErrors,
} from '@/app/api/_lib/http';
import { checkIpRateLimit } from '@/lib/ai/rate-limit';
import { explainVerdictInVoice } from '@/lib/voice/explain';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VOICE_RATE_LIMIT_MAX = 30;
const VOICE_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError(400, 'VALIDATION_ERROR', 'Request body must be valid JSON.', {
      headers: NO_STORE_HEADERS,
    });
  }

  const parsed = VoiceExplainRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Invalid voice explanation request.',
      {
        details: zodFieldErrors(parsed.error),
        headers: NO_STORE_HEADERS,
      },
    );
  }

  const isUntouchedSample =
    Boolean(parsed.data.sampleCaseId) && !parsed.data.overridesApplied;

  if (!isUntouchedSample) {
    const ipHash = hmacSha256(getClientIp(request));
    const rateLimit = checkIpRateLimit({
      bucket: 'voice_explain',
      ipHash,
      maxRequests: VOICE_RATE_LIMIT_MAX,
      windowMs: VOICE_RATE_LIMIT_WINDOW_MS,
    });

    if (!rateLimit.allowed) {
      return apiError(
        429,
        'RATE_LIMITED',
        'Too many live voice requests from this connection. Please wait a few minutes and try again.',
        {
          headers: {
            ...NO_STORE_HEADERS,
            'Retry-After': String(rateLimit.retryAfterSeconds),
          },
        },
      );
    }
  }

  try {
    const data = await explainVerdictInVoice(parsed.data);
    const responseBody: VoiceExplainResponse = {
      ok: true,
      data,
    };

    return NextResponse.json(responseBody, {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    return apiError(
      500,
      'INTERNAL_ERROR',
      'Could not prepare the voice explanation right now.',
      { headers: NO_STORE_HEADERS },
    );
  }
}
