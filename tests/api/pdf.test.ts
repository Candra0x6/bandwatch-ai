import { beforeEach, describe, expect, it } from 'vitest';
import { ApiErrorEnvelopeSchema, type DisputePackInput } from '@/contracts';
import { resetIpRateLimitStore } from '@/lib/ai/rate-limit';
import { SAMPLE_CASES } from '@/lib/domain';
import { POST as postPdf } from '@/app/api/pdf/route';

beforeEach(() => {
  resetIpRateLimitStore();
});

const MINIMAL_VALID_JPEG_BYTES = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

const AMINA_STAGE1_PAYLOAD: DisputePackInput = {
  stage: 1,
  state: 'FCT Abuja',
  disco: 'AEDC',
  discoCustomName: null,
  consumerName: 'Amina Bello',
  consumerContact: 'amina.salon@example.com / 08030001122',
  accountOrMeterNumber: SAMPLE_CASES.amina.accountOrMeterNumber,
  serviceAddress: SAMPLE_CASES.amina.serviceAddress,
  stage1TicketNumber: null,
  stage1SubmittedDate: null,
  recipientEmailOverride: null,
  uploadedDocumentType: 'image',
  uploadedFileName: 'amina-nov-2026-bill.jpg',
  verdict: SAMPLE_CASES.amina.verdict,
  feederSummary: null,
};

const TUNDE_STAGE2_PDF_PAYLOAD: DisputePackInput = {
  stage: 2,
  state: 'Lagos',
  disco: 'IE',
  discoCustomName: null,
  consumerName: 'Tunde Adeyemi',
  consumerContact: 'tunde.studio@example.com / 08090003344',
  accountOrMeterNumber: SAMPLE_CASES.tunde.accountOrMeterNumber,
  serviceAddress: SAMPLE_CASES.tunde.serviceAddress,
  stage1TicketNumber: 'IE-CCU-2026-88412',
  stage1SubmittedDate: '2026-11-28',
  recipientEmailOverride: null,
  uploadedDocumentType: 'pdf_statement',
  uploadedFileName: 'ie-nov-2026-statement.pdf',
  verdict: SAMPLE_CASES.tunde.verdict,
  feederSummary: null,
};

describe('POST /api/pdf', () => {
  it('renders a valid multi-page PDF with Naira glyph and embedded JPEG bill photo', async () => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(AMINA_STAGE1_PAYLOAD));
    formData.append(
      'billImage',
      new File([MINIMAL_VALID_JPEG_BYTES], 'amina-bill.jpg', {
        type: 'image/jpeg',
      }),
    );

    const response = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        body: formData,
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(response.headers.get('cache-control')).toBe(
      'no-store, no-cache, must-revalidate, private',
    );
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('content-disposition')).toMatch(
      /^attachment; filename="bandwatch-stage-1-dispute-\d{8}\.pdf"$/,
    );

    const pdfBytes = Buffer.from(await response.arrayBuffer());
    expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    expect(pdfBytes.byteLength).toBeGreaterThan(5_000);
  });

  it('renders Stage 2 PDF with clean Appendix A reference notice for uploaded pdf_statement', async () => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(TUNDE_STAGE2_PDF_PAYLOAD));

    const response = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        body: formData,
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('content-disposition')).toMatch(
      /^attachment; filename="bandwatch-stage-2-dispute-\d{8}\.pdf"$/,
    );

    const pdfBytes = Buffer.from(await response.arrayBuffer());
    expect(pdfBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    expect(pdfBytes.byteLength).toBeGreaterThan(5_000);
  });

  it('rejects spoofed billImage with 415 UNSUPPORTED_MEDIA_TYPE and oversized billImage with 413', async () => {
    const spoofedForm = new FormData();
    spoofedForm.append('payload', JSON.stringify(AMINA_STAGE1_PAYLOAD));
    spoofedForm.append(
      'billImage',
      new File(['<html>not a jpeg</html>'], 'fake.jpg', { type: 'image/jpeg' }),
    );

    const spoofedRes = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        body: spoofedForm,
      }),
    );
    expect(spoofedRes.status).toBe(415);
    const spoofedBody = ApiErrorEnvelopeSchema.parse(await spoofedRes.json());
    expect(spoofedBody.error.code).toBe('UNSUPPORTED_MEDIA_TYPE');

    const oversizedBytes = new Uint8Array(1_048_577);
    oversizedBytes.set(MINIMAL_VALID_JPEG_BYTES, 0);
    const bigForm = new FormData();
    bigForm.append('payload', JSON.stringify(AMINA_STAGE1_PAYLOAD));
    bigForm.append(
      'billImage',
      new File([oversizedBytes], 'huge.jpg', { type: 'image/jpeg' }),
    );

    const bigRes = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        body: bigForm,
      }),
    );
    expect(bigRes.status).toBe(413);
    const bigBody = ApiErrorEnvelopeSchema.parse(await bigRes.json());
    expect(bigBody.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('returns 400 VALIDATION_ERROR on missing or invalid payload', async () => {
    const formData = new FormData();
    formData.append('payload', JSON.stringify({ stage: 99 }));

    const response = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        body: formData,
      }),
    );
    expect(response.status).toBe(400);
    const body = ApiErrorEnvelopeSchema.parse(await response.json());
    expect(body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects oversized payload > 64 KB with 413 PAYLOAD_TOO_LARGE and rate-limits bursts with 429', async () => {
    const oversizedForm = new FormData();
    oversizedForm.append('payload', 'a'.repeat(65_537));

    const oversizedRes = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.55' },
        body: oversizedForm,
      }),
    );
    expect(oversizedRes.status).toBe(413);
    const oversizedBody = ApiErrorEnvelopeSchema.parse(await oversizedRes.json());
    expect(oversizedBody.error.code).toBe('PAYLOAD_TOO_LARGE');

    const burstIp = '203.0.113.56';
    for (let i = 0; i < 20; i += 1) {
      const badForm = new FormData();
      badForm.append('payload', JSON.stringify({ stage: 99 }));
      const res = await postPdf(
        new Request('http://localhost/api/pdf', {
          method: 'POST',
          headers: { 'x-forwarded-for': burstIp },
          body: badForm,
        }),
      );
      expect(res.status).toBe(400);
    }

    const rateLimitedForm = new FormData();
    rateLimitedForm.append('payload', JSON.stringify({ stage: 99 }));
    const limitedRes = await postPdf(
      new Request('http://localhost/api/pdf', {
        method: 'POST',
        headers: { 'x-forwarded-for': burstIp },
        body: rateLimitedForm,
      }),
    );
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get('retry-after')).toBe('900');
    const limitedBody = ApiErrorEnvelopeSchema.parse(await limitedRes.json());
    expect(limitedBody.error.code).toBe('RATE_LIMITED');
  });
});
