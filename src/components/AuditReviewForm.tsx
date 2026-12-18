'use client';

import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import {
  AuditCalculateResponseSchema,
  type ApplianceEntry,
  type AuditCalculateInput,
  type AuditVerdictResult,
  type BillExtractionFieldConfidence,
  type CustomerClass,
  type DocumentType,
  type NigerianDiscoSlug,
  type ServiceBand,
} from '@/contracts';
import {
  ALL_NIGERIAN_DISCOS,
  ALL_NIGERIAN_STATES,
  VAT_RATE,
  VERIFIED_FEEDERS,
  calculateAuditVerdict,
  formatNaira,
  getDefaultTariffExVat,
  getPromisedHoursForBand,
  roundTariff,
} from '@/lib/domain';
import { cn } from '@/lib/client/cn';
import { ApplianceChecklist } from './ApplianceChecklist';
import { ArcheBadge, ArcheEyebrow, ArcheSquare } from './ArchePrimitives';

export interface AuditFormDraft {
  readonly disco: NigerianDiscoSlug;
  readonly state: string;
  readonly feederId: string | null;
  readonly feederName: string;
  readonly documentType: DocumentType;
  readonly serviceBand: ServiceBand;
  readonly customerClass: CustomerClass;
  readonly billingMonth: string;
  readonly accountOrMeterNumber: string;
  readonly serviceAddress: string;
  readonly billedAmountNaira: string;
  readonly currentChargeNaira: string;
  readonly netArrearsNaira: string;
  readonly unitsKwh: string;
  readonly deductionsTotalNaira: string;
  readonly isNewTenantDisputingPriorDebt: boolean;
  readonly tariffOverrideEnabled: boolean;
  readonly tariffOverrideExVat: string;
  readonly capOverrideKwh: string;
  readonly appliances: readonly ApplianceEntry[];
  readonly loggedBandAAvgHours: number | null;
  readonly bandAShortfallConsecutiveDays: number;
}

const BAND_OPTIONS: readonly { band: ServiceBand; label: string; hint: string }[] = [
  { band: 'A', label: 'Band A', hint: '20h+ daily' },
  { band: 'B', label: 'Band B', hint: '16h+ daily' },
  { band: 'C', label: 'Band C', hint: '12h+ daily' },
  { band: 'D', label: 'Band D', hint: '8h+ daily' },
  { band: 'E', label: 'Band E', hint: '4h+ daily' },
  { band: 'R1', label: 'R1', hint: 'Lifeline' },
] as const;

const DOCUMENT_TYPE_OPTIONS: readonly { value: DocumentType; label: string }[] = [
  { value: 'ESTIMATED_BILL', label: 'Estimated Paper Bill' },
  { value: 'PREPAID_RECEIPT', label: 'Prepaid Token Receipt' },
  { value: 'POSTPAID_METERED', label: 'Postpaid Metered' },
] as const;

interface FieldValidationError {
  readonly fieldId: string;
  readonly message: string;
}

export interface AuditReviewFormProps {
  readonly initialDraft: AuditFormDraft;
  readonly fieldConfidence: BillExtractionFieldConfidence | null;
  readonly extractionNotes: readonly string[];
  readonly onVerdictCalculated: (
    verdict: AuditVerdictResult,
    draft: AuditFormDraft,
    overridesApplied: boolean,
  ) => void;
}

function parseOptionalNumber(raw: string): number | null {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) {
    return null;
  }
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

