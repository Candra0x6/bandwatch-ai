import { afterEach, describe, expect, it } from 'vitest';
import {
  ApiErrorEnvelopeSchema,
  AuditCalculateResponseSchema,
  HealthResponseSchema,
} from '@/contracts';
import { SAMPLE_CASES } from '@/lib/domain';
import { getClientIp } from '@/app/api/_lib/http';
import { GET as getHealth } from '@/app/api/health/route';
import { POST as postCalculate } from '@/app/api/audit/calculate/route';

const ENV_KEYS = [
  'DATABASE_URL',
  'GOOGLE_GENERATIVE_AI_API_KEY',
  'OPENAI_API_KEY',
  'OPENROUTER_API_KEY',
  'SPITCH_API_KEY',
  'YARNGPT_API_KEY',
] as const;

const originalEnv: Record<string, string | undefined> = {};
for (const key of ENV_KEYS) {
  originalEnv[key] = process.env[key];
}

afterEach(() => {
  for (const key of ENV_KEYS) {
    const prev = originalEnv[key];
    if (prev === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = prev;
    }
  }
});

describe('GET /api/health', () => {
  it('returns runtime, persistence mode, and boolean provider flags without leaking secrets', async () => {
    delete process.env.DATABASE_URL;
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'secret-gemini-sentinel-value';
    delete process.env.OPENAI_API_KEY;
    process.env.OPENROUTER_API_KEY = 'secret-openrouter-sentinel-value';
    process.env.SPITCH_API_KEY = 'secret-spitch-sentinel-value';
    delete process.env.YARNGPT_API_KEY;

    const response = await getHealth();
    expect(response.status).toBe(200);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');

    const rawText = await response.text();
    expect(rawText).not.toContain('secret-gemini-sentinel-value');
    expect(rawText).not.toContain('secret-openrouter-sentinel-value');
    expect(rawText).not.toContain('secret-spitch-sentinel-value');

    const parsed = HealthResponseSchema.parse(JSON.parse(rawText));
    expect(parsed.ok).toBe(true);
    expect(parsed.persistence).toBe('memory');
    expect(parsed.runtime).toBe(process.version);
    expect(parsed.providersConfigured).toEqual({
      gemini: true,
      openai: false,
      openrouter: true,
      spitch: true,
      yarngpt: false,
    });
  });
});

describe('POST /api/audit/calculate', () => {
  it('reconciles Tunde, Amina, and Chinedu verdicts deterministically', async () => {
    const aminaRes = await postCalculate(
      new Request('http://localhost/api/audit/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(SAMPLE_CASES.amina.input),
      }),
    );
    expect(aminaRes.status).toBe(200);
    const aminaParsed = AuditCalculateResponseSchema.parse(await aminaRes.json());
    expect(aminaParsed.data.verdictSeverity).toBe('red');
    expect(aminaParsed.data.moneySummary.regulatedOrFairValueNaira).toBe(12025.64);
    expect(aminaParsed.data.moneySummary.varianceNaira).toBe(55974.36);
    expect(aminaParsed.data.jurisdictionStage2.level).toBe('federal_nerc');

    const tundeRes = await postCalculate(
      new Request('http://localhost/api/audit/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(SAMPLE_CASES.tunde.input),
      }),
    );
    expect(tundeRes.status).toBe(200);
    const tundeParsed = AuditCalculateResponseSchema.parse(await tundeRes.json());
    expect(tundeParsed.data.verdictSeverity).toBe('red');
    expect(tundeParsed.data.bandARemedy?.estimatedCreditNaira).toBe(13512.75);
    expect(tundeParsed.data.jurisdictionStage2.acronym).toBe('LASERC');

    const chineduRes = await postCalculate(
      new Request('http://localhost/api/audit/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(SAMPLE_CASES.chinedu.input),
      }),
    );
    expect(chineduRes.status).toBe(200);
    const chineduParsed = AuditCalculateResponseSchema.parse(await chineduRes.json());
    expect(chineduParsed.data.verdictSeverity).toBe('amber');
    expect(chineduParsed.data.prepaidAnalysis?.totalDeductionsNaira).toBe(6500);
    expect(chineduParsed.data.prepaidAnalysis?.deductionPercent).toBe(32.5);
  });

  it('returns 400 VALIDATION_ERROR on malformed JSON or invalid schema', async () => {
    const badJsonRes = await postCalculate(
      new Request('http://localhost/api/audit/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{not-valid-json',
      }),
    );
    expect(badJsonRes.status).toBe(400);
    const badJsonBody = ApiErrorEnvelopeSchema.parse(await badJsonRes.json());
    expect(badJsonBody.error.code).toBe('VALIDATION_ERROR');

    const invalidPayloadRes = await postCalculate(
      new Request('http://localhost/api/audit/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disco: 'AEDC', billedAmountNaira: -50 }),
      }),
    );
    expect(invalidPayloadRes.status).toBe(400);
    const invalidPayloadBody = ApiErrorEnvelopeSchema.parse(
      await invalidPayloadRes.json(),
    );
    expect(invalidPayloadBody.error.code).toBe('VALIDATION_ERROR');
    expect(invalidPayloadBody.error.details).toBeDefined();
  });
});

describe('getClientIp proxy header precedence', () => {
  it('prefers x-vercel-forwarded-for, then x-real-ip, then rightmost x-forwarded-for hop', () => {
    const vercelReq = new Request('http://localhost/api/health', {
      headers: {
        'x-vercel-forwarded-for': '198.51.100.200',
        'x-real-ip': '198.51.100.10',
        'x-forwarded-for': '1.2.3.4, 198.51.100.50',
      },
    });
    expect(getClientIp(vercelReq)).toBe('198.51.100.200');

    const realIpReq = new Request('http://localhost/api/health', {
      headers: {
        'x-real-ip': '198.51.100.10',
        'x-forwarded-for': '1.2.3.4, 198.51.100.50',
      },
    });
    expect(getClientIp(realIpReq)).toBe('198.51.100.10');

    const xffReq = new Request('http://localhost/api/health', {
      headers: {
        'x-forwarded-for': '1.2.3.4, 198.51.100.50',
      },
    });
    expect(getClientIp(xffReq)).toBe('198.51.100.50');
  });
});
