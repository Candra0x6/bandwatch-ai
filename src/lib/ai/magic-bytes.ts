export const MAX_IMAGE_BYTES = 1_048_576;
export const MAX_PDF_BYTES = 3_670_016;

export type DetectedMediaType =
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp'
  | 'application/pdf';

export type MagicByteValidationResult =
  | {
      readonly ok: true;
      readonly mediaType: DetectedMediaType;
    }
  | {
      readonly ok: false;
      readonly status: 413 | 415;
      readonly code: 'PAYLOAD_TOO_LARGE' | 'UNSUPPORTED_MEDIA_TYPE';
      readonly message: string;
    };

export function detectMagicBytes(bytes: Uint8Array): DetectedMediaType | null {
  if (bytes.byteLength >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }

  if (
    bytes.byteLength >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (
    bytes.byteLength >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  if (
    bytes.byteLength >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return 'application/pdf';
  }

  return null;
}

export function validateUploadBuffer(
  bytes: Uint8Array,
  allowedMediaTypes: readonly DetectedMediaType[],
): MagicByteValidationResult {
  const detected = detectMagicBytes(bytes);

  if (!detected || !allowedMediaTypes.includes(detected)) {
    return {
      ok: false,
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
      message: `Unsupported file content. Allowed formats: ${allowedMediaTypes.join(', ')}.`,
    };
  }

  const maxBytes = detected === 'application/pdf' ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (bytes.byteLength > maxBytes) {
    const limitLabel = detected === 'application/pdf' ? '3.5 MB' : '1 MB';
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: `Uploaded file exceeds the ${limitLabel} limit.`,
    };
  }

  return {
    ok: true,
    mediaType: detected,
  };
}
