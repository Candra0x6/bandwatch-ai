import { createHmac, randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import type { z } from 'zod';
import type { ApiErrorCode, ApiErrorEnvelope } from '@/contracts';

export const NO_STORE_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store, private',
  'X-Content-Type-Options': 'nosniff',
};

const EPHEMERAL_SECRET_SYMBOL = Symbol.for('bandwatch.ephemeralReportHashSecret');

type GlobalWithSecret = typeof globalThis & {
  [EPHEMERAL_SECRET_SYMBOL]?: string;
};

function getHashSecret(): string {
  const configured = process.env.REPORT_HASH_SECRET?.trim();
  if (configured) {
    return configured;
  }
  const g = globalThis as GlobalWithSecret;
  if (!g[EPHEMERAL_SECRET_SYMBOL]) {
    g[EPHEMERAL_SECRET_SYMBOL] = randomBytes(32).toString('hex');
  }
  return g[EPHEMERAL_SECRET_SYMBOL];
}

export function hmacSha256(value: string): string {
  return createHmac('sha256', getHashSecret()).update(value).digest('hex');
}

function getRightmostForwardedIp(headerValue: string | null): string | null {
  if (!headerValue) {
    return null;
  }
  const hops = headerValue
    .split(',')
    .map((hop) => hop.trim())
    .filter((hop) => hop.length > 0);
  return hops.length > 0 ? (hops[hops.length - 1] ?? null) : null;
}

export function getClientIp(request: Request): string {
  const vercelIp = getRightmostForwardedIp(request.headers.get('x-vercel-forwarded-for'));
  if (vercelIp) {
    return vercelIp;
  }
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }
  const forwardedIp = getRightmostForwardedIp(request.headers.get('x-forwarded-for'));
  if (forwardedIp) {
    return forwardedIp;
  }
  return '127.0.0.1';
}

export function zodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const details: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join('.') : '_root';
    const existing = details[key];
    if (existing) {
      existing.push(issue.message);
    } else {
      details[key] = [issue.message];
    }
  }
  return details;
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  options?: {
    details?: Record<string, string[]>;
    headers?: HeadersInit;
  },
): NextResponse<ApiErrorEnvelope> {
  const body: ApiErrorEnvelope = {
    ok: false,
    error: {
      code,
      message,
      ...(options?.details && Object.keys(options.details).length > 0
        ? { details: options.details }
        : {}),
    },
  };
  return NextResponse.json(body, {
    status,
    headers: options?.headers,
  });
}
