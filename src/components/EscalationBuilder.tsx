'use client';

import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileDown,
  Info,
  Landmark,
  Loader2,
  Mail,
  Scale,
} from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  AuditVerdictResult,
  DisputePackInput,
  EscalationStage,
  FeederSupplyDetail,
  NigerianDiscoSlug,
} from '@/contracts';
import {
  ALL_NIGERIAN_STATES,
  buildDisputeLetterContent,
  buildMailtoHref,
  formatNaira,
  getDiscoMetadata,
  resolveJurisdiction,
} from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import { downloadPdfBlob, extractFilenameFromHeader } from '@/lib/client/download-pdf';
import type { PreparedDocumentUpload } from '@/lib/client/image-compress';
import { AdministrativeDisclaimer } from './AdministrativeDisclaimer';
import { ArcheBadge, ArcheEyebrow, ArcheSquare } from './ArchePrimitives';

interface FormErrorItem {
  readonly fieldId: string;
  readonly message: string;
}

export interface EscalationBuilderProps {
  readonly disco: NigerianDiscoSlug;
  readonly initialState: string;
  readonly initialConsumerName: string;
  readonly initialAccountOrMeterNumber: string;
  readonly initialServiceAddress: string;
  readonly verdict: AuditVerdictResult;
  readonly feederSummary: FeederSupplyDetail | null;
  readonly uploadedDoc: PreparedDocumentUpload | null;
}

