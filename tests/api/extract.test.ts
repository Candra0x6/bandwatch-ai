import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiErrorEnvelopeSchema,
  ExtractResponseSchema,
  type BillExtraction,
} from '@/contracts';
import { resetIpRateLimitStore } from '@/lib/ai/rate-limit';

const mockGenerateText = vi.fn();

vi.mock('ai', async (importOriginal) => {
  const actual = await importOriginal<typeof import('ai')>();
  return {
    ...actual,
    generateText: (...args: unknown[]) => mockGenerateText(...args),
  };
});

import { POST as postExtract } from '@/app/api/audit/extract/route';

const VALID_JPEG_HEADER = new Uint8Array([
  0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
]);

const VALID_PDF_BYTES = new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF');

const SAMPLE_EXTRACTION: BillExtraction = {
  disco: 'AEDC',
  discoNameRaw: 'Abuja Electricity Distribution Company',
  documentType: 'ESTIMATED_BILL',
  accountNumber: '0159004821901',
  meterNumber: null,
  feederName: 'AT3_H21_PL_PL',
  businessUnit: 'Lugbe',
  stateHint: 'FCT Abuja',
  tariffClassRaw: 'C-Non MD',
  customerClass: 'NON_MD',
  serviceBand: 'C',
  billingMonth: 'November 2026',
  billedAmountNaira: 68000,
  currentChargeNaira: 68000,
  netArrearsNaira: 0,
  vatAmountNaira: 4744.19,
  unitsKwh: null,
  printedRateExVat: 51.79,
  deductions: [],
  deductionsTotalNaira: 0,
  stsToken20Digit: null,
  fieldConfidence: {
    disco: 'high',
    documentType: 'high',
    feederName: 'medium',
    serviceBand: 'high',
    billedAmountNaira: 'high',
    unitsKwh: 'low',
    printedRateExVat: 'medium',
    deductionsTotalNaira: 'high',
    billingMonth: 'high',
  },
  extractionNotes: ['Paper estimated bill scanned clearly.'],
};

function makeMultipartRequest(file: File, ip = '198.51.100.10'): Request {
  const formData = new FormData();
  formData.append('file', file);
  return new Request('http://localhost/api/audit/extract', {
    method: 'POST',
    headers: { 'x-forwarded-for': ip },
    body: formData,
  });
}

const originalGoogleKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
const originalOpenAiKey = process.env.OPENAI_API_KEY;
const originalOpenRouterKey = process.env.OPENROUTER_API_KEY;

beforeEach(() => {
  mockGenerateText.mockReset();
  resetIpRateLimitStore();
});

afterEach(() => {
  if (originalGoogleKey === undefined) {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  } else {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = originalGoogleKey;
  }
  if (originalOpenAiKey === undefined) {
    delete process.env.OPENAI_API_KEY;
  } else {
    process.env.OPENAI_API_KEY = originalOpenAiKey;
  }
  if (originalOpenRouterKey === undefined) {
    delete process.env.OPENROUTER_API_KEY;
  } else {
    process.env.OPENROUTER_API_KEY = originalOpenRouterKey;
  }
});

