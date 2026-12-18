'use client';

import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Info,
  Landmark,
  Loader2,
  Mail,
  Scale,
  Shield,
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
        message: 'Select whether you have already reported this bill to your DisCo CCU (Stage 1 or Stage 2).',
      });
    }

    if (consumerName.trim().length < 2) {
      nextErrors.push({
        fieldId: 'consumer-name',
        message: 'Enter your full name (at least 2 characters) for the formal complaint letter.',
      });
    }

    if (consumerContact.trim().length < 5) {
      nextErrors.push({
        fieldId: 'consumer-contact',
        message: 'Enter your phone number or email address so the DisCo or regulator can respond.',
      });
    }

    if (
      recipientEmailOverride.trim().length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmailOverride.trim())
    ) {
      nextErrors.push({
        fieldId: 'recipient-email-override',
        message: 'Enter a valid recipient email address or leave it blank to use the default address.',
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
            : 'Could not generate the Official PDF Pack right now. You can still send via email or copy the letter text.';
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
      setPdfErrorMessage(
        'Network error while generating PDF. Use Copy email address & letter text below to send immediately.',
      );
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
      setPdfErrorMessage('Could not access clipboard on this browser.');
    }
  };

  const isStage2StateRegulator = activeJurisdiction.level === 'state_regulator';

  return (
    <div className="space-y-5 pb-28 md:pb-6">
      <div className="space-y-1">
        <p className="text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
          STEP 4 · SMART COMPLAINT &amp; REGULATORY ESCALATION BUILDER
        </p>
        <h2 className="font-display text-[1.375rem] leading-[1.2] font-bold tracking-[-0.02em] text-ink-primary sm:text-[1.75rem]">
          Generate your official Stage 1 or Stage 2 Nigerian dispute pack
        </h2>
        <p className="text-sm text-ink-secondary">
          Automatically routes across all 17 transitioned State Electricity Regulatory Commissions
          and 19 Federal NERC Forum Offices + FCT Abuja.
        </p>
      </div>

      {errors.length > 0 ? (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          className="rounded-[12px] border border-verdict-red-border border-l-4 bg-verdict-red-bg p-4 text-verdict-red-ink"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={2} aria-hidden="true" />
            <div>
              <h3 className="font-display text-base font-bold">
                There is a problem ({errors.length}{' '}
                {errors.length === 1 ? 'item to fix' : 'items to fix'})
              </h3>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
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
              'rounded-[14px] border bg-surface p-4 shadow-card sm:p-6 space-y-4',
              getFieldError('stage-selection')
                ? 'border-verdict-red-border border-l-4'
                : 'border-border-hairline',
            )}
          >
            <legend className="font-display text-lg font-bold text-ink-primary">
              Have you already reported this bill to your DisCo Customer Complaints Unit (CCU)?
            </legend>
            <p className="text-xs text-ink-secondary">
              NERC Customer Protection Regulations 2023 require lodging a Stage 1 complaint with
              your DisCo CCU first (15 working days resolution window) before escalating to a
              regulator.
            </p>

            {getFieldError('stage-selection') ? (
              <p id="stage-selection-err" className="text-xs font-semibold text-verdict-red-ink">
                {getFieldError('stage-selection')}
              </p>
            ) : null}

            <div role="radiogroup" aria-label="Escalation stage" className="space-y-3">
              <label
                className={cn(
                  'flex min-h-[64px] cursor-pointer items-start gap-3 rounded-[12px] border p-4 transition-colors',
                  stage === 1
                    ? 'border-civic-600 bg-civic-100/55'
                    : 'border-border-control bg-surface hover:bg-surface-subtle',
                )}
              >
                <input
                  type="radio"
                  name="escalation-stage"
                  value="1"
                  checked={stage === 1}
                  onChange={() => setStage(1)}
                  className="mt-1 h-5 w-5 shrink-0 accent-civic-600"
                />
                <div className="space-y-1">
                  <span className="block text-base font-semibold text-ink-primary">
                    No, not yet — Start with Stage 1 (DisCo CCU)
                  </span>
                  <span className="block text-sm text-ink-secondary">
                    Generate a formal <strong className="text-ink-primary">Stage 1 DisCo Dispute Letter</strong>{' '}
                    addressed to {discoMeta.shortName} CCU to receive an official tracking ticket
                    (15 working days).
                  </span>
                </div>
              </label>

              <label
                className={cn(
                  'flex min-h-[64px] cursor-pointer items-start gap-3 rounded-[12px] border p-4 transition-colors',
                  stage === 2
                    ? 'border-civic-600 bg-civic-100/55'
                    : 'border-border-control bg-surface hover:bg-surface-subtle',
                )}
              >
                <input
                  type="radio"
                  name="escalation-stage"
                  value="2"
                  checked={stage === 2}
                  onChange={() => setStage(2)}
                  className="mt-1 h-5 w-5 shrink-0 accent-civic-600"
                />
                <div className="space-y-1">
                  <span className="block text-base font-semibold text-ink-primary">
                    Yes, still unresolved — Escalate to Stage 2 (Regulator)
                  </span>
                  <span className="block text-sm text-ink-secondary">
                    Generate a <strong className="text-ink-primary">Stage 2 Regulatory Escalation Pack</strong>{' '}
                    addressed to your State Electricity Regulatory Commission or Federal NERC Forum
                    Office.
                  </span>
                </div>
              </label>
            </div>

            {stage === 2 ? (
              <div className="grid grid-cols-1 gap-4 rounded-[12px] border border-border-hairline bg-canvas p-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="stage1-ticket"
                    className="block text-sm font-semibold text-ink-primary"
                  >
                    DisCo Complaint Ticket Number
                  </label>
                  <input
                    id="stage1-ticket"
                    name="stage1TicketNumber"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="e.g. AEDC-CCU-2026-44102…"
                    value={stage1TicketNumber}
                    onChange={(event) => setStage1TicketNumber(event.target.value)}
                    className="bw-num min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="stage1-date"
                    className="block text-sm font-semibold text-ink-primary"
                  >
                    Date Reported to DisCo
                  </label>
                  <input
                    id="stage1-date"
                    name="stage1SubmittedDate"
                    type="date"
                    value={stage1SubmittedDate}
                    onChange={(event) => setStage1SubmittedDate(event.target.value)}
                    className="bw-num min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                  />
                </div>
              </div>
            ) : null}
          </fieldset>

          <section
            aria-labelledby="jurisdiction-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-6 space-y-4"
          >
            <div className="space-y-1.5">
              <h3
                id="jurisdiction-heading"
                className="font-display text-lg font-bold text-ink-primary"
              >
                Your State &amp; Automatic Regulatory Routing
              </h3>
              <label
                htmlFor="escalation-state"
                className="block text-sm font-semibold text-ink-secondary"
              >
                Select your Nigerian state or FCT Abuja
              </label>
              <select
                id="escalation-state"
                name="state"
                value={stateName}
                onChange={(event) => setStateName(event.target.value)}
                className="min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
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
                'rounded-[12px] border border-l-4 p-4 space-y-2',
                effectiveStage === 2 && isStage2StateRegulator
                  ? 'border-state-border bg-state-bg text-state-ink'
                  : 'border-civic-600 bg-civic-100 text-civic-700',
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                {effectiveStage === 2 && isStage2StateRegulator ? (
                  <Landmark className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Scale className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                )}
                <span className="text-xs font-bold tracking-[0.06em] uppercase">
                  {effectiveStage === 1
                    ? `STAGE 1 TARGET: ${discoMeta.shortName} CUSTOMER COMPLAINTS UNIT (CCU)`
                    : isStage2StateRegulator
                      ? 'STATE REGULATOR JURISDICTION — 17 TRANSITIONED STATES'
                      : 'FEDERAL NERC FORUM OFFICE JURISDICTION'}
                </span>
              </div>

              <p className="font-display text-base font-bold text-ink-primary">
                {activeJurisdiction.authorityName}
                {activeJurisdiction.acronym ? ` (${activeJurisdiction.acronym})` : ''}
              </p>

              <dl className="space-y-1 text-xs text-ink-secondary">
                {activeJurisdiction.email ? (
                  <div>
                    <dt className="inline font-semibold text-ink-primary">Complaints Email: </dt>
                    <dd className="bw-num inline">{activeJurisdiction.email}</dd>
                  </div>
                ) : null}
                {activeJurisdiction.phone ? (
                  <div>
                    <dt className="inline font-semibold text-ink-primary">Phone: </dt>
                    <dd className="bw-num inline">{activeJurisdiction.phone}</dd>
                  </div>
                ) : null}
                {activeJurisdiction.address ? (
                  <div>
                    <dt className="inline font-semibold text-ink-primary">Office: </dt>
                    <dd className="inline">{activeJurisdiction.address}</dd>
                  </div>
                ) : null}
                {activeJurisdiction.portalUrl ? (
                  <div className="pt-1">
                    <a
                      href={activeJurisdiction.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-civic-700 underline underline-offset-2"
                    >
                      <span>Official portal / registry link</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </a>
                  </div>
                ) : null}
              </dl>

              {activeJurisdiction.transitionNote ? (
                <p className="flex items-start gap-2 rounded-[8px] border border-current/25 bg-surface/80 p-2.5 text-xs text-ink-primary">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-state-ink" strokeWidth={1.75} aria-hidden="true" />
                  <span>{activeJurisdiction.transitionNote}</span>
                </p>
              ) : null}

              {effectiveStage === 1 ? (
                <p className="border-t border-civic-200 pt-2 text-xs text-ink-secondary">
                  If unresolved after 15 working days, Stage 2 for{' '}
                  <strong className="text-ink-primary">{stateName}</strong> escalates to{' '}
                  <strong className="text-ink-primary">
                    {stage2PreviewJurisdiction.authorityName}
                    {stage2PreviewJurisdiction.acronym
                      ? ` (${stage2PreviewJurisdiction.acronym})`
                      : ''}
                  </strong>
                  .
                </p>
              ) : null}
            </div>

            {activeJurisdiction.emailEditableReason || recipientEmailOverride ? (
              <div className="space-y-1.5 rounded-[10px] border border-verdict-amber-border bg-verdict-amber-bg p-3.5">
                <label
                  htmlFor="recipient-email-override"
                  className="block text-sm font-semibold text-verdict-amber-ink"
                >
                  Recipient Complaints Email (Editable)
                </label>
                <p className="text-xs text-verdict-amber-ink">
                  {activeJurisdiction.emailEditableReason ??
                    'Custom recipient email override applied.'}
                </p>
                <input
                  id="recipient-email-override"
                  name="recipientEmailOverride"
                  type="email"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Enter verified complaints email…"
                  value={recipientEmailOverride}
                  onChange={(event) => setRecipientEmailOverride(event.target.value)}
                  aria-invalid={getFieldError('recipient-email-override') !== null}
                  className="min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                />
                {getFieldError('recipient-email-override') ? (
                  <p className="text-xs font-semibold text-verdict-red-ink">
                    {getFieldError('recipient-email-override')}
                  </p>
                ) : null}
              </div>
            ) : null}
          </section>

          <section
            aria-labelledby="consumer-details-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-6 space-y-4"
          >
            <div className="space-y-1">
              <h3
                id="consumer-details-heading"
                className="font-display text-lg font-bold text-ink-primary"
              >
                Your Contact Details for the Letter
              </h3>
              <p className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <Shield className="h-3.5 w-3.5 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
                <span>Used only to populate your PDF &amp; email — never stored permanently.</span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="consumer-name"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Full Name (required)
                </label>
                <input
                  id="consumer-name"
                  name="consumerName"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Amina Bello…"
                  value={consumerName}
                  onChange={(event) => setConsumerName(event.target.value)}
                  aria-invalid={getFieldError('consumer-name') !== null}
                  aria-describedby={
                    getFieldError('consumer-name') ? 'consumer-name-err' : undefined
                  }
                  className="min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                />
                {getFieldError('consumer-name') ? (
                  <p id="consumer-name-err" className="text-xs font-semibold text-verdict-red-ink">
                    {getFieldError('consumer-name')}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="consumer-contact"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Phone or Email (required)
                </label>
                <input
                  id="consumer-contact"
                  name="consumerContact"
                  type="text"
                  autoComplete="email"
                  spellCheck={false}
                  placeholder="e.g. 0803-555-0192 or you@example.com…"
                  value={consumerContact}
                  onChange={(event) => setConsumerContact(event.target.value)}
                  aria-invalid={getFieldError('consumer-contact') !== null}
                  aria-describedby={
                    getFieldError('consumer-contact') ? 'consumer-contact-err' : undefined
                  }
                  className="min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                />
                {getFieldError('consumer-contact') ? (
                  <p
                    id="consumer-contact-err"
                    className="text-xs font-semibold text-verdict-red-ink"
                  >
                    {getFieldError('consumer-contact')}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="consumer-account"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Account / Meter Number
                </label>
                <input
                  id="consumer-account"
                  name="accountOrMeterNumber"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="e.g. 0159004821901…"
                  value={accountOrMeterNumber}
                  onChange={(event) => setAccountOrMeterNumber(event.target.value)}
                  className="bw-num min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="consumer-address"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Service Address (recommended)
                </label>
                <input
                  id="consumer-address"
                  name="serviceAddress"
                  type="text"
                  autoComplete="street-address"
                  placeholder="e.g. Shop 12, FHA Market Road, Lugbe…"
                  value={serviceAddress}
                  onChange={(event) => setServiceAddress(event.target.value)}
                  className="min-h-[48px] w-full rounded-[8px] border border-border-control bg-surface px-3 text-base text-ink-primary"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:col-span-5 lg:sticky lg:top-20">
          <section
            aria-labelledby="letter-preview-heading"
            className="rounded-[14px] border border-border-hairline bg-surface p-4 shadow-card sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border-hairline pb-3">
              <div>
                <p className="text-xs font-bold tracking-[0.06em] text-civic-700 uppercase">
                  LIVE OFFICIAL LETTER PREVIEW
                </p>
                <h3
                  id="letter-preview-heading"
                  className="font-display text-base font-bold text-ink-primary"
                >
                  Stage {effectiveStage} Dispute Pack
                </h3>
              </div>
              <span className="bw-num rounded-[6px] border border-border-hairline bg-canvas px-2 py-1 text-xs font-semibold text-ink-secondary">
                {liveLetter.referenceId}
              </span>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex flex-col gap-0.5">
                <dt className="font-bold tracking-[0.04em] text-ink-muted uppercase">TO</dt>
                <dd className="font-semibold text-ink-primary">
                  {liveLetter.recipient.authorityName}
                  {liveLetter.recipient.email ? (
                    <span className="bw-num block font-normal text-ink-secondary">
                      {liveLetter.recipient.email}
                    </span>
                  ) : null}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-bold tracking-[0.04em] text-ink-muted uppercase">SUBJECT</dt>
                <dd className="font-semibold text-ink-primary">{liveLetter.subject}</dd>
              </div>
            </dl>

            <div className="rounded-[10px] border border-border-hairline bg-canvas p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-secondary">{verdict.moneySummary.billedOrPaidLabel}</span>
                <span className="bw-num font-semibold text-ink-primary">
                  {formatNaira(verdict.moneySummary.billedOrPaidNaira)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-ink-secondary">
                  {verdict.moneySummary.regulatedOrFairLabel}
                </span>
                <span className="bw-num font-semibold text-civic-700">
                  {formatNaira(verdict.moneySummary.regulatedOrFairValueNaira)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-dashed border-border-hairline pt-1.5">
                <span className="font-semibold text-ink-primary">
                  {verdict.moneySummary.varianceLabel}
                </span>
                <span className="bw-num font-bold text-verdict-red-solid">
                  {formatNaira(verdict.moneySummary.varianceNaira)}
                </span>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-[10px] border border-border-hairline bg-surface-subtle p-3 text-xs leading-relaxed text-ink-secondary space-y-2">
              <p className="font-semibold text-ink-primary">{liveLetter.salutation}</p>
              <p>{liveLetter.openingParagraph}</p>
              <ul className="list-decimal space-y-1 pl-4">
                {liveLetter.remediesRequested.slice(0, 3).map((remedy) => (
                  <li key={remedy}>{remedy}</li>
                ))}
              </ul>
            </div>

            {uploadedDoc ? (
              <p className="text-xs text-civic-700 font-medium">
                {uploadedDoc.kind === 'image'
                  ? `Appendix A: Compressed bill photo (${uploadedDoc.fileName}) will be embedded on Page 2 of the PDF.`
                  : `Appendix A: Reference notice included for your uploaded PDF (${uploadedDoc.fileName}).`}
              </p>
            ) : null}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => void handleDownloadPdf()}
                disabled={isDownloadingPdf}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-civic-600 px-5 text-base font-semibold text-white transition-colors hover:bg-civic-700 disabled:opacity-65"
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
                    <FileDown className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Download Official PDF Pack</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSendEmail}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] border border-border-control bg-surface px-5 text-base font-semibold text-ink-primary transition-colors hover:bg-surface-subtle"
              >
                <Mail className="h-5 w-5 shrink-0 text-civic-600" strokeWidth={1.75} aria-hidden="true" />
                <span>Send via Email</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyLetter()}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[8px] px-3 text-sm font-semibold text-civic-700 hover:bg-civic-100"
              >
                {copiedLetter ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
                    <span>Copied email address &amp; letter text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Copy email address &amp; letter text</span>
                  </>
                )}
              </button>
            </div>

            {pdfStatusMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="rounded-[10px] border border-verdict-green-border bg-verdict-green-bg p-3 text-xs font-medium text-verdict-green-ink"
              >
                {pdfStatusMessage}
              </div>
            ) : null}

            {pdfErrorMessage ? (
              <div
                role="alert"
                className="rounded-[10px] border border-verdict-red-border bg-verdict-red-bg p-3 text-xs font-medium text-verdict-red-ink"
              >
                {pdfErrorMessage}
              </div>
            ) : null}
          </section>

          <AdministrativeDisclaimer />
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border-hairline bg-surface/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-elevated backdrop-blur-xs md:hidden">
        <button
          type="button"
          onClick={() => void handleDownloadPdf()}
          disabled={isDownloadingPdf}
          className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[10px] bg-civic-600 px-5 text-base font-semibold text-white transition-colors hover:bg-civic-700 disabled:opacity-65"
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
              <FileDown className="h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Download Official PDF Pack</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
