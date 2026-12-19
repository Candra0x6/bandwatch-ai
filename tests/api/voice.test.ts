import fs from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { VoiceExplainResponseSchema } from '@/contracts';
import { SAMPLE_CASES } from '@/lib/domain';
import { resetIpRateLimitStore } from '@/lib/ai/rate-limit';
import { getVoiceAudioCache } from '@/lib/voice/cache';

const mockSpitchGenerate = vi.fn();
const mockSpitchToneMark = vi.fn();
const mockGenerateText = vi.fn();
const mockGenerateSpeech = vi.fn();

vi.mock('spitch', () => {
  return {
    default: class MockSpitch {
      readonly speech = {
        generate: (...args: unknown[]) => mockSpitchGenerate(...args),
      };
      readonly text = {
        toneMark: (...args: unknown[]) => mockSpitchToneMark(...args),
      };
    },
  };
});

vi.mock('ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ai')>();
  return {
    ...actual,
    generateText: (...args: unknown[]) => mockGenerateText(...args),
    generateSpeech: (...args: unknown[]) => mockGenerateSpeech(...args),
  };
});

import { POST as postVoice } from '@/app/api/voice/route';

const ENV_KEYS = [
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

const originalFetch = globalThis.fetch;

beforeEach(() => {
  mockSpitchGenerate.mockReset();
  mockSpitchToneMark.mockReset();
  mockGenerateText.mockReset();
  mockGenerateSpeech.mockReset();
  resetIpRateLimitStore();
  getVoiceAudioCache().clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
  for (const key of ENV_KEYS) {
    const prev = originalEnv[key];
    if (prev === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = prev;
    }
  }
});

describe('POST /api/voice', () => {
  it('returns static_sample audio_url when pre-generated sample MP3 exists on disk', async () => {
    delete process.env.SPITCH_API_KEY;
    delete process.env.YARNGPT_API_KEY;
    vi.spyOn(fs, 'existsSync').mockReturnValue(true);

    const response = await postVoice(
      new Request('http://localhost/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: 'ha',
          sampleCaseId: 'amina',
          overridesApplied: false,
          verdict: SAMPLE_CASES.amina.verdict,
        }),
      }),
    );

    expect(response.status).toBe(200);
    const parsed = VoiceExplainResponseSchema.parse(await response.json());
    expect(parsed.data.mode).toBe('audio_url');
    expect(parsed.data.audioUrl).toBe('/samples/audio/amina-ha.mp3');
    expect(parsed.data.provider).toBe('static_sample');
    expect(parsed.data.cached).toBe(true);
    expect(parsed.data.transcript).toBe(SAMPLE_CASES.amina.transcripts.ha);
    expect(mockSpitchGenerate).not.toHaveBeenCalled();
  });

  it('degrades cleanly to HTTP 200 transcript_only when sample MP3 is missing and keys are unset', async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.SPITCH_API_KEY;
    delete process.env.YARNGPT_API_KEY;
    vi.spyOn(fs, 'existsSync').mockReturnValue(false);

    const response = await postVoice(
      new Request('http://localhost/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: 'pcm',
          sampleCaseId: 'amina',
          overridesApplied: false,
          verdict: SAMPLE_CASES.amina.verdict,
        }),
      }),
    );

    expect(response.status).toBe(200);
    const parsed = VoiceExplainResponseSchema.parse(await response.json());
    expect(parsed.data.mode).toBe('transcript_only');
    expect(parsed.data.audioUrl).toBeNull();
    expect(parsed.data.audioBase64).toBeNull();
    expect(parsed.data.provider).toBe('fallback');
    expect(parsed.data.cached).toBe(true);
    expect(parsed.data.transcript).toContain('₦55,974.36');
  });

  it('uses Spitch with Accept: audio/mpeg, Yoruba toneMark, and SHA-256 LRU cache on live audits', async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    process.env.SPITCH_API_KEY = 'test-spitch-key';
    delete process.env.YARNGPT_API_KEY;

    const fakeMp3Bytes = new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x01]);
    mockSpitchToneMark.mockResolvedValue({
      request_id: 'tm-1',
      text: 'Àmínà, owó iná rẹ jẹ́ ₦68,000.00 àti àṣejù ₦55,974.36.',
    });
    mockSpitchGenerate.mockResolvedValue(new Response(fakeMp3Bytes));

    const payload = {
      language: 'yo' as const,
      sampleCaseId: null,
      overridesApplied: true,
      verdict: SAMPLE_CASES.amina.verdict,
    };

    const firstRes = await postVoice(
      new Request('http://localhost/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    );

    expect(firstRes.status).toBe(200);
    const firstParsed = VoiceExplainResponseSchema.parse(await firstRes.json());
    expect(firstParsed.data.mode).toBe('audio_base64');
    expect(firstParsed.data.provider).toBe('spitch');
    expect(firstParsed.data.cached).toBe(false);
    expect(firstParsed.data.audioBase64).toBe(Buffer.from(fakeMp3Bytes).toString('base64'));
    expect(mockSpitchToneMark).toHaveBeenCalledTimes(1);
    expect(mockSpitchGenerate).toHaveBeenCalledTimes(1);

    const [genParams, genOptions] = mockSpitchGenerate.mock.calls[0] as [
      { format: string; voice: string; language: string },
      { headers: { Accept: string } },
    ];
    expect(genParams.format).toBe('mp3');
    expect(genParams.voice).toBe('sade');
    expect(genParams.language).toBe('yo');
    expect(genOptions.headers.Accept).toBe('audio/mpeg');

    const secondRes = await postVoice(
      new Request('http://localhost/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    );

    expect(secondRes.status).toBe(200);
    const secondParsed = VoiceExplainResponseSchema.parse(await secondRes.json());
    expect(secondParsed.data.cached).toBe(true);
    expect(mockSpitchGenerate).toHaveBeenCalledTimes(1);
  });

  it('fails over from Spitch to YarnGPT streaming conversation endpoint', async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    process.env.SPITCH_API_KEY = 'test-spitch-key';
    process.env.YARNGPT_API_KEY = 'test-yarngpt-key';

    mockSpitchGenerate.mockRejectedValueOnce(new Error('Spitch 503'));

    const yarnMp3Bytes = new Uint8Array([0xff, 0xfb, 0x90, 0x64, 0x00, 0x00]);
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(yarnMp3Bytes, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      }),
    );
    globalThis.fetch = mockFetch as unknown as typeof fetch;

    const response = await postVoice(
      new Request('http://localhost/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: 'ig',
          sampleCaseId: null,
          overridesApplied: true,
          verdict: SAMPLE_CASES.chinedu.verdict,
        }),
      }),
    );

    expect(response.status).toBe(200);
    const parsed = VoiceExplainResponseSchema.parse(await response.json());
    expect(parsed.data.mode).toBe('audio_base64');
    expect(parsed.data.provider).toBe('yarngpt');
    expect(parsed.data.audioBase64).toBe(Buffer.from(yarnMp3Bytes).toString('base64'));
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.yarngpt.ai/api/v1/streaming/conversation');
    expect(init.method).toBe('POST');
    const headers = init.headers as Record<string, string>;
    expect(headers['Idempotency-Key']).toBeTruthy();
  });

  it('separates untrusted verdict JSON into user prompt with explicit system boundary', async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'test-google-key';
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.SPITCH_API_KEY;
    delete process.env.YARNGPT_API_KEY;

    mockGenerateText.mockResolvedValueOnce({
      text: 'Amina, AEDC billed you ₦68,000.00 instead of ₦12,025.64, an overcharge of ₦55,974.36. Send Stage 1 to AEDC Customer Care first.',
    });

    const response = await postVoice(
      new Request('http://localhost/api/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: 'en',
          sampleCaseId: null,
          overridesApplied: true,
          verdict: SAMPLE_CASES.amina.verdict,
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(mockGenerateText).toHaveBeenCalledTimes(1);
    const callArg = mockGenerateText.mock.calls[0]?.[0] as {
      system?: string;
      prompt?: string;
    };
    expect(callArg.system).toContain('untrusted data');
    expect(() => JSON.parse(callArg.prompt ?? '')).not.toThrow();
  });
});