describe('POST /api/audit/extract', () => {
  it('rejects spoofed .jpg containing HTML bytes with 415 UNSUPPORTED_MEDIA_TYPE', async () => {
    const spoofedFile = new File(
      ['<!doctype html><html><body>not an image</body></html>'],
      'bill.jpg',
      { type: 'image/jpeg' },
    );

    const response = await postExtract(makeMultipartRequest(spoofedFile));
    expect(response.status).toBe(415);
    expect(response.headers.get('cache-control')).toBe('no-store, private');

    const body = ApiErrorEnvelopeSchema.parse(await response.json());
    expect(body.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');
    expect(mockGenerateText).not.toHaveBeenCalled();
  });

  it('rejects JPEG larger than 1 MB with 413 PAYLOAD_TOO_LARGE', async () => {
    const oversized = new Uint8Array(1_048_577);
    oversized.set(VALID_JPEG_HEADER, 0);
    const bigFile = new File([oversized], 'big-bill.jpg', { type: 'image/jpeg' });

    const response = await postExtract(makeMultipartRequest(bigFile));
    expect(response.status).toBe(413);

    const body = ApiErrorEnvelopeSchema.parse(await response.json());
    expect(body.error.code).toBe('PAYLOAD_TOO_LARGE');
    expect(mockGenerateText).not.toHaveBeenCalled();
  });

  it('returns 503 PROVIDER_UNAVAILABLE with manual-entry guidance when no AI key is configured', async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;

    const jpegFile = new File([VALID_JPEG_HEADER], 'bill.jpg', { type: 'image/jpeg' });
    const response = await postExtract(makeMultipartRequest(jpegFile));
    expect(response.status).toBe(503);

    const body = ApiErrorEnvelopeSchema.parse(await response.json());
    expect(body.error.code).toBe('PROVIDER_UNAVAILABLE');
    expect(body.error.message.toLowerCase()).toContain('manual');
  });

  it('extracts bill fields with gemini-3.8-flash and returns Cache-Control: no-store, private', async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'test-google-key';
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    mockGenerateText.mockResolvedValueOnce({ output: SAMPLE_EXTRACTION });

    const jpegFile = new File([VALID_JPEG_HEADER], 'amina-bill.jpg', {
      type: 'image/jpeg',
    });
    const response = await postExtract(makeMultipartRequest(jpegFile));
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store, private');

    const body = ExtractResponseSchema.parse(await response.json());
    expect(body.provider).toBe('gemini-3.8-flash');
    expect(body.data.disco).toBe('AEDC');
    expect(body.data.billedAmountNaira).toBe(68000);
    expect(mockGenerateText).toHaveBeenCalledTimes(1);
  });

  it('cascades from Gemini models to gpt-4.1-mini with store: false and strictJsonSchema: true', async () => {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = 'test-google-key';
    process.env.OPENAI_API_KEY = 'test-openai-key';
    delete process.env.OPENROUTER_API_KEY;

    mockGenerateText
      .mockRejectedValueOnce(new Error('Gemini 3.8 rate limited'))
      .mockRejectedValueOnce(new Error('Gemini 3.5 timeout'))
      .mockResolvedValueOnce({ output: SAMPLE_EXTRACTION });

    const pdfFile = new File([VALID_PDF_BYTES], 'statement.pdf', {
      type: 'application/pdf',
    });
    const response = await postExtract(makeMultipartRequest(pdfFile));
    expect(response.status).toBe(200);

    const body = ExtractResponseSchema.parse(await response.json());
    expect(body.provider).toBe('gpt-4.1-mini');
    expect(mockGenerateText).toHaveBeenCalledTimes(3);

    const thirdCallArg = mockGenerateText.mock.calls[2]?.[0] as {
      providerOptions?: { openai?: { store?: boolean; strictJsonSchema?: boolean } };
    };
    expect(thirdCallArg.providerOptions?.openai?.store).toBe(false);
    expect(thirdCallArg.providerOptions?.openai?.strictJsonSchema).toBe(true);
  });

  it('extracts bill fields via OpenRouter Gemini Flash when OPENROUTER_API_KEY is configured', async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    process.env.OPENROUTER_API_KEY = 'test-openrouter-key';
    mockGenerateText.mockResolvedValueOnce({ output: SAMPLE_EXTRACTION });

    const jpegFile = new File([VALID_JPEG_HEADER], 'amina-bill.jpg', {
      type: 'image/jpeg',
    });
    const response = await postExtract(makeMultipartRequest(jpegFile));
    expect(response.status).toBe(200);

    const body = ExtractResponseSchema.parse(await response.json());
    expect(body.provider).toBe('openrouter-gemini-flash');
    expect(body.data.disco).toBe('AEDC');
    expect(mockGenerateText).toHaveBeenCalledTimes(1);
  });

  it('enforces IP burst rate limiting with 429 RATE_LIMITED', async () => {
    delete process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    delete process.env.OPENAI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;

    const jpegFile = new File([VALID_JPEG_HEADER], 'bill.jpg', { type: 'image/jpeg' });
    const burstIp = '203.0.113.44';

    for (let i = 0; i < 20; i += 1) {
      const res = await postExtract(makeMultipartRequest(jpegFile, burstIp));
      expect(res.status).toBe(503);
    }

    const limitedRes = await postExtract(makeMultipartRequest(jpegFile, burstIp));
    expect(limitedRes.status).toBe(429);
    expect(Number(limitedRes.headers.get('retry-after'))).toBeGreaterThan(0);

    const limitedBody = ApiErrorEnvelopeSchema.parse(await limitedRes.json());
    expect(limitedBody.error.code).toBe('RATE_LIMITED');
  });
});
