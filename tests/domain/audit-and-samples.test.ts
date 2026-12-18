import { describe, expect, it } from 'vitest';
import {
  AuditVerdictResultSchema,
  FeederSupplyDetailSchema,
  type VoiceLanguage,
} from '@/contracts';
import { InMemorySupplyTrackerRepository } from '@/db/repository';
import {
  ADMINISTRATIVE_DISCLAIMER,
  SAMPLE_CASES,
  calculateAuditVerdict,
  evaluateBandASupply,
  unpackPrepaidReceipt,
} from '@/lib/domain';

describe('deterministic audit engine and reconciled sample cases', () => {
  it('reconciles Tunde (IE Lagos Band A 12.5h shortfall -> LASERC) to kobo precision', () => {
    const verdict = SAMPLE_CASES.tunde.verdict;

    expect(verdict.verdictSeverity).toBe('red');
    expect(verdict.bandARemedy).not.toBeNull();
    expect(verdict.bandARemedy?.downgradeEligible).toBe(true);
    expect(verdict.bandARemedy?.requiresPublicNotice).toBe(true);
    expect(verdict.bandARemedy?.recommendedTargetBand).toBe('C');
    expect(verdict.bandARemedy?.estimatedTariffSavingsExVat).toBe(163.7);
    expect(verdict.bandARemedy?.compensationBand).toBe('special_20pct_under_18h');
    expect(verdict.bandARemedy?.estimatedCreditKwh).toBe(60);
    expect(verdict.bandARemedy?.estimatedCreditNaira).toBe(13512.75);
    expect(verdict.moneySummary.billedOrPaidNaira).toBe(67563.75);
    expect(verdict.moneySummary.varianceNaira).toBe(13512.75);

    expect(verdict.jurisdictionStage1.email).toBe('customercare@ikejaelectric.com');
    expect(verdict.jurisdictionStage2.level).toBe('state_regulator');
    expect(verdict.jurisdictionStage2.acronym).toBe('LASERC');
    expect(verdict.jurisdictionStage2.email).toBe('consumeraffairs@laserc.com.ng');
    expect(verdict.disclaimer).toBe(ADMINISTRATIVE_DISCLAIMER);
  });

  it('reconciles Amina (AEDC Lugbe Band C 216 kWh cap -> NERC Abuja Forum) to kobo precision', () => {
    const verdict = SAMPLE_CASES.amina.verdict;

    expect(verdict.verdictSeverity).toBe('red');
    expect(verdict.appliedTariffExVat).toBe(51.79);
    expect(verdict.appliedCapKwh).toBe(216);
    expect(verdict.moneySummary.billedOrPaidNaira).toBe(68000);
    expect(verdict.moneySummary.regulatedOrFairValueNaira).toBe(12025.64);
    expect(verdict.moneySummary.varianceNaira).toBe(55974.36);

    expect(verdict.applianceCheck).not.toBeNull();
    expect(verdict.applianceCheck?.exceedsRealisticLoad).toBe(true);

    expect(verdict.jurisdictionStage1.email).toBe('customercare@abujaelectricity.com');
    expect(verdict.jurisdictionStage2.level).toBe('federal_nerc');
    expect(verdict.jurisdictionStage2.authorityName).toBe('NERC Abuja Forum Office');
    expect(verdict.jurisdictionStage2.email).toBe('abujaforum@nerc.gov.ng');
  });

  it('reconciles Chinedu (AEDC Gwarinpa prepaid arrears deduction -> Reg 29(3)) to kobo precision', () => {
    const verdict = SAMPLE_CASES.chinedu.verdict;

    expect(verdict.verdictSeverity).toBe('amber');
    expect(verdict.prepaidAnalysis).not.toBeNull();
    expect(verdict.prepaidAnalysis?.impliedEnergyCostNaira).toBe(12558.14);
    expect(verdict.prepaidAnalysis?.expectedVatNaira).toBe(941.86);
    expect(verdict.prepaidAnalysis?.grossEnergyValueNaira).toBe(13500);
    expect(verdict.prepaidAnalysis?.totalDeductionsNaira).toBe(6500);
    expect(verdict.prepaidAnalysis?.deductionPercent).toBe(32.5);
    expect(verdict.prepaidAnalysis?.expectedUnitsWithoutDeductionKwh).toBe(88.81);
    expect(verdict.prepaidAnalysis?.lostUnitsKwh).toBeCloseTo(28.86, 2);
    expect(verdict.prepaidAnalysis?.suspectedBandMisclassification).toBe(false);

    expect(
      verdict.regulatoryCitations.some((citation) => citation.includes('Reg 29(3)')),
    ).toBe(true);
    expect(verdict.jurisdictionStage2.authorityName).toBe('NERC Abuja Forum Office');
    expect(verdict.jurisdictionStage2.email).toBe('abujaforum@nerc.gov.ng');
  });

  it('supports manual tariff override (Enugu ₦160.40/kWh) and recalculates 7.5% VAT accurately', () => {
    const verdict = calculateAuditVerdict({
      disco: 'EEDC',
      documentType: 'ESTIMATED_BILL',
      serviceBand: 'A',
      customerClass: 'NON_MD',
      state: 'Enugu',
      billedAmountNaira: 45000,
      capOverrideKwh: 150,
      tariffOverrideExVat: 160.4,
    });

    expect(verdict.tariffSource).toBe('manual_override');
    expect(verdict.appliedTariffExVat).toBe(160.4);
    expect(verdict.appliedTariffInclVat).toBe(172.43);
    expect(verdict.moneySummary.regulatedOrFairValueNaira).toBe(25864.5);
    expect(verdict.moneySummary.varianceNaira).toBe(19135.5);
    expect(verdict.jurisdictionStage2.level).toBe('state_regulator');
    expect(verdict.jurisdictionStage2.acronym).toBe('EERC');
  });

  it('detects prepaid tariff band misclassification (> 5% rate deviation with zero debt)', () => {
    const prepaid = unpackPrepaidReceipt({
      amountPaidNaira: 22521.25,
      unitsKwh: 100,
      tariffExVat: 51.79,
      explicitDeductionsNaira: 0,
      serviceBand: 'C',
      isNewTenantDisputingPriorDebt: false,
    });

    expect(prepaid.suspectedBandMisclassification).toBe(true);
    expect(prepaid.impliedEffectiveRateExVat).toBe(209.5);

    const verdict = calculateAuditVerdict({
      disco: 'AEDC',
      documentType: 'PREPAID_RECEIPT',
      serviceBand: 'C',
      customerClass: 'NON_MD',
      state: 'FCT Abuja',
      billedAmountNaira: 22521.25,
      unitsKwh: 100,
      deductionsTotalNaira: 0,
    });

    expect(verdict.verdictSeverity).toBe('red');
    expect(verdict.prepaidAnalysis?.suspectedBandMisclassification).toBe(true);
  });

  it('handles Band A threshold boundaries and clamps zero-overcharge estimated bills cleanly', () => {
    const compliant = evaluateBandASupply(20.5, 0, 'A', 'IE', 300);
    expect(compliant.dailyShortfallHours).toBe(0);
    expect(compliant.requiresPublicNotice).toBe(false);
    expect(compliant.downgradeEligible).toBe(false);
    expect(compliant.compensationBand).toBe('none');
    expect(compliant.estimatedCreditNaira).toBe(0);

    const partial = evaluateBandASupply(18.5, 3, 'A', 'IE', 300);
    expect(partial.requiresPublicNotice).toBe(true);
    expect(partial.downgradeEligible).toBe(false);
    expect(partial.compensationBand).toBe('partial_18_to_20h');
    expect(partial.estimatedCreditNaira).toBe(0);

    const underCap = calculateAuditVerdict({
      disco: 'AEDC',
      documentType: 'ESTIMATED_BILL',
      serviceBand: 'C',
      customerClass: 'NON_MD',
      state: 'FCT Abuja',
      feederId: 'aedc-lugbe-pl-pl',
      billedAmountNaira: 10000,
      netArrearsNaira: 0,
    });

    expect(underCap.verdictSeverity).toBe('green');
    expect(underCap.moneySummary.varianceNaira).toBe(0);

    const zeroUnitsPrepaid = unpackPrepaidReceipt({
      amountPaidNaira: 5000,
      unitsKwh: 0,
      tariffExVat: 209.5,
      explicitDeductionsNaira: 5000,
      serviceBand: 'A',
      isNewTenantDisputingPriorDebt: true,
    });
    expect(zeroUnitsPrepaid.impliedEffectiveRateExVat).toBeNull();
    expect(zeroUnitsPrepaid.suspectedBandMisclassification).toBe(false);
    expect(zeroUnitsPrepaid.totalDeductionsNaira).toBe(5000);

    const arrearsExceedingBill = calculateAuditVerdict({
      disco: 'AEDC',
      documentType: 'ESTIMATED_BILL',
      serviceBand: 'C',
      customerClass: 'NON_MD',
      state: 'FCT Abuja',
      feederId: 'aedc-lugbe-pl-pl',
      billedAmountNaira: 15000,
      netArrearsNaira: 20000,
    });
    expect(arrearsExceedingBill.moneySummary.billedOrPaidNaira).toBe(0);
    expect(arrearsExceedingBill.moneySummary.varianceNaira).toBe(0);
  });

  it('provides 15 localized 75-110 word sample transcripts with exact Naira figures and diacritics', () => {
    const languages: readonly VoiceLanguage[] = ['en', 'pcm', 'yo', 'ha', 'ig'];

    const requiredAmounts = {
      tunde: ['\u20A667,563.75', '\u20A6209.50', '\u20A645.80', '\u20A613,512.75'],
      amina: ['\u20A668,000.00', '\u20A612,025.64', '\u20A655,974.36'],
      chinedu: ['\u20A620,000.00', '\u20A613,500.00', '\u20A66,500.00'],
    } as const;

    for (const sampleId of ['tunde', 'amina', 'chinedu'] as const) {
      const sample = SAMPLE_CASES[sampleId];
      for (const lang of languages) {
        const text = sample.transcripts[lang];
        const wordCount = text.trim().split(/\s+/).length;
        expect(wordCount).toBeGreaterThanOrEqual(75);
        expect(wordCount).toBeLessThanOrEqual(110);

        for (const amount of requiredAmounts[sampleId]) {
          expect(text).toContain(amount);
        }
      }

      expect(sample.transcripts.yo).toMatch(/[ẹọṣàáèéìíòóùú]/);
      expect(sample.transcripts.ha).toMatch(/[ɓɗƙƴ]/);
      expect(sample.transcripts.ig).toMatch(/[ịọụṅ]/);
    }
  });

  it('validates all sample verdicts and feeder details against bounded schemas and rejects oversized payloads', async () => {
    for (const sampleId of ['tunde', 'amina', 'chinedu'] as const) {
      expect(() =>
        AuditVerdictResultSchema.parse(SAMPLE_CASES[sampleId].verdict),
      ).not.toThrow();
    }

    const oversizedVerdict = {
      ...SAMPLE_CASES.amina.verdict,
      verdictHeadline: 'A'.repeat(1001),
    };
    expect(AuditVerdictResultSchema.safeParse(oversizedVerdict).success).toBe(
      false,
    );

    const oversizedBreakdown = {
      ...SAMPLE_CASES.amina.verdict,
      mathBreakdown: Array.from({ length: 31 }, () => ({
        label: 'Row',
        amountNaira: 1,
        isFlagged: false,
        isTotal: false,
      })),
    };
    expect(AuditVerdictResultSchema.safeParse(oversizedBreakdown).success).toBe(
      false,
    );

    const repo = new InMemorySupplyTrackerRepository();
    const detail = await repo.getFeederDetail('ie-ikeja-allen');
    expect(detail).not.toBeNull();
    expect(() => FeederSupplyDetailSchema.parse(detail)).not.toThrow();

    const oversizedFeeder = {
      ...detail,
      baselineSeries: {
        dataLabel: 'Sample Baseline Data' as const,
        days: Array.from({ length: 15 }, () => ({
          dayOffset: 0,
          label: 'Today',
          hours: 12,
        })),
        avgHours: 12,
        consecutiveShortfallDays: 7,
      },
    };
    expect(FeederSupplyDetailSchema.safeParse(oversizedFeeder).success).toBe(
      false,
    );
  });
});
