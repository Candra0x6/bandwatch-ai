'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AuditVerdictResult,
  BillExtraction,
  FeederSupplyDetail,
  SampleCaseId,
} from '@/contracts';
import {
  SAMPLE_CASES,
  calculateAuditVerdict,
  findFeederByName,
  normalizeNigerianState,
  type SampleCaseDefinition,
} from '@/lib/domain';
import type { PreparedDocumentUpload } from '@/lib/client/image-compress';
import { AdministrativeDisclaimer } from './AdministrativeDisclaimer';
import { AppShell, type WorkspaceStep } from './AppShell';
import { AuditReviewForm, type AuditFormDraft } from './AuditReviewForm';
import { BillScanner } from './BillScanner';
import { EscalationBuilder } from './EscalationBuilder';
import { FeederSupplyTracker } from './FeederSupplyTracker';
import { LandingHero } from './LandingHero';
import { SampleCaseCards } from './SampleCaseCards';
import { VerdictDashboard } from './VerdictDashboard';

function createBlankDraft(): AuditFormDraft {
  return {
    disco: 'AEDC',
    state: 'FCT Abuja',
    feederId: null,
    feederName: '',
    documentType: 'ESTIMATED_BILL',
    serviceBand: 'C',
    customerClass: 'NON_MD',
    billingMonth: 'November 2026',
    accountOrMeterNumber: '',
    serviceAddress: '',
    billedAmountNaira: '',
    currentChargeNaira: '',
    netArrearsNaira: '0',
    unitsKwh: '',
    deductionsTotalNaira: '0',
    isNewTenantDisputingPriorDebt: false,
    tariffOverrideEnabled: false,
    tariffOverrideExVat: '',
    capOverrideKwh: '',
    appliances: [],
    loggedBandAAvgHours: null,
    bandAShortfallConsecutiveDays: 0,
  };
}

function draftFromSample(sample: SampleCaseDefinition): AuditFormDraft {
  return {
    disco: sample.input.disco,
    state: sample.input.state,
    feederId: sample.feederId,
    feederName: sample.feederName,
    documentType: sample.input.documentType,
    serviceBand: sample.input.serviceBand,
    customerClass: sample.input.customerClass,
    billingMonth: sample.billingMonth,
    accountOrMeterNumber: sample.accountOrMeterNumber,
    serviceAddress: sample.serviceAddress,
    billedAmountNaira: String(sample.input.billedAmountNaira),
    currentChargeNaira:
      sample.input.currentChargeNaira !== null && sample.input.currentChargeNaira !== undefined
        ? String(sample.input.currentChargeNaira)
        : '',
    netArrearsNaira: String(sample.input.netArrearsNaira),
    unitsKwh:
      sample.input.unitsKwh !== null && sample.input.unitsKwh !== undefined
        ? String(sample.input.unitsKwh)
        : '',
    deductionsTotalNaira: String(sample.input.deductionsTotalNaira),
    isNewTenantDisputingPriorDebt: sample.input.isNewTenantDisputingPriorDebt,
    tariffOverrideEnabled: false,
    tariffOverrideExVat: '',
    capOverrideKwh: '',
    appliances: [...sample.input.appliances],
    loggedBandAAvgHours: sample.input.loggedBandAAvgHours ?? null,
    bandAShortfallConsecutiveDays: sample.input.bandAShortfallConsecutiveDays,
  };
}

function draftFromExtraction(extraction: BillExtraction): AuditFormDraft {
  const matchedFeeder = extraction.feederName
    ? findFeederByName(extraction.feederName, extraction.disco)
    : undefined;
  const resolvedState = extraction.stateHint
    ? normalizeNigerianState(extraction.stateHint)
    : matchedFeeder?.state ?? (extraction.disco === 'IE' || extraction.disco === 'EKEDC' ? 'Lagos' : 'FCT Abuja');

  return {
    disco: extraction.disco,
    state: resolvedState,
    feederId: matchedFeeder?.id ?? null,
    feederName: matchedFeeder?.name ?? extraction.feederName ?? '',
    documentType: extraction.documentType,
    serviceBand: extraction.serviceBand ?? matchedFeeder?.band ?? 'A',
    customerClass: extraction.customerClass,
    billingMonth: extraction.billingMonth ?? 'November 2026',
    accountOrMeterNumber: extraction.accountNumber ?? extraction.meterNumber ?? '',
    serviceAddress: '',
    billedAmountNaira:
      extraction.billedAmountNaira !== null ? String(extraction.billedAmountNaira) : '',
    currentChargeNaira:
      extraction.currentChargeNaira !== null ? String(extraction.currentChargeNaira) : '',
    netArrearsNaira:
      extraction.netArrearsNaira !== null ? String(extraction.netArrearsNaira) : '0',
    unitsKwh: extraction.unitsKwh !== null ? String(extraction.unitsKwh) : '',
    deductionsTotalNaira:
      extraction.deductionsTotalNaira !== null ? String(extraction.deductionsTotalNaira) : '0',
    isNewTenantDisputingPriorDebt: false,
    tariffOverrideEnabled: false,
    tariffOverrideExVat:
      extraction.printedRateExVat !== null ? String(extraction.printedRateExVat) : '',
    capOverrideKwh: '',
    appliances: [],
    loggedBandAAvgHours: null,
    bandAShortfallConsecutiveDays: 0,
  };
}

