export const MAX_IMAGE_BYTES = 1_048_576;
export const MAX_PDF_BYTES = 3_670_016;
const MAX_DIMENSION_PX = 1600;
const QUALITY_STEPS = [0.82, 0.72, 0.6, 0.5] as const;

export interface PreparedDocumentUpload {
  readonly file: File;
  readonly blob: Blob;
  readonly kind: 'image' | 'pdf_statement';
  readonly originalBytes: number;
  readonly compressedBytes: number;
  readonly fileName: string;
  readonly mimeType: string;
  readonly previewUrl: string | null;
}

export class DocumentPreparationError extends Error {
  readonly code: 'UNSUPPORTED_TYPE' | 'PDF_TOO_LARGE' | 'COMPRESSION_FAILED';

  constructor(
    code: 'UNSUPPORTED_TYPE' | 'PDF_TOO_LARGE' | 'COMPRESSION_FAILED',
    message: string,
  ) {
    super(message);
    this.code = code;
  }
}

function renderBitmapToBlob(
  bitmap: ImageBitmap,
  targetWidth: number,
  targetHeight: number,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const context = canvas.getContext('2d');
    if (!context) {
      resolve(null);
      return;
    }
    context.fillStyle = 'white';
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
    canvas.toBlob((blob) => resolve(blob), 'image/jpeg', quality);
  });
}

function normalizeJpegFilename(originalName: string): string {
  const stem = originalName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${stem || 'bill-photo'}.jpg`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${Math.round(kb)} KB`;
  }
  return `${(kb / 1024).toFixed(2)} MB`;
}

export async function prepareBillDocument(file: File): Promise<PreparedDocumentUpload> {
  const mime = file.type.toLowerCase();
  const isPdf = mime === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage =
    mime.startsWith('image/') ||
    /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name);

  if (isPdf) {
    if (file.size > MAX_PDF_BYTES) {
      throw new DocumentPreparationError(
        'PDF_TOO_LARGE',
        `This PDF is ${formatFileSize(file.size)}. Please upload a PDF statement under 3.5 MB, or take a clear photo of page 1 instead.`,
      );
    }
    return {
      file,
      blob: file,
      kind: 'pdf_statement',
      originalBytes: file.size,
      compressedBytes: file.size,
      fileName: file.name,
      mimeType: 'application/pdf',
      previewUrl: null,
    };
  }

  if (!isImage) {
    throw new DocumentPreparationError(
      'UNSUPPORTED_TYPE',
      'Unsupported file format. Upload a bill photo (JPG, PNG, WEBP) or a DisCo PDF statement.',
    );
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new DocumentPreparationError(
      'COMPRESSION_FAILED',
      'We could not open this image in your browser. Try taking a standard JPG/PNG photo or entering the bill numbers manually.',
    );
  }

  try {
    const longestSide = Math.max(bitmap.width, bitmap.height);
    const baseScale = longestSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / longestSide : 1;
    let width = Math.max(1, Math.round(bitmap.width * baseScale));
    let height = Math.max(1, Math.round(bitmap.height * baseScale));

    let bestBlob: Blob | null = null;

    for (const quality of QUALITY_STEPS) {
      const candidate = await renderBitmapToBlob(bitmap, width, height, quality);
      if (candidate) {
        bestBlob = candidate;
        if (candidate.size <= MAX_IMAGE_BYTES) {
          break;
        }
      }
    }

    if (bestBlob && bestBlob.size > MAX_IMAGE_BYTES) {
      width = Math.max(1, Math.round(width * 0.75));
      height = Math.max(1, Math.round(height * 0.75));
      const reduced = await renderBitmapToBlob(bitmap, width, height, 0.5);
      if (reduced) {
        bestBlob = reduced;
      }
    }

    if (!bestBlob || bestBlob.size > MAX_IMAGE_BYTES) {
      throw new DocumentPreparationError(
        'COMPRESSION_FAILED',
        'Image remained above 1 MB after compression. Crop closer to the bill text or take a closer photo.',
      );
    }

    const safeName = normalizeJpegFilename(file.name);
    const compressedFile = new File([bestBlob], safeName, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
    const previewUrl = URL.createObjectURL(bestBlob);

    return {
      file: compressedFile,
      blob: bestBlob,
      kind: 'image',
      originalBytes: file.size,
      compressedBytes: bestBlob.size,
      fileName: safeName,
      mimeType: 'image/jpeg',
      previewUrl,
    };
  } finally {
    bitmap.close();
  }
}
