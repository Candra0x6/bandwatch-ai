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
          setErrorMessage('Could not prepare document. Retake photo or enter numbers manually.');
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
              : 'Could not read Naira figures clearly.';
          setScanStage('error');
          setErrorMessage(message);
          return;
        }

        const parsed = ExtractResponseSchema.safeParse(rawBody);
        if (!parsed.success) {
          setScanStage('error');
          setErrorMessage('Incomplete bill scan. Retake photo or enter numbers manually.');
          return;
        }

        setScanStage('preparing');
        onExtractionComplete(parsed.data.data, prepared);
        setScanStage('idle');
      } catch {
        setScanStage('error');
        setErrorMessage('Vision service offline. Enter numbers manually below.');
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
      label: 'Strip EXIF & Compress',
      done: scanStage === 'extracting' || scanStage === 'preparing',
      active: scanStage === 'compressing',
    },
    {
      id: 'extracting',
      label: 'Extract DisCo & Naira',
      done: scanStage === 'preparing',
      active: scanStage === 'extracting',
    },
    {
      id: 'preparing',
      label: 'Load Audit Form',
      done: false,
      active: scanStage === 'preparing',
    },
  ] as const;

  return (
    <section aria-labelledby="scanner-heading" className="relative bg-arche-surface p-5 sm:p-6">
      <ArcheSquare className="pointer-events-none" />

      <div className="relative flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1.5">
          <ArcheEyebrow text="01 · SCAN BILL OR TOKEN" />
          <h2
            id="scanner-heading"
            className="font-serif text-[1.75rem] leading-[1.06] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.25rem]"
          >
            Snap or Drop Your Bill
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <ArcheBadge tone="neutral">JPG · PNG · PDF</ArcheBadge>
          <ArcheBadge tone="accent">
            <Shield className="h-3 w-3 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>EXIF Stripped</span>
          </ArcheBadge>
        </div>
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
          className="relative mt-4 border border-dashed border-arche-accent bg-app-wash p-4"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            {uploadedDoc?.previewUrl ? (
              <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-dashed border-arche-line bg-arche-bg">
                <Image
                  src={uploadedDoc.previewUrl}
                  alt="Uploaded electricity bill preview"
                  width={96}
                  height={96}
                  unoptimized
                  className="h-full w-full object-cover opacity-70"
                />
              </div>
            ) : null}

            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-2">
                <Loader2
                  className="h-5 w-5 animate-spin text-arche-accent motion-reduce:animate-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="font-serif text-xl font-normal text-arche-ink">Scanning…</p>
              </div>
              <ol className="arche-mono grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
                {scanSteps.map((step, index) => (
                  <li
                    key={step.id}
                    className={cn(
                      'flex items-center gap-2 border p-2',
                      step.active && 'border-arche-accent bg-arche-surface font-semibold text-arche-ink',
                      step.done && 'border-app-ok-border bg-app-ok-bg text-app-ok-ink',
                      !step.active && !step.done && 'border-dashed border-arche-line text-app-faint',
                    )}
                  >
                    {step.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-app-ok" strokeWidth={2} aria-hidden="true" />
                    ) : step.active ? (
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin text-arche-accent motion-reduce:animate-none"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    ) : (
                      <span className="bw-num font-semibold">0{index + 1}</span>
                    )}
                    <span className="truncate">{step.label}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'relative mt-4 space-y-3 border border-dashed p-4 transition-colors',
            isDragging ? 'border-arche-accent bg-app-wash' : 'border-arche-line bg-arche-bg',
          )}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="arche-btn-primary arche-mono flex min-h-[88px] w-full flex-col items-center justify-center gap-2 bg-arche-ink px-5 py-4 text-xs font-semibold tracking-[0.05em] text-white uppercase"
            >
              <Camera className="h-7 w-7 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Take Photo of Bill</span>
            </button>

            <button
              type="button"
              onClick={() => uploadInputRef.current?.click()}
              className="arche-hover arche-mono relative flex min-h-[88px] w-full flex-col items-center justify-center gap-2 bg-arche-surface px-5 py-4 text-xs font-semibold tracking-[0.05em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
            >
              <ArcheSquare className="pointer-events-none" />
              <Upload className="h-7 w-7 shrink-0 text-arche-accent" strokeWidth={1.5} aria-hidden="true" />
              <span>Upload Photo or PDF</span>
            </button>
          </div>

          {uploadedDoc ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-dashed border-arche-line bg-arche-surface p-3">
              <div className="flex min-w-0 items-center gap-3">
                {uploadedDoc.previewUrl ? (
                  <Image
                    src={uploadedDoc.previewUrl}
                    alt="Compressed bill thumbnail"
                    width={52}
                    height={52}
                    unoptimized
                    className="h-13 w-13 shrink-0 border border-dashed border-arche-line bg-arche-bg object-cover"
                  />
                ) : (
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center border border-dashed border-arche-line bg-arche-bg text-arche-accent">
                    <FileText className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <p className="arche-mono truncate text-xs font-semibold text-arche-ink">
                    {uploadedDoc.fileName}
                  </p>
                  <ArcheBadge tone="neutral">
                    {formatFileSize(uploadedDoc.compressedBytes)}
                  </ArcheBadge>
                </div>
              </div>

              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="arche-mono inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 border border-dashed border-arche-line bg-arche-bg px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
              >
                <RefreshCw className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Replace</span>
              </button>
            </div>
          ) : null}

          {scanStage === 'error' && errorMessage ? (
            <div
              role="alert"
              className="border border-app-alert-border border-l-4 border-l-app-alert bg-app-alert-bg p-3.5 text-app-alert-ink"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <div className="arche-mono flex-1 space-y-2.5 text-xs">
                  <p className="font-semibold">{errorMessage}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="arche-mono inline-flex min-h-[44px] items-center justify-center gap-1.5 bg-app-alert px-3.5 text-xs font-semibold tracking-[0.04em] text-white uppercase"
                    >
                      <Camera className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Retake photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={onManualEntry}
                      className="arche-mono inline-flex min-h-[44px] items-center justify-center gap-1.5 border border-app-alert bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-app-alert-ink uppercase"
                    >
                      <Keyboard className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>Enter manually</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onManualEntry}
              className="arche-mono inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-dashed border-arche-line bg-arche-surface px-4 text-xs font-semibold text-arche-accent transition-colors hover:bg-app-wash sm:w-auto"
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