export interface BandWatchWorkspaceProps {
  readonly samples: readonly SampleCaseDefinition[];
}

export function BandWatchWorkspace({ samples }: BandWatchWorkspaceProps) {
  const [activeStep, setActiveStep] = useState<WorkspaceStep>('landing');
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [formRevision, setFormRevision] = useState<number>(0);

  const [sampleCaseId, setSampleCaseId] = useState<SampleCaseId | null>(null);
  const [overridesApplied, setOverridesApplied] = useState<boolean>(false);
  const [uploadedDoc, setUploadedDoc] = useState<PreparedDocumentUpload | null>(null);
  const [extraction, setExtraction] = useState<BillExtraction | null>(null);
  const [draft, setDraft] = useState<AuditFormDraft>(() => createBlankDraft());
  const [verdict, setVerdict] = useState<AuditVerdictResult | null>(null);
  const [feederSummary, setFeederSummary] = useState<FeederSupplyDetail | null>(null);

  const uploadedDocRef = useRef<PreparedDocumentUpload | null>(null);

  const replaceUploadedDoc = useCallback((nextDoc: PreparedDocumentUpload | null) => {
    const previous = uploadedDocRef.current;
    if (previous?.previewUrl && previous.previewUrl !== nextDoc?.previewUrl) {
      URL.revokeObjectURL(previous.previewUrl);
    }
    uploadedDocRef.current = nextDoc;
    setUploadedDoc(nextDoc);
  }, []);

  useEffect(() => {
    return () => {
      if (uploadedDocRef.current?.previewUrl) {
        URL.revokeObjectURL(uploadedDocRef.current.previewUrl);
      }
    };
  }, []);

  const scrollToTop = useCallback(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0 });
    }
  }, []);

  const handleResetHome = () => {
    replaceUploadedDoc(null);
    setSampleCaseId(null);
    setOverridesApplied(false);
    setExtraction(null);
    setFeederSummary(null);
    setVerdict(null);
    setShowReviewForm(false);
    setDraft(createBlankDraft());
    setActiveStep('landing');
    scrollToTop();
  };

  const handleStartFreshBillAudit = () => {
    replaceUploadedDoc(null);
    setSampleCaseId(null);
    setOverridesApplied(false);
    setExtraction(null);
    setDraft(createBlankDraft());
    setShowReviewForm(false);
    setFormRevision((rev) => rev + 1);
    setActiveStep('bill');
    scrollToTop();
  };

  const handleJumpToSamples = () => {
    const target = document.getElementById('sample-cases');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectSample = (id: SampleCaseId) => {
    const sample = SAMPLE_CASES[id];
    replaceUploadedDoc(null);
    setSampleCaseId(id);
    setOverridesApplied(false);
    setExtraction(null);
    setDraft(draftFromSample(sample));
    setVerdict(sample.verdict);
    setFeederSummary(null);
    setFormRevision((rev) => rev + 1);
    setActiveStep('verdict');
    scrollToTop();
  };

  const handleExtractionComplete = (
    nextExtraction: BillExtraction,
    doc: PreparedDocumentUpload,
  ) => {
    replaceUploadedDoc(doc);
    setSampleCaseId(null);
    setOverridesApplied(false);
    setExtraction(nextExtraction);
    setDraft(draftFromExtraction(nextExtraction));
    setShowReviewForm(true);
    setFormRevision((rev) => rev + 1);
  };

  const handleManualEntry = () => {
    setSampleCaseId(null);
    setShowReviewForm(true);
    setFormRevision((rev) => rev + 1);
  };

  const handleVerdictCalculated = (
    nextVerdict: AuditVerdictResult,
    nextDraft: AuditFormDraft,
    hadOverrides: boolean,
  ) => {
    setDraft(nextDraft);
    setVerdict(nextVerdict);
    if (sampleCaseId !== null) {
      setOverridesApplied(true);
    } else {
      setOverridesApplied(hadOverrides);
    }
    setActiveStep('verdict');
    scrollToTop();
  };

  const handleEditFigures = () => {
    setShowReviewForm(true);
    setFormRevision((rev) => rev + 1);
    setActiveStep('bill');
    scrollToTop();
  };

  const handleIncludeSupplyInComplaint = (detail: FeederSupplyDetail) => {
    setFeederSummary(detail);
    const avgHours =
      detail.liveCommunity.avgHours !== null
        ? detail.liveCommunity.avgHours
        : detail.baselineSeries.avgHours;
    const consecutiveDays =
      detail.liveCommunity.dailySeries.length > 0
        ? Math.max(detail.baselineSeries.consecutiveShortfallDays, 7)
        : detail.baselineSeries.consecutiveShortfallDays;

    if (!verdict) {
      const kwhBasis = detail.feeder.publishedCapKwh ?? 300;
      const syntheticVerdict = calculateAuditVerdict({
        disco: detail.feeder.disco,
        documentType: 'PREPAID_RECEIPT',
        serviceBand: detail.feeder.band,
        customerClass: 'NON_MD',
        state: detail.feeder.state,
        feederId: detail.feeder.id,
        feederName: detail.feeder.name,
        billingMonth: 'November 2026',
        billedAmountNaira: Math.round(kwhBasis * 209.5 * 1.075),
        netArrearsNaira: 0,
        unitsKwh: kwhBasis,
        deductionsTotalNaira: 0,
        isNewTenantDisputingPriorDebt: false,
        appliances: [],
        loggedBandAAvgHours: avgHours,
        bandAShortfallConsecutiveDays: consecutiveDays,
      });
      setVerdict(syntheticVerdict);
      setDraft((prev) => ({
        ...prev,
        disco: detail.feeder.disco,
        state: detail.feeder.state,
        feederId: detail.feeder.id,
        feederName: detail.feeder.name,
        serviceBand: detail.feeder.band,
        loggedBandAAvgHours: avgHours,
        bandAShortfallConsecutiveDays: consecutiveDays,
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        feederId: detail.feeder.id,
        feederName: detail.feeder.name,
        state: detail.feeder.state,
      }));
    }

    setActiveStep('escalate');
    scrollToTop();
  };

  const activeSamplePersona = sampleCaseId ? SAMPLE_CASES[sampleCaseId] : null;

  return (
    <AppShell
      activeStep={activeStep}
      hasVerdict={verdict !== null}
      onResetHome={handleResetHome}
      onNavigateStep={(step) => {
        if (step === 'bill') {
          setShowReviewForm(verdict !== null || extraction !== null);
        }
        setActiveStep(step);
        scrollToTop();
      }}
    >
      {activeStep === 'landing' ? (
        <div className="space-y-8 md:space-y-12">
          <LandingHero
            onAuditMyBill={handleStartFreshBillAudit}
            onJumpToSamples={handleJumpToSamples}
            onOpenSupplyTracker={() => {
              setActiveStep('supply');
              scrollToTop();
            }}
          />
          <SampleCaseCards samples={samples} onSelectSample={handleSelectSample} />
          <AdministrativeDisclaimer />
        </div>
      ) : null}

      {activeStep === 'bill' ? (
        <div className="mx-auto max-w-4xl space-y-6">
          <BillScanner
            uploadedDoc={uploadedDoc}
            onDocumentPrepared={replaceUploadedDoc}
            onExtractionComplete={handleExtractionComplete}
            onManualEntry={handleManualEntry}
          />
          {showReviewForm ? (
            <AuditReviewForm
              key={formRevision}
              initialDraft={draft}
              fieldConfidence={extraction?.fieldConfidence ?? null}
              extractionNotes={extraction?.extractionNotes ?? []}
              onVerdictCalculated={handleVerdictCalculated}
            />
          ) : null}
        </div>
      ) : null}

      {activeStep === 'verdict' && verdict ? (
        <VerdictDashboard
          verdict={verdict}
          sampleCaseId={sampleCaseId}
          samplePersonaLabel={
            activeSamplePersona
              ? `${activeSamplePersona.personaName} (${activeSamplePersona.shortTitle})`
              : null
          }
          overridesApplied={overridesApplied}
          serviceBand={draft.serviceBand}
          onEditFigures={handleEditFigures}
          onAuditOwnBill={handleStartFreshBillAudit}
          onCheckBandASupply={() => {
            setActiveStep('supply');
            scrollToTop();
          }}
          onBuildComplaint={() => {
            setActiveStep('escalate');
            scrollToTop();
          }}
        />
      ) : null}

      {activeStep === 'supply' ? (
        <FeederSupplyTracker
          initialFeederId={draft.feederId}
          onIncludeSupplyInComplaint={handleIncludeSupplyInComplaint}
        />
      ) : null}

      {activeStep === 'escalate' && verdict ? (
        <EscalationBuilder
          key={`${draft.disco}-${draft.state}-${sampleCaseId ?? 'live'}`}
          disco={draft.disco}
          initialState={draft.state}
          initialConsumerName={activeSamplePersona?.personaName ?? ''}
          initialAccountOrMeterNumber={draft.accountOrMeterNumber}
          initialServiceAddress={draft.serviceAddress}
          verdict={verdict}
          feederSummary={feederSummary}
          uploadedDoc={uploadedDoc}
        />
      ) : null}
    </AppShell>
  );
}
