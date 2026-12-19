import { NextResponse } from 'next/server';
import type { HealthResponse } from '@/contracts';
import { getPersistenceMode } from '@/db/repository';
import { NO_STORE_HEADERS } from '@/app/api/_lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse<HealthResponse>> {
  const payload: HealthResponse = {
    ok: true,
    persistence: getPersistenceMode(),
    runtime: process.version,
    providersConfigured: {
      gemini: Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()),
      openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
      openrouter: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
      spitch: Boolean(process.env.SPITCH_API_KEY?.trim()),
      yarngpt: Boolean(process.env.YARNGPT_API_KEY?.trim()),
    },
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: NO_STORE_HEADERS,
  });
}