export function EscalationBuilder({
  disco,
  initialState,
  initialConsumerName,
  initialAccountOrMeterNumber,
  initialServiceAddress,
  verdict,
  feederSummary,
  uploadedDoc,
}: EscalationBuilderProps) {
  const [stage, setStage] = useState<EscalationStage | null>(null);
  const [stateName, setStateName] = useState<string>(initialState);
  const [consumerName, setConsumerName] = useState<string>(initialConsumerName);
  const [consumerContact, setConsumerContact] = useState<string>('');
  const [accountOrMeterNumber, setAccountOrMeterNumber] = useState<string>(
    initialAccountOrMeterNumber,
  );
  const [serviceAddress, setServiceAddress] = useState<string>(initialServiceAddress);
  const [stage1TicketNumber, setStage1TicketNumber] = useState<string>('');
  const [stage1SubmittedDate, setStage1SubmittedDate] = useState<string>('');
  const [recipientEmailOverride, setRecipientEmailOverride] = useState<string>('');

  const [errors, setErrors] = useState<readonly FormErrorItem[]>([]);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [pdfStatusMessage, setPdfStatusMessage] = useState<string | null>(null);
  const [pdfErrorMessage, setPdfErrorMessage] = useState<string | null>(null);
  const [copiedLetter, setCopiedLetter] = useState<boolean>(false);
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  const effectiveStage: EscalationStage = stage ?? 1;

  const activeJurisdiction = useMemo(
    () =>
      resolveJurisdiction(
        effectiveStage,
        disco,
        stateName,
        recipientEmailOverride.trim() || null,
      ),
    [disco, effectiveStage, recipientEmailOverride, stateName],
  );

  const stage2PreviewJurisdiction = useMemo(
    () => resolveJurisdiction(2, disco, stateName, null),
    [disco, stateName],
  );

  const discoMeta = getDiscoMetadata(disco);

  const buildPayload = useCallback(
    (chosenStage: EscalationStage): DisputePackInput => ({
      stage: chosenStage,
      state: stateName,
      disco,
      discoCustomName: disco === 'OTHER' ? discoMeta.legalName : null,
      consumerName: consumerName.trim() || 'Nigerian Electricity Consumer',
      consumerContact: consumerContact.trim() || 'Contact provided on submission',
      accountOrMeterNumber: accountOrMeterNumber.trim() || null,
      serviceAddress: serviceAddress.trim() || null,
      stage1TicketNumber: chosenStage === 2 ? stage1TicketNumber.trim() || null : null,
      stage1SubmittedDate: chosenStage === 2 ? stage1SubmittedDate.trim() || null : null,
      recipientEmailOverride: recipientEmailOverride.trim() || null,
      uploadedDocumentType: uploadedDoc ? uploadedDoc.kind : 'none',
      uploadedFileName: uploadedDoc ? uploadedDoc.fileName : null,
      verdict,
      feederSummary,
    }),
    [
      accountOrMeterNumber,
      consumerContact,
      consumerName,
      disco,
      discoMeta.legalName,
      feederSummary,
      recipientEmailOverride,
      serviceAddress,
      stage1SubmittedDate,
      stage1TicketNumber,
      stateName,
      uploadedDoc,
      verdict,
    ],
  );

  const liveLetter = useMemo(
    () => buildDisputeLetterContent(buildPayload(effectiveStage)),
    [buildPayload, effectiveStage],
  );

  const validateForExport = (): EscalationStage | null => {
    const nextErrors: FormErrorItem[] = [];

    if (stage === null) {
      nextErrors.push({
        fieldId: 'stage-selection',
        message: 'Select Stage 1 (DisCo CCU) or Stage 2 (Regulator).',
      });
    }

    if (consumerName.trim().length < 2) {
      nextErrors.push({
        fieldId: 'consumer-name',
        message: 'Enter your full name (min 2 characters).',
      });
    }

    if (consumerContact.trim().length < 5) {
      nextErrors.push({
        fieldId: 'consumer-contact',
        message: 'Enter your phone number or email address.',
      });
    }

    if (
      recipientEmailOverride.trim().length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmailOverride.trim())
    ) {
      nextErrors.push({
        fieldId: 'recipient-email-override',
        message: 'Enter a valid recipient email or leave blank.',
      });
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      window.requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return null;
    }

    setErrors([]);
    return stage;
  };

  const getFieldError = (fieldId: string): string | null =>
    errors.find((item) => item.fieldId === fieldId)?.message ?? null;

  const handleDownloadPdf = async () => {
    const validatedStage = validateForExport();
    if (!validatedStage) {
      return;
    }

    setIsDownloadingPdf(true);
    setPdfErrorMessage(null);
    setPdfStatusMessage(null);

    try {
      const payload = buildPayload(validatedStage);
      const formData = new FormData();
      formData.append('payload', JSON.stringify(payload));
      if (uploadedDoc && uploadedDoc.kind === 'image') {
        formData.append('billImage', uploadedDoc.file, uploadedDoc.fileName);
      }

      const response = await fetch('/api/pdf', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errJson: unknown = await response.json().catch(() => null);
        const msg =
          typeof errJson === 'object' &&
          errJson !== null &&
          'error' in errJson &&
          typeof (errJson as { error?: { message?: unknown } }).error?.message === 'string'
            ? (errJson as { error: { message: string } }).error.message
            : 'PDF generation failed. Use Email or Copy below.';
        setPdfErrorMessage(msg);
        return;
      }

      const blob = await response.blob();
      const todayCompact = liveLetter.dateWat.replace(/-/g, '');
      const fallbackFilename = `bandwatch-stage-${validatedStage}-dispute-${todayCompact}.pdf`;
      const filename = extractFilenameFromHeader(
        response.headers.get('Content-Disposition'),
        fallbackFilename,
      );

      const outcome = await downloadPdfBlob(blob, filename);
      setPdfStatusMessage(`PDF ready — ${outcome.guidance}`);
    } catch {
      setPdfErrorMessage('Network error generating PDF. Use Copy below.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleSendEmail = () => {
    const validatedStage = validateForExport();
    if (!validatedStage) {
      return;
    }
    const href = buildMailtoHref(buildPayload(validatedStage));
    window.location.href = href;
  };

  const handleCopyLetter = async () => {
    const emailLine = activeJurisdiction.email ? `Recipient Email: ${activeJurisdiction.email}\n` : '';
    const textToCopy = `${emailLine}${liveLetter.fullPlainText}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedLetter(true);
      window.setTimeout(() => setCopiedLetter(false), 3000);
    } catch {
      setPdfErrorMessage('Clipboard unavailable.');
    }
  };

  const isStage2StateRegulator = activeJurisdiction.level === 'state_regulator';

  return (
    <div className="space-y-5 pb-28 md:pb-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <ArcheEyebrow text="04 · DISPUTE PACK" />
          <h2 className="font-serif text-[1.75rem] leading-[1.06] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.375rem]">
            Stage 1 &amp; Stage 2 Filing
          </h2>
        </div>
        <ArcheBadge tone="accent">17 SERCs + NERC</ArcheBadge>
      </div>

      {errors.length > 0 ? (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          className="border border-app-alert-border border-l-4 border-l-app-alert bg-app-alert-bg p-4 text-app-alert-ink"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <div>
              <h3 className="font-serif text-lg font-normal text-arche-ink">
                Fix {errors.length} {errors.length === 1 ? 'item' : 'items'}
              </h3>
              <ul className="arche-mono mt-1 list-disc space-y-0.5 pl-5 text-xs">
                {errors.map((err) => (
                  <li key={err.fieldId}>
                    <a
                      href={`#${err.fieldId}`}
                      className="inline-flex min-h-[44px] items-center font-semibold underline underline-offset-2"
                    >
                      {err.message}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <fieldset
            id="stage-selection"
            aria-describedby={getFieldError('stage-selection') ? 'stage-selection-err' : undefined}
            className={cn(
              'relative space-y-3.5 bg-arche-surface p-4 sm:p-6',
              getFieldError('stage-selection') && 'border-l-4 border-l-app-alert',
            )}
          >
            <ArcheSquare
              tone={getFieldError('stage-selection') ? 'alert' : 'accent'}
              className="pointer-events-none"
            />
            <legend className="sr-only">Select Escalation Stage</legend>
            <h3 className="relative font-serif text-[1.375rem] leading-[1.1] font-normal text-arche-ink sm:text-[1.625rem]">
              Select Escalation Stage
            </h3>

            {getFieldError('stage-selection') ? (
              <p id="stage-selection-err" className="arche-mono relative text-xs font-semibold text-app-alert-ink">
                {getFieldError('stage-selection')}
              </p>
            ) : null}

            <div
              role="radiogroup"
              aria-label="Escalation stage"
              className="relative grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              <label
                className={cn(
                  'flex min-h-[96px] cursor-pointer flex-col justify-between gap-2 border p-4 transition-colors',
                  stage === 1
                    ? 'border-arche-accent bg-app-wash'
                    : 'border-dashed border-arche-line bg-arche-bg hover:bg-app-wash/50',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <ArcheBadge tone={stage === 1 ? 'solid' : 'neutral'}>STAGE 01</ArcheBadge>
                  <input
                    type="radio"
                    name="escalation-stage"
                    value="1"
                    checked={stage === 1}
                    onChange={() => setStage(1)}
                    className="h-5 w-5 shrink-0 accent-arche-accent"
                  />
                </div>
                <div className="arche-mono space-y-1">
                  <span className="block text-xs font-semibold text-arche-ink">
                    No, not yet — Start with Stage 1 (DisCo CCU)
                  </span>
                  <span className="block text-[11px] text-app-faint uppercase">
                    {discoMeta.shortName} CCU · 15 Work Days
                  </span>
                </div>
              </label>

              <label
                className={cn(
                  'flex min-h-[96px] cursor-pointer flex-col justify-between gap-2 border p-4 transition-colors',
                  stage === 2
                    ? 'border-arche-accent bg-app-wash'
                    : 'border-dashed border-arche-line bg-arche-bg hover:bg-app-wash/50',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <ArcheBadge tone={stage === 2 ? 'solid' : 'neutral'}>STAGE 02</ArcheBadge>
                  <input
                    type="radio"
                    name="escalation-stage"
                    value="2"
                    checked={stage === 2}
                    onChange={() => setStage(2)}
                    className="h-5 w-5 shrink-0 accent-arche-accent"
                  />
                </div>
                <div className="arche-mono space-y-1">
                  <span className="block text-xs font-semibold text-arche-ink">
                    Yes, still unresolved — Escalate to Stage 2 (Regulator)
                  </span>
                  <span className="block text-[11px] text-app-faint uppercase">
                    {stage2PreviewJurisdiction.acronym ?? stage2PreviewJurisdiction.authorityName}
                  </span>
                </div>
              </label>
            </div>

            {stage === 2 ? (
              <div className="relative grid grid-cols-1 gap-3 border border-dashed border-arche-line bg-arche-bg p-3.5 sm:grid-cols-2">
                <div className="space-y-1">
                  <label
                    htmlFor="stage1-ticket"
                    className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-arche-ink uppercase"
                  >
                    DisCo Complaint Ticket Number
                  </label>
                  <input
                    id="stage1-ticket"
                    name="stage1TicketNumber"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="AEDC-CCU-2026-44102"
                    value={stage1TicketNumber}
                    onChange={(event) => setStage1TicketNumber(event.target.value)}
                    className="wl-field bw-num min-h-[48px] w-full px-3 text-base"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="stage1-date"
                    className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-arche-ink uppercase"
                  >
                    Date Reported to DisCo
                  </label>
                  <input
                    id="stage1-date"
                    name="stage1SubmittedDate"
                    type="date"
                    value={stage1SubmittedDate}
                    onChange={(event) => setStage1SubmittedDate(event.target.value)}
                    className="wl-field bw-num min-h-[48px] w-full px-3 text-base"
                  />
                </div>
              </div>
            ) : null}
          </fieldset>

          <section
            aria-labelledby="jurisdiction-heading"
            className="relative space-y-3.5 bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative space-y-1.5">
              <h3
                id="jurisdiction-heading"
                className="font-serif text-[1.375rem] leading-[1.1] font-normal text-arche-ink"
              >
                Regulatory Routing
              </h3>
              <label
                htmlFor="escalation-state"
                className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-app-muted uppercase"
              >
                Select your Nigerian state or FCT Abuja
              </label>
              <select
                id="escalation-state"
                name="state"
                value={stateName}
                onChange={(event) => setStateName(event.target.value)}
                className="wl-field min-h-[48px] w-full px-3 text-base"
              >
                {ALL_NIGERIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div
              className={cn(
                'relative space-y-2 border border-l-4 p-4',
                effectiveStage === 2 && isStage2StateRegulator
                  ? 'border-arche-accent border-l-arche-accent bg-app-wash text-arche-ink'
                  : 'border-dashed border-arche-line border-l-arche-ink bg-arche-bg text-arche-ink',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="arche-mono inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.05em] text-arche-accent uppercase">
                  {effectiveStage === 2 && isStage2StateRegulator ? (
                    <Landmark className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <Scale className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
                  )}
                  <span>
                    {effectiveStage === 1
                      ? `STAGE 1 · ${discoMeta.shortName} CCU`
                      : isStage2StateRegulator
                        ? 'STATE REGULATOR (SERC)'
                        : 'FEDERAL NERC FORUM'}
                  </span>
                </span>
                <ArcheBadge tone="neutral">{stateName}</ArcheBadge>
              </div>

              <p className="font-serif text-xl font-normal text-arche-ink">
                {activeJurisdiction.authorityName}
                {activeJurisdiction.acronym ? ` (${activeJurisdiction.acronym})` : ''}
              </p>

              <div className="arche-mono flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-app-muted">
                {activeJurisdiction.email ? (
                  <span className="bw-num font-semibold text-arche-ink">
                    {activeJurisdiction.email}
                  </span>
                ) : null}
                {activeJurisdiction.phone ? (
                  <span className="bw-num">{activeJurisdiction.phone}</span>
                ) : null}
              </div>

              {activeJurisdiction.portalUrl ? (
                <div>
                  <a
                    href={activeJurisdiction.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="arche-mono inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-arche-accent underline decoration-dashed underline-offset-4 uppercase"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </div>
              ) : null}

              {activeJurisdiction.transitionNote ? (
                <p className="arche-mono flex items-start gap-2 border border-dashed border-arche-accent bg-arche-surface p-2.5 text-[11px] text-arche-ink">
                  <Info
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-arche-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{activeJurisdiction.transitionNote}</span>
                </p>
              ) : null}
            </div>

            {activeJurisdiction.emailEditableReason || recipientEmailOverride ? (
              <div className="relative space-y-1.5 border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3.5">
                <label
                  htmlFor="recipient-email-override"
                  className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-app-expired-ink uppercase"
                >
                  Recipient Email Override
                </label>
                <input
                  id="recipient-email-override"
                  name="recipientEmailOverride"
                  type="email"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="complaints@regulator.gov.ng"
                  value={recipientEmailOverride}
                  onChange={(event) => setRecipientEmailOverride(event.target.value)}
                  aria-invalid={getFieldError('recipient-email-override') !== null}
                  className="wl-field min-h-[48px] w-full px-3 text-base"
                />
                {getFieldError('recipient-email-override') ? (
                  <p className="arche-mono text-xs font-semibold text-app-alert-ink">
                    {getFieldError('recipient-email-override')}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>

          <section
            aria-labelledby="consumer-details-heading"
            className="relative space-y-3.5 bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <h3
              id="consumer-details-heading"
              className="relative font-serif text-[1.375rem] leading-[1.1] font-normal text-arche-ink"
            >
              Your Details
            </h3>

            <div className="relative grid grid-cols-1 gap-3.5 md:grid-cols-2">
              <div className="space-y-1">
                <label
                  htmlFor="consumer-name"
                  className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-arche-ink uppercase"
                >
                  Full Name (required)
                </label>
                <input
                  id="consumer-name"
                  name="consumerName"
                  type="text"
                  autoComplete="name"
                  placeholder="Amina Bello"
                  value={consumerName}
                  onChange={(event) => setConsumerName(event.target.value)}
                  aria-invalid={getFieldError('consumer-name') !== null}
                  className="wl-field min-h-[48px] w-full px-3 text-base"
                />
                {getFieldError('consumer-name') ? (
                  <p className="arche-mono text-xs font-semibold text-app-alert-ink">
                    {getFieldError('consumer-name')}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="consumer-contact"
                  className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-arche-ink uppercase"
                >
                  Phone or Email (required)
                </label>
                <input
                  id="consumer-contact"
                  name="consumerContact"
                  type="text"
                  autoComplete="email"
                  spellCheck={false}
                  placeholder="0803-555-0192"
                  value={consumerContact}
                  onChange={(event) => setConsumerContact(event.target.value)}
                  aria-invalid={getFieldError('consumer-contact') !== null}
                  className="wl-field min-h-[48px] w-full px-3 text-base"
                />
                {getFieldError('consumer-contact') ? (
                  <p className="arche-mono text-xs font-semibold text-app-alert-ink">
                    {getFieldError('consumer-contact')}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="consumer-account"
                  className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-app-muted uppercase"
                >
                  Account / Meter No.
                </label>
                <input
                  id="consumer-account"
                  name="accountOrMeterNumber"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="0159004821901"
                  value={accountOrMeterNumber}
                  onChange={(event) => setAccountOrMeterNumber(event.target.value)}
                  className="wl-field bw-num min-h-[48px] w-full px-3 text-base"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="consumer-address"
                  className="arche-mono block text-[11px] font-semibold tracking-[0.04em] text-app-muted uppercase"
                >
                  Service Address
                </label>
                <input
                  id="consumer-address"
                  name="serviceAddress"
                  type="text"
                  autoComplete="street-address"
                  placeholder="Shop 12, Lugbe"
                  value={serviceAddress}
                  onChange={(event) => setServiceAddress(event.target.value)}
                  className="wl-field min-h-[48px] w-full px-3 text-base"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
          <section
            aria-labelledby="letter-preview-heading"
            className="relative space-y-4 bg-arche-surface p-4 sm:p-6"
          >
            <ArcheSquare className="pointer-events-none" />

            <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-arche-line pb-3">
              <h3
                id="letter-preview-heading"
                className="font-serif text-[1.5rem] leading-[1.08] font-normal text-arche-ink"
              >
                Stage {effectiveStage} Pack
              </h3>
              <ArcheBadge tone="neutral" className="bw-num">
                {liveLetter.referenceId}
              </ArcheBadge>
            </div>

            <div className="arche-mono relative grid grid-cols-3 gap-2 text-center">
              <div className="border border-dashed border-arche-line bg-arche-bg p-2.5">
                <p className="text-[10px] text-app-faint uppercase">Billed</p>
                <p className="bw-num mt-0.5 text-xs font-semibold text-arche-ink sm:text-sm">
                  {formatNaira(verdict.moneySummary.billedOrPaidNaira)}
                </p>
              </div>
              <div className="border border-dashed border-arche-accent bg-app-wash p-2.5">
                <p className="text-[10px] text-arche-accent uppercase">Fair</p>
                <p className="bw-num mt-0.5 text-xs font-semibold text-arche-accent sm:text-sm">
                  {formatNaira(verdict.moneySummary.regulatedOrFairValueNaira)}
                </p>
              </div>
              <div className="border border-app-alert-border bg-app-alert-bg p-2.5">
                <p className="text-[10px] text-app-alert-ink uppercase">Dispute</p>
                <p className="bw-num mt-0.5 text-xs font-semibold text-app-alert sm:text-sm">
                  {formatNaira(verdict.moneySummary.varianceNaira)}
                </p>
              </div>
            </div>

            <div className="arche-mono relative space-y-1 border border-dashed border-arche-line bg-arche-bg p-3 text-xs">
              <p className="truncate font-semibold text-arche-ink">
                TO: {liveLetter.recipient.authorityName}
              </p>
              {liveLetter.recipient.email ? (
                <p className="bw-num truncate text-app-faint">{liveLetter.recipient.email}</p>
              ) : null}
            </div>

            <div className="relative space-y-2.5">
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                disabled={isDownloadingPdf}
                className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase disabled:opacity-55"
              >
                {isDownloadingPdf ? (
                  <>
                    <Loader2
                      className="h-5 w-5 animate-spin motion-reduce:animate-none"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Generating PDF…</span>
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Download Official PDF Pack</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSendEmail}
                className="arche-hover arche-mono relative inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-arche-bg px-5 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
              >
                <ArcheSquare className="pointer-events-none" />
                <Mail className="h-4 w-4 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Send via Email</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyLetter()}
                className="arche-mono inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 border border-dashed border-arche-line px-3 text-xs font-semibold tracking-[0.04em] text-arche-accent uppercase transition-colors hover:bg-app-wash"
              >
                {copiedLetter ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Copy Letter Text</span>
                  </>
                )}
              </button>
            </div>

            <details className="group arche-mono relative border border-dashed border-arche-line bg-arche-bg text-xs">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2.5 font-semibold text-arche-ink uppercase select-none">
                <span>Preview Letter Text</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-app-faint transition-transform group-open:rotate-180"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </summary>
              <div className="max-h-48 space-y-2 overflow-y-auto border-t border-dashed border-arche-line p-3 leading-relaxed text-app-muted">
                <p className="font-semibold text-arche-ink">{liveLetter.subject}</p>
                <p>{liveLetter.openingParagraph}</p>
              </div>
            </details>

            {pdfStatusMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="arche-mono relative border border-app-ok-border border-l-4 border-l-app-ok bg-app-ok-bg p-3 text-xs font-medium text-app-ok-ink"
              >
                {pdfStatusMessage}
              </div>
            ) : null}

            {pdfErrorMessage ? (
              <div
                role="alert"
                className="arche-mono relative border border-app-alert-border border-l-4 border-l-app-alert bg-app-alert-bg p-3 text-xs font-medium text-app-alert-ink"
              >
                {pdfErrorMessage}
              </div>
            ) : null}
          </section>

          <AdministrativeDisclaimer />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-dashed border-arche-line bg-arche-bg/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-[6px] md:hidden">
        <button
          type="button"
          onClick={() => void handleDownloadPdf()}
          disabled={isDownloadingPdf}
          className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2 bg-arche-ink px-5 text-sm font-semibold tracking-[0.04em] text-white uppercase disabled:opacity-55"
        >
          {isDownloadingPdf ? (
            <>
              <Loader2
                className="h-5 w-5 animate-spin motion-reduce:animate-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Generating PDF…</span>
            </>
          ) : (
            <>
              <FileDown className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Download Official PDF Pack</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
