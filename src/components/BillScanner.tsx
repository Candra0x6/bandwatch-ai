'use client';

import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FileText,
  Keyboard,
  Loader2,
  RefreshCw,
  Shield,
  Upload,
} from 'lucide-react';
import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { ExtractResponseSchema, type BillExtraction } from '@/contracts';
import { cn } from '@/lib/client/cn';
import {
  DocumentPreparationError,
  formatFileSize,
  prepareBillDocument,
  type PreparedDocumentUpload,
} from '@/lib/client/image-compress';
import { ArcheBadge, ArcheEyebrow, ArcheSquare } from './ArchePrimitives';

type ScanStage = 'idle' | 'compressing' | 'extracting' | 'preparing' | 'error';

export interface BillScannerProps {
  readonly uploadedDoc: PreparedDocumentUpload | null;
  readonly onDocumentPrepared: (doc: PreparedDocumentUpload | null) => void;
  readonly onExtractionComplete: (
    extraction: BillExtraction,
    doc: PreparedDocumentUpload,
  ) => void;
  readonly onManualEntry: () => void;
}

export function BillScanner({
  uploadedDoc,
  onDocumentPrepared,
  onExtractionComplete,
  onManualEntry,
}: BillScannerProps) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const [scanStage, setScanStage] = useState<ScanStage>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const processSelectedFile = useCallback(
    async (file: File) => {
      setErrorMessage(null);
      setScanStage('compressing');

      let prepared: PreparedDocumentUpload;
      try {
        prepared = await prepareBillDocument(file);
        onDocumentPrepared(prepared);
      } catch (error) {
        setScanStage('error');
        if (error instanceof DocumentPreparationError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            'Could not prepare this document in your browser. Try a clearer photo or enter your bill numbers manually.',
          );
        }
        return;
      }

      setScanStage('extracting');

      try {
        const formData = new FormData();
        formData.append('file', prepared.file, prepared.fileName);

        const response = await fetch('/api/audit/extract', {
          method: 'POST',
          body: formData,
        });

        const rawBody: unknown = await response.json().catch(() => null);

        if (!response.ok) {
          const message =
            typeof rawBody === 'object' &&
            rawBody !== null &&
            'error' in rawBody &&
            typeof (rawBody as { error?: { message?: unknown } }).error?.message === 'string'
              ? (rawBody as { error: { message: string } }).error.message
              : 'We could not read the Naira figures clearly from this bill.';
          setScanStage('error');
          setErrorMessage(message);
          return;
        }

        const parsed = ExtractResponseSchema.safeParse(rawBody);
        if (!parsed.success) {
          setScanStage('error');
          setErrorMessage(
            'Bill scan returned incomplete fields. You can retake a clearer photo or enter the bill numbers manually.',
          );
          return;
        }

        setScanStage('preparing');
        onExtractionComplete(parsed.data.data, prepared);
        setScanStage('idle');
      } catch {
        setScanStage('error');
        setErrorMessage(
          'Network or AI vision service is temporarily unavailable. Enter your bill numbers manually below to run the exact NERC calculation immediately.',
        );
      }
    },
    [onDocumentPrepared, onExtractionComplete],
  );

  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const isScanning =
    scanStage === 'compressing' || scanStage === 'extracting' || scanStage === 'preparing';

  const scanSteps = [
    {
      id: 'compressing',
      label: 'Compressing photo & stripping EXIF/GPS in browser',
      done: scanStage === 'extracting' || scanStage === 'preparing',
      active: scanStage === 'compressing',
    },
    {
      id: 'extracting',
      label: 'Reading DisCo, service band & Naira figures',
      done: scanStage === 'preparing',
      active: scanStage === 'extracting',
    },
    {
      id: 'preparing',
      label: 'Preparing editable review card',
      done: false,
      active: scanStage === 'preparing',
    },
  ] as const;

  return (
    <section
      aria-labelledby="scanner-heading"
      className="relative bg-arche-surface p-5 sm:p-7"
    >
      <ArcheSquare className="pointer-events-none" />

      <div className="relative space-y-2">
        <ArcheEyebrow text="STEP 1 · UPLOAD OR SNAP BILL / PREPAID RECEIPT" />
        <h2
          id="scanner-heading"
          className="font-serif text-[1.875rem] leading-[1.08] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.375rem]"
        >
          Scan your Nigerian electricity bill or token slip
        </h2>
        <p className="arche-mono text-xs leading-relaxed text-app-muted sm:text-sm">
          Works with AEDC, Ikeja Electric, Eko Electric, and all Nigerian DisCo estimated bills,
          thermal prepaid receipts, OPay/bank token SMS screenshots, or PDF statements.
        </p>
      </div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Take photo of electricity bill"
      />
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*,application/pdf"
        onChange={handleFileInputChange}
        className="sr-only"
        aria-label="Upload electricity bill photo or PDF"
      />

      {isScanning ? (
        <div
          role="status"
          aria-live="polite"
          className="relative mt-5 border border-dashed border-arche-accent bg-app-wash p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {uploadedDoc?.previewUrl ? (
              <div className="relative h-28 w-28 shrink-0 overflow-hidden border border-dashed border-arche-line bg-arche-bg">
                <Image
                  src={uploadedDoc.previewUrl}
                  alt="Uploaded electricity bill preview"
                  width={112}
                  height={112}
                  unoptimized
                  className="h-full w-full object-cover opacity-65"
                />
              </div>
            ) : null}

            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2.5">
                <Loader2
                  className="h-5 w-5 animate-spin text-arche-accent motion-reduce:animate-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="font-serif text-xl font-normal text-arche-ink">
                  Auditing your bill document…
                </p>
              </div>
              <ol className="arche-mono space-y-2 text-xs sm:text-sm">
                {scanSteps.map((step, index) => (
                  <li key={step.id} className="flex items-center gap-2.5">
                    {step.done ? (
                      <CheckCircle2
                        className="h-4 w-4 shrink-0 text-app-ok"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : step.active ? (
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin text-arche-accent motion-reduce:animate-none"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="bw-num inline-flex h-5 w-5 shrink-0 items-center justify-center border border-dashed border-arche-line text-[10px] font-semibold text-app-faint">
                        {index + 1}
                      </span>
                    )}
                    <span
                      className={cn(
                        step.active && 'font-semibold text-arche-ink',
                        step.done && 'text-app-ok-ink',
                        !step.active && !step.done && 'text-app-faint',
                      )}
                    >
                      {step.label}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase"
            >
              <Camera className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Take Photo of Bill</span>
            </button>

            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="arche-hover arche-mono relative inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-arche-bg px-5 text-sm font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
            >
              <ArcheSquare className="pointer-events-none" />
              <Upload className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
              <span>Upload Photo or PDF</span>
            </button>
          </div>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'hidden border border-dashed p-6 text-center transition-colors md:block',
              isDragging
                ? 'border-arche-accent bg-app-wash'
                : 'border-arche-line bg-arche-bg',
            )}
          >
            <p className="arche-mono text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase">
              Drag and drop a bill image or DisCo PDF statement here
            </p>
            <p className="arche-mono mt-1.5 text-xs text-app-muted">
              JPG, PNG, WEBP (auto-compressed &lt;= 1&nbsp;MB with EXIF/GPS stripped in browser) or
              PDF &lt;= 3.5&nbsp;MB
            </p>
          </div>

          {uploadedDoc ? (
            <div className="border border-dashed border-arche-line bg-arche-bg p-3.5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  {uploadedDoc.previewUrl ? (
                    <Image
                      src={uploadedDoc.previewUrl}
                      alt="Compressed bill thumbnail"
                      width={64}
                      height={64}
                      unoptimized
                      className="h-16 w-16 shrink-0 border border-dashed border-arche-line bg-arche-surface object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-dashed border-arche-line bg-arche-surface text-arche-accent">
                      <FileText className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1.5">
                    <p className="arche-mono truncate text-sm font-semibold text-arche-ink">
                      {uploadedDoc.fileName}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-app-muted">
                      <ArcheBadge tone="neutral">
                        {uploadedDoc.kind === 'image'
                          ? `Compressed: ${formatFileSize(uploadedDoc.compressedBytes)}`
                          : `PDF: ${formatFileSize(uploadedDoc.compressedBytes)}`}
                      </ArcheBadge>
                      {uploadedDoc.kind === 'image' ? (
                        <span className="arche-mono">EXIF &amp; GPS stripped</span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="arche-mono inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 border border-dashed border-arche-line bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
                >
                  <RefreshCw className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                  <span>Retake / Replace</span>
                </button>
              </div>
            </div>
          ) : null}

          {scanStage === 'error' && errorMessage ? (
            <div
              role="alert"
              className="border border-app-alert-border border-l-4 border-l-app-alert bg-app-alert-bg p-4 text-app-alert-ink"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <div className="arche-mono space-y-2 text-xs sm:text-sm">
                  <p className="font-semibold uppercase">We could not read the bill automatically</p>
                  <p>{errorMessage}</p>
                  <p className="text-xs">
                    Tip: Place the bill on a flat surface in daylight with all four corners and the
                    Naira totals inside the frame.
                  </p>
                  <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="arche-mono inline-flex min-h-[48px] items-center justify-center gap-2 bg-app-alert px-4 text-xs font-semibold tracking-[0.04em] text-white uppercase transition-opacity hover:opacity-90"
                    >
                      <Camera className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Retake clearer photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={onManualEntry}
                      className="arche-mono inline-flex min-h-[48px] items-center justify-center gap-2 border border-app-alert bg-arche-surface px-4 text-xs font-semibold tracking-[0.04em] text-app-alert-ink uppercase transition-colors hover:bg-arche-bg"
                    >
                      <Keyboard className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Enter figures manually</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 border-t border-dashed border-arche-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="arche-mono inline-flex items-center gap-2 text-xs text-app-muted">
              <Shield className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
              <span>Processed in memory only — never stored on our servers.</span>
            </p>

            <button
              type="button"
              onClick={onManualEntry}
              className="arche-mono inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-dashed border-arche-line px-3.5 text-xs font-semibold text-arche-accent transition-colors hover:bg-app-wash"
            >
              <Keyboard className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Don&apos;t have a photo handy? Enter bill numbers manually</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
