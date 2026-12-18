import { randomUUID } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import {
  SupplyReportInputSchema,
  type SupplyReportResponse,
} from '@/contracts';
import {
  FeederNotFoundError,
  RateLimitError,
  getSupplyTrackerRepository,
} from '@/db/repository';
import {
  NO_STORE_HEADERS,
  apiError,
  getClientIp,
  hmacSha256,
  zodFieldErrors,
} from '@/app/api/_lib/http';
import { checkIpRateLimit } from '@/lib/ai/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ANON_COOKIE_NAME = 'bw_anon_id';
const ANON_COOKIE_MAX_AGE_SECONDS = 2_592_000;
const SAFE_ANON_ID_REGEX = /^[a-zA-Z0-9_-]{8,128}$/;
const SUPPLY_REPORT_RATE_LIMIT_MAX = 10;
const SUPPLY_REPORT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const SUPPLY_REPORT_RETRY_AFTER_SECONDS = 900;

interface RouteContext {
  readonly params: Promise<{ readonly id: string }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
): Promise<NextResponse> {
  const { id } = await context.params;
  const feederId = id.trim();

  if (!feederId) {
    return apiError(400, 'VALIDATION_ERROR', 'Feeder identifier is required.', {
      headers: NO_STORE_HEADERS,
    });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return apiError(400, 'VALIDATION_ERROR', 'Request body must be valid JSON.', {
      headers: NO_STORE_HEADERS,
    });
  }

  const parsed = SupplyReportInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      400,
      'VALIDATION_ERROR',
      'Hours supplied must be between 0 and 24 in 0.5-hour increments.',
      {
        details: zodFieldErrors(parsed.error),
        headers: NO_STORE_HEADERS,
      },
    );
  }

  const existingCookie = request.cookies.get(ANON_COOKIE_NAME)?.value?.trim();
  const hasValidCookie =
    Boolean(existingCookie) && SAFE_ANON_ID_REGEX.test(existingCookie ?? '');
  const anonId = hasValidCookie && existingCookie ? existingCookie : randomUUID();

  const clientIp = getClientIp(request);
  const reporterHash = hmacSha256(`${clientIp}|${anonId}`);
  const ipHash = hmacSha256(clientIp);

  const ipRateLimit = checkIpRateLimit({
    bucket: 'supply_reports',
    ipHash,
    maxRequests: SUPPLY_REPORT_RATE_LIMIT_MAX,
    windowMs: SUPPLY_REPORT_RATE_LIMIT_WINDOW_MS,
  });

  if (!ipRateLimit.allowed) {
    return apiError(
      429,
      'RATE_LIMITED',
      'Too many supply reports submitted from this connection. Please try again in 15 minutes.',
      {
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(SUPPLY_REPORT_RETRY_AFTER_SECONDS),
        },
      },
    );
  }

  try {
    const repository = getSupplyTrackerRepository();
    const result = await repository.recordReport({
      feederId,
      hoursSupplied: parsed.data.hoursSupplied,
      reporterHash,
      ipHash,
    });

    const payload: SupplyReportResponse = {
      ok: true,
      data: result.detail,
      reportRecorded: result.reportRecorded,
    };

    const response = NextResponse.json(payload, {
      status: 200,
      headers: NO_STORE_HEADERS,
    });

    response.cookies.set(ANON_COOKIE_NAME, anonId, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: ANON_COOKIE_MAX_AGE_SECONDS,
      secure: process.env.NODE_ENV === 'production',
    });

    return response;
  } catch (error) {
    if (error instanceof FeederNotFoundError) {
      return apiError(404, 'FEEDER_NOT_FOUND', error.message, {
        headers: NO_STORE_HEADERS,
      });
    }
    if (error instanceof RateLimitError) {
      return apiError(429, 'RATE_LIMITED', error.message, {
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(error.retryAfterSeconds),
        },
      });
    }
    return apiError(
      500,
      'INTERNAL_ERROR',
      'Unable to record your power supply report right now.',
      { headers: NO_STORE_HEADERS },
    );
  }
}
