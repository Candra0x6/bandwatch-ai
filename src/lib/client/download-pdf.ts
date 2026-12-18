export interface PdfDownloadOutcome {
  readonly method: 'share' | 'download' | 'new_tab';
  readonly filename: string;
  readonly guidance: string;
}

function isIosSafariBrowser(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent;
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return isIos;
}

export function extractFilenameFromHeader(
  disposition: string | null,
  fallback: string,
): string {
  if (!disposition) {
    return fallback;
  }
  const match = disposition.match(/filename="?([^";]+)"?/i);
  const parsed = match?.[1]?.trim();
  return parsed && parsed.length > 0 ? parsed : fallback;
}

export async function downloadPdfBlob(
  blob: Blob,
  filename: string,
): Promise<PdfDownloadOutcome> {
  const pdfFile = new File([blob], filename, { type: 'application/pdf' });

  if (
    isIosSafariBrowser() &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [pdfFile] })
  ) {
    try {
      await navigator.share({
        files: [pdfFile],
        title: 'BandWatch AI Official Dispute Pack',
      });
      return {
        method: 'share',
        filename,
        guidance: 'Shared via iOS Share Sheet — choose Save to Files or Mail.',
      };
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return {
          method: 'share',
          filename,
          guidance: 'Share sheet dismissed — tap Download Official PDF Pack to save anytime.',
        };
      }
    }
  }

  const blobUrl = URL.createObjectURL(blob);
  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 60_000);

  if (isIosSafariBrowser()) {
    const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
    if (opened) {
      return {
        method: 'new_tab',
        filename,
        guidance: 'PDF opened in a new tab — tap the Share icon and choose Save to Files.',
      };
    }
  }

  const anchor = document.createElement('a');
  anchor.href = blobUrl;
  anchor.download = filename;
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  return {
    method: 'download',
    filename,
    guidance: `Saved ${filename} to your device downloads folder.`,
  };
}
