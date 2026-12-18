import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  ApiErrorEnvelopeSchema,
  FeederListResponseSchema,
  SupplyReportResponseSchema,
} from '@/contracts';
import { getInMemorySupplyTrackerRepository } from '@/db/repository';
import { resetIpRateLimitStore } from '@/lib/ai/rate-limit';
import { GET as getFeeders } from '@/app/api/feeders/route';
import { POST as postFeederReport } from '@/app/api/feeders/[id]/reports/route';

const originalDatabaseUrl = process.env.DATABASE_URL;

beforeEach(() => {
  delete process.env.DATABASE_URL;
  getInMemorySupplyTrackerRepository().clear();
  resetIpRateLimitStore();
});

afterEach(() => {
  if (originalDatabaseUrl === undefined) {
    delete process.env.DATABASE_URL;
  } else {
    process.env.DATABASE_URL = originalDatabaseUrl;
  }
});

function createReportRequest(
  feederId: string,
  body: unknown,
  options?: { cookie?: string; ip?: string },
): NextRequest {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-forwarded-for': options?.ip ?? '198.51.100.77',
  };
  if (options?.cookie) {
    headers.cookie = options.cookie;
  }
  return new NextRequest(`http://localhost/api/feeders/${feederId}/reports`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
}

describe('GET /api/feeders & POST /api/feeders/[id]/reports', () => {
  it('lists feeders with filters and returns baseline separated from live community detail', async () => {
    const req = new NextRequest(
      'http://localhost/api/feeders?disco=IE&q=allen&feederId=ie-ikeja-allen',
    );
    const response = await getFeeders(req);
    expect(response.status).toBe(200);

    const parsed = FeederListResponseSchema.parse(await response.json());
    expect(parsed.data.length).toBeGreaterThanOrEqual(1);
    expect(parsed.detail?.feeder.id).toBe('ie-ikeja-allen');
    expect(parsed.detail?.baselineSeries.dataLabel).toBe('Sample Baseline Data');
    expect(parsed.detail?.liveCommunity.isCorroborated).toBe(false);
    expect(parsed.detail?.liveCommunity.provenance).toBe('sample_baseline');
  });

  it('returns 404 FEEDER_NOT_FOUND for unknown feederId', async () => {
    const res = await postFeederReport(
      createReportRequest('does-not-exist', { hoursSupplied: 12.5 }),
      { params: Promise.resolve({ id: 'does-not-exist' }) },
    );
    expect(res.status).toBe(404);
    const body = ApiErrorEnvelopeSchema.parse(await res.json());
    expect(body.error.code).toBe('FEEDER_NOT_FOUND');
  });

  it('accepts 12.5 hours, sets bw_anon_id cookie, upserts same reporter, and corroborates at 3 distinct reporters', async () => {
    const feederId = 'ie-ikeja-allen';

    const invalidStepRes = await postFeederReport(
      createReportRequest(feederId, { hoursSupplied: 12.3 }),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(invalidStepRes.status).toBe(400);

    const firstRes = await postFeederReport(
      createReportRequest(feederId, { hoursSupplied: 12.5 }, { ip: '198.51.100.1' }),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(firstRes.status).toBe(200);
    const setCookieHeader = firstRes.headers.get('set-cookie') ?? '';
    expect(setCookieHeader).toContain('bw_anon_id=');
    expect(setCookieHeader.toLowerCase()).toContain('httponly');

    const firstCookiePair = setCookieHeader.split(';')[0] ?? '';
    const firstBody = SupplyReportResponseSchema.parse(await firstRes.json());
    expect(firstBody.reportRecorded.hoursSupplied).toBe(12.5);
    expect(firstBody.reportRecorded.updated).toBe(false);
    expect(firstBody.data.liveCommunity.distinctReporters).toBe(1);
    expect(firstBody.data.liveCommunity.isCorroborated).toBe(false);

    const upsertRes = await postFeederReport(
      createReportRequest(
        feederId,
        { hoursSupplied: 13.0 },
        { cookie: firstCookiePair, ip: '198.51.100.1' },
      ),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(upsertRes.status).toBe(200);
    const upsertBody = SupplyReportResponseSchema.parse(await upsertRes.json());
    expect(upsertBody.reportRecorded.updated).toBe(true);
    expect(upsertBody.data.liveCommunity.distinctReporters).toBe(1);

    const secondRes = await postFeederReport(
      createReportRequest(
        feederId,
        { hoursSupplied: 11.5 },
        { cookie: 'bw_anon_id=reporter_two_distinct_id', ip: '198.51.100.2' },
      ),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(secondRes.status).toBe(200);
    const secondBody = SupplyReportResponseSchema.parse(await secondRes.json());
    expect(secondBody.data.liveCommunity.distinctReporters).toBe(2);
    expect(secondBody.data.liveCommunity.isCorroborated).toBe(false);

    const thirdRes = await postFeederReport(
      createReportRequest(
        feederId,
        { hoursSupplied: 12.0 },
        { cookie: 'bw_anon_id=reporter_three_distinct_id', ip: '198.51.100.3' },
      ),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(thirdRes.status).toBe(200);
    const thirdBody = SupplyReportResponseSchema.parse(await thirdRes.json());
    expect(thirdBody.data.liveCommunity.distinctReporters).toBe(3);
    expect(thirdBody.data.liveCommunity.shortfallReporters).toBe(3);
    expect(thirdBody.data.liveCommunity.isCorroborated).toBe(true);
    expect(thirdBody.data.liveCommunity.provenance).toBe('community_corroborated');
  });

  it('enforces >10 submissions per 15 minutes rate limit with 429 and Retry-After: 900', async () => {
    const feederId = 'ie-ikeja-allen';
    const spamIp = '203.0.113.99';

    for (let i = 0; i < 10; i += 1) {
      const res = await postFeederReport(
        createReportRequest(
          feederId,
          { hoursSupplied: 12.5 },
          { cookie: `bw_anon_id=spammer_cookie_${i}_123456`, ip: spamIp },
        ),
        { params: Promise.resolve({ id: feederId }) },
      );
      expect(res.status).toBe(200);
    }

    const blockedRes = await postFeederReport(
      createReportRequest(
        feederId,
        { hoursSupplied: 12.5 },
        { cookie: 'bw_anon_id=spammer_cookie_11_123456', ip: spamIp },
      ),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get('retry-after')).toBe('900');

    const blockedBody = ApiErrorEnvelopeSchema.parse(await blockedRes.json());
    expect(blockedBody.error.code).toBe('RATE_LIMITED');
  });

  it('rate-limits repeated same-cookie upserts before reaching repository writes', async () => {
    const feederId = 'ie-ikeja-allen';
    const upsertSpamIp = '203.0.113.101';
    const sameCookie = 'bw_anon_id=same_reporter_cookie_12345';

    for (let i = 0; i < 10; i += 1) {
      const res = await postFeederReport(
        createReportRequest(
          feederId,
          { hoursSupplied: i % 2 === 0 ? 12.0 : 12.5 },
          { cookie: sameCookie, ip: upsertSpamIp },
        ),
        { params: Promise.resolve({ id: feederId }) },
      );
      expect(res.status).toBe(200);
    }

    const blockedRes = await postFeederReport(
      createReportRequest(
        feederId,
        { hoursSupplied: 13.0 },
        { cookie: sameCookie, ip: upsertSpamIp },
      ),
      { params: Promise.resolve({ id: feederId }) },
    );
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get('retry-after')).toBe('900');
  });
});