export function AuditReviewForm({
  initialDraft,
  fieldConfidence,
  extractionNotes,
  onVerdictCalculated,
}: AuditReviewFormProps) {
  const [draft, setDraft] = useState<AuditFormDraft>(initialDraft);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [errors, setErrors] = useState<readonly FieldValidationError[]>([]);
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  const defaultTariffExVat = getDefaultTariffExVat(
    draft.disco,
    draft.serviceBand,
    draft.customerClass,
  );
  const effectiveTariffExVat =
    draft.tariffOverrideEnabled && parseOptionalNumber(draft.tariffOverrideExVat) !== null
      ? (parseOptionalNumber(draft.tariffOverrideExVat) ?? defaultTariffExVat)
      : defaultTariffExVat;
  const effectiveTariffInclVat = roundTariff(effectiveTariffExVat * (1 + VAT_RATE));

  const matchingFeeders = useMemo(() => {
    if (draft.disco === 'AEDC' || draft.disco === 'IE' || draft.disco === 'EKEDC') {
      return VERIFIED_FEEDERS.filter((feeder) => feeder.disco === draft.disco);
    }
    return VERIFIED_FEEDERS;
  }, [draft.disco]);

  const selectedVerifiedFeeder = useMemo(
    () => VERIFIED_FEEDERS.find((item) => item.id === draft.feederId) ?? null,
    [draft.feederId],
  );

  const lowConfidenceFields = useMemo(() => {
    if (!fieldConfidence) {
      return [];
    }
    const entries: { key: keyof BillExtractionFieldConfidence; label: string; fieldId: string }[] = [
      { key: 'disco', label: 'DisCo Name', fieldId: 'audit-disco' },
      { key: 'documentType', label: 'Bill Type', fieldId: 'audit-doc-type' },
      { key: 'feederName', label: 'Feeder / Area', fieldId: 'audit-feeder' },
      { key: 'serviceBand', label: 'Tariff Band', fieldId: 'audit-band' },
      { key: 'billedAmountNaira', label: 'Billed / Paid Amount (₦)', fieldId: 'audit-amount' },
      { key: 'unitsKwh', label: 'Units (kWh)', fieldId: 'audit-units' },
      { key: 'deductionsTotalNaira', label: 'Deductions / Arrears (₦)', fieldId: 'audit-deductions' },
      { key: 'billingMonth', label: 'Billing Month', fieldId: 'audit-month' },
    ];
    return entries.filter((entry) => fieldConfidence[entry.key] !== 'high');
  }, [fieldConfidence]);

  const isLowConfidence = (key: keyof BillExtractionFieldConfidence): boolean => {
    if (!fieldConfidence) {
      return false;
    }
    return fieldConfidence[key] !== 'high';
  };

  const getFieldError = (fieldId: string): string | null =>
    errors.find((item) => item.fieldId === fieldId)?.message ?? null;

  const isPrepaid =
    draft.documentType === 'PREPAID_RECEIPT' || draft.documentType === 'PREPAID_SMS';
  const isEstimated = draft.documentType === 'ESTIMATED_BILL';

  const handleDiscoChange = (nextDisco: NigerianDiscoSlug) => {
    const meta = ALL_NIGERIAN_DISCOS.find((item) => item.slug === nextDisco);
    const nextState =
      meta && meta.coverageStates.length > 0 && !meta.coverageStates.includes(draft.state)
        ? (meta.coverageStates[0] ?? draft.state)
        : draft.state;

    setDraft((prev) => ({
      ...prev,
      disco: nextDisco,
      state: nextState,
      feederId: null,
    }));
  };

  const handleFeederInputChange = (value: string) => {
    const matched = VERIFIED_FEEDERS.find(
      (item) => item.name.toLowerCase() === value.trim().toLowerCase(),
    );
    if (matched) {
      setDraft((prev) => ({
        ...prev,
        feederId: matched.id,
        feederName: matched.name,
        disco: matched.disco,
        state: matched.state,
        serviceBand: matched.band,
      }));
      return;
    }
    setDraft((prev) => ({
      ...prev,
      feederId: null,
      feederName: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors: FieldValidationError[] = [];

    const amount = parseOptionalNumber(draft.billedAmountNaira);
    if (amount === null || amount <= 0) {
      validationErrors.push({
        fieldId: 'audit-amount',
        message: 'Enter a valid Naira amount greater than ₦0.',
      });
    }

    const units = parseOptionalNumber(draft.unitsKwh);
    if (isPrepaid && (units === null || units < 0)) {
      validationErrors.push({
        fieldId: 'audit-units',
        message: 'Enter the kWh units printed on your prepaid token receipt.',
      });
    }

    const tariffOverride = draft.tariffOverrideEnabled
      ? parseOptionalNumber(draft.tariffOverrideExVat)
      : null;
    if (draft.tariffOverrideEnabled && (tariffOverride === null || tariffOverride <= 0)) {
      validationErrors.push({
        fieldId: 'audit-tariff-override',
        message: 'Enter a valid per-kWh override tariff greater than ₦0, or reset to default.',
      });
    }

    const capOverride = parseOptionalNumber(draft.capOverrideKwh);
    if (draft.capOverrideKwh.trim().length > 0 && (capOverride === null || capOverride <= 0)) {
      validationErrors.push({
        fieldId: 'audit-cap-override',
        message: 'Enter a valid monthly feeder cap in kWh.',
      });
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      window.requestAnimationFrame(() => {
        errorSummaryRef.current?.focus();
      });
      return;
    }

    setErrors([]);
    setIsCalculating(true);

    const payload: AuditCalculateInput = {
      disco: draft.disco,
      documentType: draft.documentType,
      serviceBand: draft.serviceBand,
      customerClass: draft.customerClass,
      state: draft.state,
      feederId: draft.feederId,
      feederName: draft.feederName.trim() || null,
      billingMonth: draft.billingMonth.trim() || null,
      billedAmountNaira: amount ?? 0,
      currentChargeNaira: parseOptionalNumber(draft.currentChargeNaira),
      netArrearsNaira: parseOptionalNumber(draft.netArrearsNaira) ?? 0,
      unitsKwh: units,
      vatAmountNaira: null,
      deductionsTotalNaira: parseOptionalNumber(draft.deductionsTotalNaira) ?? 0,
      isNewTenantDisputingPriorDebt: draft.isNewTenantDisputingPriorDebt,
      tariffOverrideExVat: tariffOverride,
      capOverrideKwh: capOverride,
      appliances: [...draft.appliances],
      loggedBandAAvgHours: draft.loggedBandAAvgHours,
      bandAShortfallConsecutiveDays: draft.bandAShortfallConsecutiveDays,
    };

    try {
      const response = await fetch('/api/audit/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const rawJson: unknown = await response.json();
        const parsed = AuditCalculateResponseSchema.safeParse(rawJson);
        if (parsed.success) {
          onVerdictCalculated(
            parsed.data.data,
            draft,
            draft.tariffOverrideEnabled || capOverride !== null,
          );
          setIsCalculating(false);
          return;
        }
      }
      const fallbackVerdict = calculateAuditVerdict(payload);
      onVerdictCalculated(
        fallbackVerdict,
        draft,
        draft.tariffOverrideEnabled || capOverride !== null,
      );
    } catch {
      const fallbackVerdict = calculateAuditVerdict(payload);
      onVerdictCalculated(
        fallbackVerdict,
        draft,
        draft.tariffOverrideEnabled || capOverride !== null,
      );
    } finally {
      setIsCalculating(false);
    }
  };

  return (
    <form
      id="audit-review-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 pb-24 md:pb-4"
    >
      {errors.length > 0 ? (
        <div
          ref={errorSummaryRef}
          role="alert"
          tabIndex={-1}
          className="border border-app-alert-border border-l-4 border-l-app-alert bg-app-alert-bg p-4 text-app-alert-ink"
        >
          <h3 className="font-serif text-xl font-normal text-arche-ink">
            Please fix {errors.length} {errors.length === 1 ? 'field' : 'fields'} before calculating
          </h3>
          <ul className="arche-mono mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm">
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
      ) : null}

      {lowConfidenceFields.length > 0 ? (
        <div
          role="status"
          aria-live="polite"
          className="border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-4 text-app-expired-ink"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <div className="space-y-2">
              <p className="arche-mono text-xs font-semibold sm:text-sm">
                {lowConfidenceFields.length}{' '}
                {lowConfidenceFields.length === 1 ? 'field had' : 'fields had'} low scan clarity —
                please check the highlighted boxes against your printed bill:
              </p>
              <div className="flex flex-wrap gap-2">
                {lowConfidenceFields.map((item) => (
                  <a
                    key={item.key}
                    href={`#${item.fieldId}`}
                    className="arche-mono inline-flex min-h-[44px] items-center border border-app-expired bg-arche-surface px-3.5 text-xs font-semibold text-app-expired-ink transition-colors hover:bg-arche-bg"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {extractionNotes.length > 0 ? (
        <div className="arche-mono border border-dashed border-arche-line bg-arche-bg p-3.5 text-xs text-app-muted">
          <p className="font-semibold text-arche-ink uppercase">Scanner notes:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {extractionNotes.map((note, idx) => (
              <li key={`${note}-${idx}`}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="relative space-y-6 bg-arche-surface p-5 sm:p-7">
        <ArcheSquare className="pointer-events-none" />

        <div className="relative flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-arche-line pb-4">
          <div className="space-y-1.5">
            <ArcheEyebrow text="STEP 2 · CHECK & EDIT BILL DETAILS" />
            <h3 className="font-serif text-[1.75rem] leading-[1.08] font-normal tracking-[-0.02em] text-arche-ink sm:text-[2.125rem]">
              Confirm your bill numbers before running NERC math
            </h3>
          </div>
          <ArcheBadge tone="accent" className="bw-num py-1.5">
            Active: {formatNaira(effectiveTariffExVat)}/kWh + 7.5% VAT
          </ArcheBadge>
        </div>

        <fieldset
          id="audit-doc-type"
          className={cn(
            'relative space-y-2.5',
            isLowConfidence('documentType') &&
              'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
          )}
        >
          <legend className="arche-mono text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase">
            Bill / Receipt Type
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DOCUMENT_TYPE_OPTIONS.map((option) => {
              const active =
                draft.documentType === option.value ||
                (option.value === 'PREPAID_RECEIPT' && draft.documentType === 'PREPAID_SMS');
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, documentType: option.value }))}
                  aria-pressed={active}
                  className={cn(
                    'arche-mono min-h-[48px] border px-3 text-xs font-semibold tracking-[0.03em] uppercase transition-colors',
                    active
                      ? 'border-arche-accent bg-arche-accent text-white'
                      : 'border-dashed border-arche-line bg-arche-bg text-arche-ink hover:bg-app-wash',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {isLowConfidence('documentType') ? (
            <p className="arche-mono inline-flex items-center gap-1.5 text-xs font-medium text-app-expired-ink">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Verify against your printed bill</span>
            </p>
          ) : null}
        </fieldset>

        <div className="relative grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            className={cn(
              'space-y-1.5',
              isLowConfidence('disco') &&
                'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
            )}
          >
            <label
              htmlFor="audit-disco"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              Distribution Company (DisCo)
            </label>
            <select
              id="audit-disco"
              name="disco"
              value={draft.disco}
              onChange={(event) => handleDiscoChange(event.target.value as NigerianDiscoSlug)}
              aria-describedby={isLowConfidence('disco') ? 'audit-disco-warn' : undefined}
              className="wl-field min-h-[48px] w-full px-3 text-base"
            >
              {ALL_NIGERIAN_DISCOS.map((disco) => (
                <option key={disco.slug} value={disco.slug}>
                  {disco.shortName} — {disco.legalName}
                </option>
              ))}
            </select>
            {isLowConfidence('disco') ? (
              <p
                id="audit-disco-warn"
                className="arche-mono inline-flex items-center gap-1.5 text-xs font-medium text-app-expired-ink"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Verify against your printed bill</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="audit-state"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              State (for Regulatory Routing)
            </label>
            <select
              id="audit-state"
              name="state"
              value={draft.state}
              onChange={(event) => setDraft((prev) => ({ ...prev, state: event.target.value }))}
              className="wl-field min-h-[48px] w-full px-3 text-base"
            >
              {ALL_NIGERIAN_STATES.map((stateName) => (
                <option key={stateName} value={stateName}>
                  {stateName}
                </option>
              ))}
            </select>
          </div>

          <div
            className={cn(
              'space-y-1.5 md:col-span-2',
              isLowConfidence('feederName') &&
                'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
            )}
          >
            <label
              htmlFor="audit-feeder"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              Feeder / Area Name
            </label>
            <input
              id="audit-feeder"
              name="feederName"
              type="text"
              list="verified-feeders-datalist"
              autoComplete="off"
              placeholder="Search e.g. AT3_H21_PL_PL, Allen, Wuse 2, Lekki…"
              value={draft.feederName}
              onChange={(event) => handleFeederInputChange(event.target.value)}
              aria-describedby={isLowConfidence('feederName') ? 'audit-feeder-warn' : 'audit-feeder-help'}
              className="wl-field min-h-[48px] w-full px-3 text-base"
            />
            <datalist id="verified-feeders-datalist">
              {matchingFeeders.map((feeder) => (
                <option key={feeder.id} value={feeder.name}>
                  {feeder.disco} · {feeder.businessUnit} (Band {feeder.band}, Cap{' '}
                  {feeder.publishedCapKwh ?? 'N/A'} kWh)
                </option>
              ))}
            </datalist>
            <p id="audit-feeder-help" className="arche-mono text-xs text-app-muted">
              {selectedVerifiedFeeder
                ? `Matched NERC Order 307/2022 feeder (${selectedVerifiedFeeder.businessUnit}) · Published cap: ${selectedVerifiedFeeder.publishedCapKwh ?? 'N/A'} kWh/month.`
                : 'Pick a verified AEDC, IE, or EKEDC feeder for automatic NERC cap lookup, or type your local feeder name.'}
            </p>
            {isLowConfidence('feederName') ? (
              <p
                id="audit-feeder-warn"
                className="arche-mono inline-flex items-center gap-1.5 text-xs font-medium text-app-expired-ink"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Verify against your printed bill</span>
              </p>
            ) : null}
          </div>
        </div>

        <fieldset
          id="audit-band"
          className={cn(
            'relative space-y-2.5',
            isLowConfidence('serviceBand') &&
              'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
          )}
        >
          <legend className="arche-mono text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase">
            Service Tariff Band (NERC MYTO)
          </legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {BAND_OPTIONS.map((item) => {
              const active = draft.serviceBand === item.band;
              return (
                <button
                  key={item.band}
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, serviceBand: item.band }))}
                  aria-pressed={active}
                  className={cn(
                    'arche-mono flex min-h-[52px] flex-col items-center justify-center border px-2 py-1.5 text-center transition-colors',
                    active
                      ? 'border-arche-accent bg-arche-accent text-white'
                      : 'border-dashed border-arche-line bg-arche-bg text-arche-ink hover:bg-app-wash',
                  )}
                >
                  <span className="text-xs font-semibold uppercase sm:text-sm">{item.label}</span>
                  <span
                    className={cn(
                      'bw-num text-[11px]',
                      active ? 'text-white/80' : 'text-app-faint',
                    )}
                  >
                    {item.hint}
                  </span>
                </button>
              );
            })}
          </div>
          {isLowConfidence('serviceBand') ? (
            <p className="arche-mono inline-flex items-center gap-1.5 text-xs font-medium text-app-expired-ink">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Verify your tariff band printed on the bill</span>
            </p>
          ) : null}
        </fieldset>

        <div className="relative space-y-3 border border-dashed border-arche-line bg-arche-bg p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="arche-mono space-y-0.5">
              <p className="text-xs font-semibold text-arche-ink">
                Verified baseline for {draft.disco} Band {draft.serviceBand} ({getPromisedHoursForBand(draft.serviceBand)}h+):{' '}
                <span className="bw-num text-arche-accent">
                  {formatNaira(defaultTariffExVat)}/kWh ex-VAT
                </span>{' '}
                <span className="bw-num text-app-muted">
                  ({formatNaira(roundTariff(defaultTariffExVat * (1 + VAT_RATE)))}/kWh incl. 7.5% VAT)
                </span>
              </p>
              <p className="text-xs text-app-muted">
                Match the exact ₦/kWh printed on your receipt if a newer state tariff order applies
                (e.g., Enugu EERC Band A ₦160.40/kWh).
              </p>
            </div>

            {!draft.tariffOverrideEnabled ? (
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    tariffOverrideEnabled: true,
                    tariffOverrideExVat: prev.tariffOverrideExVat || String(defaultTariffExVat),
                  }))
                }
                className="arche-mono inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-dashed border-arche-line bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase transition-colors hover:bg-app-wash"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-arche-accent" strokeWidth={1.75} aria-hidden="true" />
                <span>Override rate</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    tariffOverrideEnabled: false,
                    tariffOverrideExVat: '',
                  }))
                }
                className="arche-mono inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-arche-accent bg-arche-surface px-3.5 text-xs font-semibold tracking-[0.04em] text-arche-accent uppercase transition-colors hover:bg-app-wash"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Reset to default</span>
              </button>
            )}
          </div>

          {draft.tariffOverrideEnabled ? (
            <div className="space-y-1.5">
              <label
                htmlFor="audit-tariff-override"
                className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
              >
                Manual Per-kWh Tariff Override (Ex-VAT, ₦/kWh)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1">
                  <span
                    aria-hidden="true"
                    className="bw-num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-app-faint"
                  >
                    ₦
                  </span>
                  <input
                    id="audit-tariff-override"
                    name="tariffOverrideExVat"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="e.g. 160.40…"
                    value={draft.tariffOverrideExVat}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        tariffOverrideExVat: event.target.value,
                      }))
                    }
                    aria-invalid={getFieldError('audit-tariff-override') !== null}
                    className="wl-field bw-num min-h-[48px] w-full border-solid border-arche-accent pl-8 pr-16 text-base"
                  />
                  <span
                    aria-hidden="true"
                    className="bw-num pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-app-faint"
                  >
                    /kWh
                  </span>
                </div>
                <p className="bw-num text-xs font-medium text-app-muted">
                  Incl. 7.5% VAT: {formatNaira(effectiveTariffInclVat)}/kWh
                </p>
              </div>
              {getFieldError('audit-tariff-override') ? (
                <p className="arche-mono text-xs font-semibold text-app-alert-ink">
                  {getFieldError('audit-tariff-override')}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="relative grid grid-cols-1 gap-4 md:grid-cols-2">
          <div
            className={cn(
              'space-y-1.5',
              isLowConfidence('billedAmountNaira') &&
                'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
            )}
          >
            <label
              htmlFor="audit-amount"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              {isPrepaid ? 'Total Amount Paid (₦)' : 'Billed Amount (₦)'}
            </label>
            <div className="relative">
              <span
                aria-hidden="true"
                className="bw-num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-app-faint"
              >
                ₦
              </span>
              <input
                id="audit-amount"
                name="billedAmountNaira"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder="e.g. 68000…"
                value={draft.billedAmountNaira}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, billedAmountNaira: event.target.value }))
                }
                aria-invalid={getFieldError('audit-amount') !== null}
                aria-describedby={
                  getFieldError('audit-amount')
                    ? 'audit-amount-err'
                    : isLowConfidence('billedAmountNaira')
                      ? 'audit-amount-warn'
                      : undefined
                }
                className="wl-field bw-num min-h-[48px] w-full pl-8 pr-3 text-base"
              />
            </div>
            {getFieldError('audit-amount') ? (
              <p id="audit-amount-err" className="arche-mono text-xs font-semibold text-app-alert-ink">
                {getFieldError('audit-amount')}
              </p>
            ) : null}
            {isLowConfidence('billedAmountNaira') ? (
              <p
                id="audit-amount-warn"
                className="arche-mono inline-flex items-center gap-1.5 text-xs font-medium text-app-expired-ink"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Verify against your printed bill</span>
              </p>
            ) : null}
          </div>

          <div
            className={cn(
              'space-y-1.5',
              isLowConfidence('unitsKwh') &&
                'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
            )}
          >
            <label
              htmlFor="audit-units"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              {isPrepaid ? 'Units Received on Token (kWh)' : 'Units Billed (kWh, optional)'}
            </label>
            <div className="relative">
              <input
                id="audit-units"
                name="unitsKwh"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                placeholder={isPrepaid ? 'e.g. 59.94…' : 'Leave blank if unmetered…'}
                value={draft.unitsKwh}
                onChange={(event) => setDraft((prev) => ({ ...prev, unitsKwh: event.target.value }))}
                aria-invalid={getFieldError('audit-units') !== null}
                aria-describedby={
                  getFieldError('audit-units')
                    ? 'audit-units-err'
                    : isLowConfidence('unitsKwh')
                      ? 'audit-units-warn'
                      : undefined
                }
                className="wl-field bw-num min-h-[48px] w-full pl-3 pr-14 text-base"
              />
              <span
                aria-hidden="true"
                className="bw-num pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-app-faint"
              >
                kWh
              </span>
            </div>
            {getFieldError('audit-units') ? (
              <p id="audit-units-err" className="arche-mono text-xs font-semibold text-app-alert-ink">
                {getFieldError('audit-units')}
              </p>
            ) : null}
            {isLowConfidence('unitsKwh') ? (
              <p
                id="audit-units-warn"
                className="arche-mono inline-flex items-center gap-1.5 text-xs font-medium text-app-expired-ink"
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Verify against your printed receipt</span>
              </p>
            ) : null}
          </div>

          {isPrepaid ? (
            <div
              className={cn(
                'space-y-1.5 md:col-span-2',
                isLowConfidence('deductionsTotalNaira') &&
                  'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
              )}
            >
              <label
                htmlFor="audit-deductions"
                className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
              >
                Debt / Arrears / Service Deductions Shown (₦, optional)
              </label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="bw-num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-app-faint"
                >
                  ₦
                </span>
                <input
                  id="audit-deductions"
                  name="deductionsTotalNaira"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="e.g. 6500 (leave 0 if none shown)…"
                  value={draft.deductionsTotalNaira}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      deductionsTotalNaira: event.target.value,
                    }))
                  }
                  className="wl-field bw-num min-h-[48px] w-full pl-8 pr-3 text-base"
                />
              </div>
              <label className="arche-mono mt-2 flex min-h-[44px] cursor-pointer items-center gap-3 border border-dashed border-arche-line bg-arche-bg px-3 py-2 text-xs text-arche-ink sm:text-sm">
                <input
                  type="checkbox"
                  checked={draft.isNewTenantDisputingPriorDebt}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      isNewTenantDisputingPriorDebt: event.target.checked,
                    }))
                  }
                  className="h-5 w-5 shrink-0 accent-arche-accent"
                />
                <span>
                  I am a new tenant disputing a previous occupant&apos;s arrears (NERC CPR 2023 Reg
                  29(3))
                </span>
              </label>
            </div>
          ) : null}

          {isEstimated ? (
            <>
              <div className="space-y-1.5">
                <label
                  htmlFor="audit-cap-override"
                  className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
                >
                  Monthly Feeder Cap Override (kWh, optional)
                </label>
                <input
                  id="audit-cap-override"
                  name="capOverrideKwh"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={
                    selectedVerifiedFeeder?.publishedCapKwh
                      ? `Default NERC cap: ${selectedVerifiedFeeder.publishedCapKwh} kWh…`
                      : 'Enter monthly NERC feeder cap in kWh…'
                  }
                  value={draft.capOverrideKwh}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, capOverrideKwh: event.target.value }))
                  }
                  aria-invalid={getFieldError('audit-cap-override') !== null}
                  className="wl-field bw-num min-h-[48px] w-full px-3 text-base"
                />
                {getFieldError('audit-cap-override') ? (
                  <p className="arche-mono text-xs font-semibold text-app-alert-ink">
                    {getFieldError('audit-cap-override')}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="audit-arrears"
                  className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
                >
                  Prior Balance / Net Arrears on Bill (₦, optional)
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="bw-num pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-base font-semibold text-app-faint"
                  >
                    ₦
                  </span>
                  <input
                    id="audit-arrears"
                    name="netArrearsNaira"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0…"
                    value={draft.netArrearsNaira}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, netArrearsNaira: event.target.value }))
                    }
                    className="wl-field bw-num min-h-[48px] w-full pl-8 pr-3 text-base"
                  />
                </div>
              </div>
            </>
          ) : null}

          <div
            className={cn(
              'space-y-1.5',
              isLowConfidence('billingMonth') &&
                'border border-app-expired-border border-l-4 border-l-app-expired bg-app-expired-bg p-3',
            )}
          >
            <label
              htmlFor="audit-month"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              Billing Month
            </label>
            <input
              id="audit-month"
              name="billingMonth"
              type="text"
              autoComplete="off"
              placeholder="e.g. November 2026…"
              value={draft.billingMonth}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, billingMonth: event.target.value }))
              }
              className="wl-field min-h-[48px] w-full px-3 text-base"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="audit-account"
              className="arche-mono block text-xs font-semibold tracking-[0.04em] text-arche-ink uppercase"
            >
              Account / Meter Number (optional)
            </label>
            <input
              id="audit-account"
              name="accountOrMeterNumber"
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder="e.g. 0159004821901…"
              value={draft.accountOrMeterNumber}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, accountOrMeterNumber: event.target.value }))
              }
              className="wl-field bw-num min-h-[48px] w-full px-3 text-base"
            />
          </div>
        </div>

        <div className="relative">
          <ApplianceChecklist
            appliances={draft.appliances}
            defaultExpanded={isEstimated}
            onChange={(nextAppliances) =>
              setDraft((prev) => ({ ...prev, appliances: nextAppliances }))
            }
          />
        </div>

        <div className="relative hidden items-center justify-end gap-3 border-t border-dashed border-arche-line pt-5 md:flex">
          <button
            type="submit"
            disabled={isCalculating}
            className="arche-btn-primary arche-mono inline-flex min-h-[52px] items-center justify-center gap-2.5 bg-arche-ink px-7 text-sm font-semibold tracking-[0.04em] text-white uppercase disabled:opacity-55"
          >
            {isCalculating ? (
              <>
                <Loader2
                  className="h-5 w-5 animate-spin motion-reduce:animate-none"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Calculating Verdict…</span>
              </>
            ) : (
              <>
                <Calculator className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Calculate Audit Verdict</span>
                <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-dashed border-arche-line bg-arche-bg/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-[6px] md:hidden">
        <button
          type="submit"
          disabled={isCalculating}
          className="arche-btn-primary arche-mono inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 bg-arche-ink px-6 text-sm font-semibold tracking-[0.04em] text-white uppercase disabled:opacity-55"
        >
          {isCalculating ? (
            <>
              <Loader2
                className="h-5 w-5 animate-spin motion-reduce:animate-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>Calculating Verdict…</span>
            </>
          ) : (
            <>
              <Check className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Calculate Audit Verdict</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
