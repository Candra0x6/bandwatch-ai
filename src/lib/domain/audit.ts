import {
  AuditCalculateInputSchema,
  type AuditCalculateInput,
  type AuditCalculateRawInput,
  type AuditVerdictResult,
  type BandARemedySummary,
  type MathBreakdownRow,
  type NigerianDiscoSlug,
  type ServiceBand,
  type VerdictSeverity,
} from '@/contracts';
import { estimateApplianceLoad } from './appliances';
import { findFeederByName, getFeederById } from './feeders';
import { resolveJurisdiction } from './jurisdiction';
import {
  VAT_RATE,
  formatNaira,
  getDefaultTariffExVat,
  resolveTargetBandForHours,
  roundKwh,
  roundNaira,
  roundTariff,
} from './tariffs';

export const ADMINISTRATIVE_DISCLAIMER =
  'Administrative Support Notice: BandWatch AI provides an automated calculation worksheet and correspondence template to help consumers exercise Nigerian electricity regulatory rights. It does not constitute formal legal representation or regulatory adjudication.';

const ANTI_DEBT_OFFSET_NOTICE =
  'Under Directive No. NERC/2026/002, Band A shortfall compensation must be issued strictly as prepaid token or postpaid bill energy credits and is prohibited from offsetting pre-existing customer debt.';

export function evaluateBandASupply(
  avgHours: number,
  consecutiveDays: number,
  feederBand: ServiceBand,
  disco: NigerianDiscoSlug,
  monthlyKwhBasis: number,
  tariffOverrideExVat?: number | null,
): BandARemedySummary {
  const clampedHours = Math.max(0, Math.min(24, avgHours));
  const avgLoggedHours = roundKwh(clampedHours);
  const dailyShortfallHours = roundKwh(Math.max(0, 20 - clampedHours));
  const isBandA = feederBand === 'A';
  const belowThreshold = isBandA && clampedHours < 20;
  const requiresPublicNotice = belowThreshold && consecutiveDays >= 2;
  const downgradeEligible = belowThreshold && consecutiveDays >= 7;
  const recommendedTargetBand = downgradeEligible
    ? resolveTargetBandForHours(clampedHours)
    : null;

  const bandATariffExVat =
    tariffOverrideExVat ?? getDefaultTariffExVat(disco, 'A', 'NON_MD');
  const targetTariffExVat = recommendedTargetBand
    ? getDefaultTariffExVat(disco, recommendedTargetBand, 'NON_MD')
    : bandATariffExVat;
  const estimatedTariffSavingsExVat = recommendedTargetBand
    ? roundNaira(Math.max(0, bandATariffExVat - targetTariffExVat))
    : 0;

  const compensationBand: BandARemedySummary['compensationBand'] = !belowThreshold
    ? 'none'
    : clampedHours < 18
      ? 'special_20pct_under_18h'
      : 'partial_18_to_20h';

  const safeKwhBasis = Math.max(0, monthlyKwhBasis);
  const estimatedCreditKwh =
    compensationBand === 'special_20pct_under_18h'
      ? roundKwh(safeKwhBasis * 0.2)
      : 0;
  const estimatedCreditNaira = roundNaira(
    estimatedCreditKwh * bandATariffExVat * (1 + VAT_RATE),
  );

  return {
    promisedHours: 20,
    avgLoggedHours,
    dailyShortfallHours,
    requiresPublicNotice,
    downgradeEligible,
    recommendedTargetBand,
    estimatedTariffSavingsExVat,
    compensationBand,
    estimatedCreditKwh,
    estimatedCreditNaira,
    antiDebtOffsetNotice: ANTI_DEBT_OFFSET_NOTICE,
  };
}

export interface PrepaidUnpackResult {
  readonly impliedEnergyCostNaira: number;
  readonly expectedVatNaira: number;
  readonly grossEnergyValueNaira: number;
  readonly totalDeductionsNaira: number;
  readonly deductionPercent: number;
  readonly expectedUnitsWithoutDeductionKwh: number;
  readonly lostUnitsKwh: number;
  readonly impliedEffectiveRateExVat: number | null;
  readonly suspectedBandMisclassification: boolean;
  readonly flags: string[];
}

export function unpackPrepaidReceipt(params: {
  amountPaidNaira: number;
  unitsKwh: number;
  tariffExVat: number;
  explicitDeductionsNaira: number;
  serviceBand: ServiceBand;
  isNewTenantDisputingPriorDebt: boolean;
}): PrepaidUnpackResult {
  const amountPaid = roundNaira(params.amountPaidNaira);
  const tariffInclVatExact = params.tariffExVat * (1 + VAT_RATE);
  const unitsKwh = Math.max(0, params.unitsKwh);
  const expectedUnitsWithoutDeductionKwh =
    tariffInclVatExact > 0 ? roundKwh(amountPaid / tariffInclVatExact) : 0;

  const unitsEnergyCost = roundNaira(unitsKwh * params.tariffExVat);
  const unitsVat = roundNaira(unitsEnergyCost * VAT_RATE);
  const unitsGrossValue = roundNaira(unitsEnergyCost + unitsVat);
  const rawGap = roundNaira(Math.max(0, amountPaid - unitsGrossValue));

  let grossEnergyValueNaira = unitsGrossValue;
  let impliedEnergyCostNaira = unitsEnergyCost;
  let expectedVatNaira = unitsVat;
  let totalDeductionsNaira = rawGap < 1 ? 0 : rawGap;

  if (params.explicitDeductionsNaira > 0) {
    const explicit = roundNaira(Math.min(amountPaid, params.explicitDeductionsNaira));
    if (unitsKwh === 0 || Math.abs(rawGap - explicit) <= 2.0) {
      totalDeductionsNaira = explicit;
      grossEnergyValueNaira = roundNaira(Math.max(0, amountPaid - explicit));
      impliedEnergyCostNaira = roundNaira(grossEnergyValueNaira / (1 + VAT_RATE));
      expectedVatNaira = roundNaira(grossEnergyValueNaira - impliedEnergyCostNaira);
    } else if (explicit > totalDeductionsNaira) {
      totalDeductionsNaira = explicit;
    }
  }

  const deductionPercent =
    amountPaid > 0 ? roundKwh((totalDeductionsNaira / amountPaid) * 100) : 0;
  const lostUnitsKwh =
    tariffInclVatExact > 0 ? roundKwh(totalDeductionsNaira / tariffInclVatExact) : 0;
  const impliedEffectiveRateExVat =
    unitsKwh > 0 ? roundNaira(amountPaid / (1 + VAT_RATE) / unitsKwh) : null;

  const suspectedBandMisclassification =
    params.explicitDeductionsNaira === 0 &&
    impliedEffectiveRateExVat !== null &&
    params.tariffExVat > 0 &&
    Math.abs(impliedEffectiveRateExVat - params.tariffExVat) / params.tariffExVat > 0.05;

  const flags: string[] = [];

  if (suspectedBandMisclassification && impliedEffectiveRateExVat !== null) {
    flags.push(
      `Suspected Tariff Band Misclassification: effective ex-VAT rate of ${formatNaira(impliedEffectiveRateExVat)}/kWh deviates by more than 5% from Band ${params.serviceBand} rate (${formatNaira(params.tariffExVat)}/kWh) with zero declared debt deduction.`,
    );
  }

  if (totalDeductionsNaira > 0) {
    flags.push(
      `${formatNaira(totalDeductionsNaira)} (${deductionPercent.toFixed(1)}% of payment) was deducted before crediting energy units, reducing your token by approximately ${lostUnitsKwh.toFixed(2)} kWh.`,
    );
  }

  if (totalDeductionsNaira > 0 && params.isNewTenantDisputingPriorDebt) {
    flags.push(
      'NERC Customer Protection Regulations 2023 Reg 29(3) prohibits transferring previous occupant electricity arrears to a new tenant or deducting debt without a written installment agreement.',
    );
  }

  return {
    impliedEnergyCostNaira,
    expectedVatNaira,
    grossEnergyValueNaira,
    totalDeductionsNaira,
    deductionPercent,
    expectedUnitsWithoutDeductionKwh,
    lostUnitsKwh,
    impliedEffectiveRateExVat,
    suspectedBandMisclassification,
    flags,
  };
}

export interface EstimatedBillAuditResult {
  readonly currentCycleGrossNaira: number;
  readonly regulatedCapEnergyExVat: number | null;
  readonly regulatedCapVatNaira: number | null;
  readonly regulatedCapGrossNaira: number | null;
  readonly overchargeNaira: number;
  readonly impliedBilledKwh: number;
}

export function auditEstimatedBill(params: {
  billedAmountNaira: number;
  currentChargeNaira: number | null;
  vatAmountNaira: number | null;
  netArrearsNaira: number;
  tariffExVat: number;
  capKwh: number | null;
}): EstimatedBillAuditResult {
  const currentCycleGrossNaira =
    params.currentChargeNaira !== null
      ? roundNaira(
          params.currentChargeNaira +
            (params.vatAmountNaira ?? roundNaira(params.currentChargeNaira * VAT_RATE)),
        )
      : roundNaira(Math.max(0, params.billedAmountNaira - params.netArrearsNaira));

  const tariffInclVatExact = params.tariffExVat * (1 + VAT_RATE);
  const impliedBilledKwh =
    tariffInclVatExact > 0 ? roundKwh(currentCycleGrossNaira / tariffInclVatExact) : 0;

  if (params.capKwh === null) {
    return {
      currentCycleGrossNaira,
      regulatedCapEnergyExVat: null,
      regulatedCapVatNaira: null,
      regulatedCapGrossNaira: null,
      overchargeNaira: 0,
      impliedBilledKwh,
    };
  }

  const regulatedCapEnergyExVat = roundNaira(params.capKwh * params.tariffExVat);
  const regulatedCapVatNaira = roundNaira(regulatedCapEnergyExVat * VAT_RATE);
  const regulatedCapGrossNaira = roundNaira(params.capKwh * tariffInclVatExact);
  const overchargeNaira = roundNaira(
    Math.max(0, currentCycleGrossNaira - regulatedCapGrossNaira),
  );

  return {
    currentCycleGrossNaira,
    regulatedCapEnergyExVat,
    regulatedCapVatNaira,
    regulatedCapGrossNaira,
    overchargeNaira,
    impliedBilledKwh,
  };
}

function buildApplianceCheck(
  parsed: AuditCalculateInput,
  appliedTariffExVat: number,
  comparedKwh: number,
): AuditVerdictResult['applianceCheck'] {
  if (parsed.appliances.length === 0) {
    return null;
  }
  const estimate = estimateApplianceLoad(parsed.appliances);
  if (estimate.totalItems === 0) {
    return null;
  }
  const estimatedMonthlyCostMaxNaira = roundNaira(
    estimate.estimatedMonthlyKwhMax * appliedTariffExVat * (1 + VAT_RATE),
  );
  const exceedsRealisticLoad = comparedKwh > estimate.estimatedMonthlyKwhMax * 1.25;
  const summary = exceedsRealisticLoad
    ? `Your selected appliances draw roughly ${estimate.estimatedMonthlyKwhMin}–${estimate.estimatedMonthlyKwhMax} kWh/month (up to ${formatNaira(estimatedMonthlyCostMaxNaira)}), which is far below the ${comparedKwh.toFixed(1)} kWh implied on this bill.`
    : `Your selected appliances draw roughly ${estimate.estimatedMonthlyKwhMin}–${estimate.estimatedMonthlyKwhMax} kWh/month (up to ${formatNaira(estimatedMonthlyCostMaxNaira)}), consistent with the billed consumption.`;

  return {
    estimatedMonthlyKwhMin: estimate.estimatedMonthlyKwhMin,
    estimatedMonthlyKwhMax: estimate.estimatedMonthlyKwhMax,
    estimatedMonthlyCostMaxNaira,
    exceedsRealisticLoad,
    summary,
  };
}

export function calculateAuditVerdict(
  rawInput: AuditCalculateRawInput,
): AuditVerdictResult {
  const parsed = AuditCalculateInputSchema.parse(rawInput);

  const appliedTariffExVat =
    parsed.tariffOverrideExVat ??
    getDefaultTariffExVat(parsed.disco, parsed.serviceBand, parsed.customerClass);
  const tariffSource =
    parsed.tariffOverrideExVat !== null && parsed.tariffOverrideExVat !== undefined
      ? 'manual_override'
      : 'verified_default';
  const appliedTariffInclVat = roundTariff(appliedTariffExVat * (1 + VAT_RATE));

  const matchedFeeder = parsed.feederId
    ? getFeederById(parsed.feederId)
    : parsed.feederName
      ? findFeederByName(parsed.feederName, parsed.disco)
      : undefined;

  const appliedCapKwh =
    parsed.capOverrideKwh ?? matchedFeeder?.publishedCapKwh ?? null;
  const capSourceLabel =
    parsed.capOverrideKwh !== null && parsed.capOverrideKwh !== undefined
      ? 'Manual Feeder Cap Override (User Entered)'
      : matchedFeeder && matchedFeeder.publishedCapKwh !== null
        ? `${matchedFeeder.capScheduleLabel} — ${matchedFeeder.name}`
        : null;

  const jurisdictionStage1 = resolveJurisdiction(1, parsed.disco, parsed.state);
  const jurisdictionStage2 = resolveJurisdiction(2, parsed.disco, parsed.state);

  const monthlyKwhBasis =
    parsed.unitsKwh && parsed.unitsKwh > 0
      ? parsed.unitsKwh
      : appliedCapKwh ??
        roundKwh(parsed.billedAmountNaira / (appliedTariffExVat * (1 + VAT_RATE)));

  const bandARemedy =
    parsed.serviceBand === 'A' &&
    parsed.loggedBandAAvgHours !== null &&
    parsed.loggedBandAAvgHours !== undefined
      ? evaluateBandASupply(
          parsed.loggedBandAAvgHours,
          parsed.bandAShortfallConsecutiveDays,
          parsed.serviceBand,
          parsed.disco,
          monthlyKwhBasis,
          parsed.tariffOverrideExVat,
        )
      : null;

  const citations = new Set<string>([
    'NERC Customer Protection Regulations 2023 — 15 Working Days DisCo CCU Resolution Window',
  ]);

  if (
    parsed.documentType === 'PREPAID_RECEIPT' ||
    parsed.documentType === 'PREPAID_SMS'
  ) {
    const unitsKwh = parsed.unitsKwh ?? 0;
    const prepaid = unpackPrepaidReceipt({
      amountPaidNaira: parsed.billedAmountNaira,
      unitsKwh,
      tariffExVat: appliedTariffExVat,
      explicitDeductionsNaira: parsed.deductionsTotalNaira,
      serviceBand: parsed.serviceBand,
      isNewTenantDisputingPriorDebt: parsed.isNewTenantDisputingPriorDebt,
    });

    const applianceCheck = buildApplianceCheck(
      parsed,
      appliedTariffExVat,
      unitsKwh > 0 ? unitsKwh : prepaid.expectedUnitsWithoutDeductionKwh,
    );

    const mathBreakdown: MathBreakdownRow[] = [
      {
        label: 'Total Prepaid Vend Amount Paid',
        amountNaira: roundNaira(parsed.billedAmountNaira),
        unitDetail: `Band ${parsed.serviceBand} (${parsed.customerClass})`,
        isFlagged: false,
        isTotal: false,
      },
      {
        label: 'Applied Tariff Rate (Ex-VAT)',
        formula:
          tariffSource === 'manual_override'
            ? 'Manual tariff override'
            : `MYTO 2024–2026 verified baseline (${parsed.disco})`,
        amountNaira: appliedTariffExVat,
        unitDetail: `${formatNaira(appliedTariffExVat)}/kWh ex-VAT (${formatNaira(appliedTariffInclVat)}/kWh incl. 7.5% VAT)`,
        isFlagged: false,
        isTotal: false,
      },
      {
        label: 'Cost of Energy Units Credited',
        formula: `${unitsKwh.toFixed(2)} kWh × ${formatNaira(appliedTariffExVat)}/kWh`,
        amountNaira: prepaid.impliedEnergyCostNaira,
        unitDetail: `${unitsKwh.toFixed(2)} kWh received`,
        isFlagged: false,
        isTotal: false,
      },
      {
        label: 'Statutory VAT (7.5%)',
        formula: `${formatNaira(prepaid.impliedEnergyCostNaira)} × 7.5%`,
        amountNaira: prepaid.expectedVatNaira,
        isFlagged: false,
        isTotal: false,
      },
      {
        label: 'Gross Energy Value Credited',
        formula: 'Energy Cost + 7.5% VAT',
        amountNaira: prepaid.grossEnergyValueNaira,
        isFlagged: false,
        isTotal: false,
      },
    ];

    if (prepaid.totalDeductionsNaira > 0) {
      mathBreakdown.push({
        label: 'Total Deductions / Arrears Taken',
        formula: `${formatNaira(parsed.billedAmountNaira)} − ${formatNaira(prepaid.grossEnergyValueNaira)}`,
        amountNaira: prepaid.totalDeductionsNaira,
        unitDetail: `${prepaid.deductionPercent.toFixed(1)}% of payment (${prepaid.lostUnitsKwh.toFixed(2)} kWh lost)`,
        isFlagged: true,
        isTotal: true,
      });
    }

    if (bandARemedy && bandARemedy.compensationBand !== 'none') {
      citations.add(
        'Addendum No. NERC/2024/003 (Order on Migration of Customers & Compensation for Service Failure)',
      );
      if (bandARemedy.compensationBand === 'special_20pct_under_18h') {
        citations.add(
          'Directive No. NERC/2026/002 (20% Band A Special Shortfall Compensation Credit — Non-Offsettable Against Debt)',
        );
      }
      mathBreakdown.push({
        label: 'Band A 20% Shortfall Compensation Credit',
        formula: `20% × ${monthlyKwhBasis.toFixed(2)} kWh × ${formatNaira(appliedTariffExVat)} × 1.075`,
        amountNaira: bandARemedy.estimatedCreditNaira,
        unitDetail: `${bandARemedy.estimatedCreditKwh.toFixed(2)} kWh token credit (${bandARemedy.avgLoggedHours.toFixed(1)}h/day avg)`,
        isFlagged: true,
        isTotal: true,
      });
    }

    if (prepaid.totalDeductionsNaira > 0) {
      citations.add(
        'NERC Customer Protection Regulations 2023 — Reg 29(3) (Prohibition of Prior-Occupant Debt Transfer & Written Installment Mandate)',
      );
    }

    if (prepaid.suspectedBandMisclassification) {
      citations.add(
        'NERC MYTO Service-Based Tariff Enforcement Precedent (Band Misclassification Refund Mandate)',
      );
    }

    let verdictSeverity: VerdictSeverity = 'green';
    let verdictBadgeLabel = 'Tariff & Token Units Verified';
    let verdictHeadline = 'Your prepaid token units match the regulated tariff.';
    let plainLanguageSummary = `Your ${formatNaira(parsed.billedAmountNaira)} vend credited ${unitsKwh.toFixed(2)} kWh at Band ${parsed.serviceBand} (${formatNaira(appliedTariffExVat)}/kWh plus 7.5% VAT) with no unexpected arrears deduction detected.`;

    let moneySummary = {
      billedOrPaidLabel: 'Total Amount Paid',
      billedOrPaidNaira: roundNaira(parsed.billedAmountNaira),
      regulatedOrFairLabel: 'Energy Value Credited (incl. 7.5% VAT)',
      regulatedOrFairValueNaira: prepaid.grossEnergyValueNaira,
      varianceLabel: 'Unexplained Deduction',
      varianceNaira: prepaid.totalDeductionsNaira,
    };

    if (
      bandARemedy &&
      (bandARemedy.downgradeEligible ||
        bandARemedy.compensationBand === 'special_20pct_under_18h')
    ) {
      verdictSeverity = 'red';
      verdictBadgeLabel = 'Band A Shortfall Detected';
      verdictHeadline = `Your Band A feeder delivered ${bandARemedy.avgLoggedHours.toFixed(1)} hrs/day — eligible for Band ${bandARemedy.recommendedTargetBand ?? 'C'} downgrade and ${formatNaira(bandARemedy.estimatedCreditNaira)} credit.`;
      plainLanguageSummary = `You paid the Band A rate (${formatNaira(appliedTariffExVat)}/kWh ex-VAT) for ${formatNaira(parsed.billedAmountNaira)}, but your feeder averaged ${bandARemedy.avgLoggedHours.toFixed(1)} hours/day instead of the 20-hour minimum. Under NERC rules, you qualify for a Band downgrade and an estimated ${formatNaira(bandARemedy.estimatedCreditNaira)} (${bandARemedy.estimatedCreditKwh.toFixed(1)} kWh) token credit that cannot be used to offset old debt.`;
      moneySummary = {
        billedOrPaidLabel: 'Amount Paid (Band A Rate)',
        billedOrPaidNaira: roundNaira(parsed.billedAmountNaira),
        regulatedOrFairLabel: 'Estimated Net Cost After 20% Credit',
        regulatedOrFairValueNaira: roundNaira(
          Math.max(0, parsed.billedAmountNaira - bandARemedy.estimatedCreditNaira),
        ),
        varianceLabel: 'Estimated 20% Shortfall Credit',
        varianceNaira: bandARemedy.estimatedCreditNaira,
      };
    } else if (prepaid.suspectedBandMisclassification) {
      verdictSeverity = 'red';
      verdictBadgeLabel = 'Suspected Band Misclassification';
      verdictHeadline = `Your token was billed at ${formatNaira(prepaid.impliedEffectiveRateExVat ?? 0)}/kWh instead of Band ${parsed.serviceBand} (${formatNaira(appliedTariffExVat)}/kWh).`;
      plainLanguageSummary = `With no arrears deduction declared, your ${formatNaira(parsed.billedAmountNaira)} purchase yielded only ${unitsKwh.toFixed(2)} kWh instead of ${prepaid.expectedUnitsWithoutDeductionKwh.toFixed(2)} kWh. Request an immediate tariff-class verification and token credit adjustment from ${jurisdictionStage1.authorityName}.`;
      moneySummary = {
        billedOrPaidLabel: 'Total Amount Paid',
        billedOrPaidNaira: roundNaira(parsed.billedAmountNaira),
        regulatedOrFairLabel: 'Expected Value of Credited Units',
        regulatedOrFairValueNaira: prepaid.grossEnergyValueNaira,
        varianceLabel: 'Estimated Tariff Overcharge',
        varianceNaira: prepaid.totalDeductionsNaira,
      };
    } else if (prepaid.totalDeductionsNaira > 0) {
      verdictSeverity = 'amber';
      verdictBadgeLabel = 'Hidden Debt Deduction — Dispute Recommended';
      verdictHeadline = `${formatNaira(prepaid.totalDeductionsNaira)} (${prepaid.deductionPercent.toFixed(1)}%) was deducted from your ${formatNaira(parsed.billedAmountNaira)} vend.`;
      plainLanguageSummary = `Out of ${formatNaira(parsed.billedAmountNaira)} paid, only ${formatNaira(prepaid.grossEnergyValueNaira)} (${unitsKwh.toFixed(2)} kWh) went to electricity units while ${formatNaira(prepaid.totalDeductionsNaira)} (${prepaid.lostUnitsKwh.toFixed(2)} kWh lost) was taken as arrears/deductions. Under NERC Customer Protection Regulations 2023 Reg 29(3), prior-occupant debt cannot be transferred to a new customer and any recovery plan requires written agreement.`;
      moneySummary = {
        billedOrPaidLabel: 'Total Amount Paid',
        billedOrPaidNaira: roundNaira(parsed.billedAmountNaira),
        regulatedOrFairLabel: 'Energy Value Credited (incl. 7.5% VAT)',
        regulatedOrFairValueNaira: prepaid.grossEnergyValueNaira,
        varianceLabel: 'Total Deductions / Arrears Taken',
        varianceNaira: prepaid.totalDeductionsNaira,
      };
    } else if (bandARemedy && bandARemedy.compensationBand === 'partial_18_to_20h') {
      verdictSeverity = 'amber';
      verdictBadgeLabel = 'Band A Partial Supply Shortfall';
      verdictHeadline = `Feeder averaged ${bandARemedy.avgLoggedHours.toFixed(1)} hrs/day — below the 20-hour Band A floor.`;
      plainLanguageSummary = `Your feeder fell short of the 20-hour Band A guarantee (${bandARemedy.avgLoggedHours.toFixed(1)} hrs/day). Under Addendum No. NERC/2024/003, request a Band A service-failure reconciliation from ${jurisdictionStage1.authorityName}.`;
    }

    return {
      verdictSeverity,
      verdictBadgeLabel,
      verdictHeadline,
      plainLanguageSummary,
      moneySummary,
      appliedTariffExVat,
      appliedTariffInclVat,
      tariffSource,
      appliedCapKwh,
      capSourceLabel,
      mathBreakdown,
      prepaidAnalysis: prepaid,
      applianceCheck,
      bandARemedy,
      jurisdictionStage1,
      jurisdictionStage2,
      regulatoryCitations: Array.from(citations),
      disclaimer: ADMINISTRATIVE_DISCLAIMER,
    };
  }

  if (parsed.documentType === 'ESTIMATED_BILL') {
    citations.add(
      'Order No. NERC/307/2022 (Methodology for Determination of Monthly Energy Caps of Unmetered Customers)',
    );
    citations.add(
      'Orders No. NERC/2024/004–014 (NERC ₦10.5B Sanction & Mandatory Customer Credit Adjustments for Cap Violations)',
    );

    const estimated = auditEstimatedBill({
      billedAmountNaira: parsed.billedAmountNaira,
      currentChargeNaira: parsed.currentChargeNaira ?? null,
      vatAmountNaira: parsed.vatAmountNaira ?? null,
      netArrearsNaira: parsed.netArrearsNaira,
      tariffExVat: appliedTariffExVat,
      capKwh: appliedCapKwh,
    });

    const applianceCheck = buildApplianceCheck(
      parsed,
      appliedTariffExVat,
      parsed.unitsKwh && parsed.unitsKwh > 0
        ? parsed.unitsKwh
        : estimated.impliedBilledKwh,
    );

    const mathBreakdown: MathBreakdownRow[] = [
      {
        label: 'Current Month Estimated Bill (Gross)',
        amountNaira: estimated.currentCycleGrossNaira,
        unitDetail: `~${estimated.impliedBilledKwh.toFixed(1)} kWh implied at Band ${parsed.serviceBand}`,
        isFlagged: estimated.overchargeNaira > 0,
        isTotal: false,
      },
      {
        label: 'Applied Tariff Rate (Ex-VAT)',
        formula:
          tariffSource === 'manual_override'
            ? 'Manual tariff override'
            : `MYTO 2024–2026 verified baseline (${parsed.disco})`,
        amountNaira: appliedTariffExVat,
        unitDetail: `${formatNaira(appliedTariffExVat)}/kWh ex-VAT (${formatNaira(appliedTariffInclVat)}/kWh incl. 7.5% VAT)`,
        isFlagged: false,
        isTotal: false,
      },
    ];

    if (parsed.netArrearsNaira > 0) {
      mathBreakdown.push({
        label: 'Prior Balance / Net Arrears (Isolated Separately)',
        amountNaira: roundNaira(parsed.netArrearsNaira),
        unitDetail: 'Excluded from current-month cap comparison',
        isFlagged: false,
        isTotal: false,
      });
    }

    if (
      appliedCapKwh !== null &&
      estimated.regulatedCapEnergyExVat !== null &&
      estimated.regulatedCapVatNaira !== null &&
      estimated.regulatedCapGrossNaira !== null
    ) {
      mathBreakdown.push(
        {
          label: 'NERC Monthly Feeder Energy Cap (Ex-VAT)',
          formula: `${appliedCapKwh} kWh × ${formatNaira(appliedTariffExVat)}/kWh`,
          amountNaira: estimated.regulatedCapEnergyExVat,
          unitDetail: capSourceLabel ?? undefined,
          isFlagged: false,
          isTotal: false,
        },
        {
          label: 'Statutory VAT (7.5%) on Capped Energy',
          formula: `${formatNaira(estimated.regulatedCapEnergyExVat)} × 7.5%`,
          amountNaira: estimated.regulatedCapVatNaira,
          isFlagged: false,
          isTotal: false,
        },
        {
          label: 'Maximum Regulated Monthly Bill (Incl. 7.5% VAT)',
          formula: `${appliedCapKwh} kWh × ${formatNaira(appliedTariffExVat)} × 1.075`,
          amountNaira: estimated.regulatedCapGrossNaira,
          isFlagged: false,
          isTotal: false,
        },
        {
          label: 'Estimated Overcharge Above NERC Cap',
          formula: `${formatNaira(estimated.currentCycleGrossNaira)} − ${formatNaira(estimated.regulatedCapGrossNaira)}`,
          amountNaira: estimated.overchargeNaira,
          isFlagged: estimated.overchargeNaira > 0,
          isTotal: true,
        },
      );
    }

    let verdictSeverity: VerdictSeverity = 'green';
    let verdictBadgeLabel = 'Within NERC Monthly Energy Cap';
    let verdictHeadline = 'Your estimated bill falls within the NERC feeder cap.';
    let plainLanguageSummary = `Your current estimated bill of ${formatNaira(estimated.currentCycleGrossNaira)} is within the regulated feeder cap.`;

    if (
      estimated.regulatedCapGrossNaira !== null &&
      estimated.overchargeNaira > 0
    ) {
      const severe =
        estimated.overchargeNaira >= 5000 ||
        estimated.overchargeNaira / Math.max(1, estimated.regulatedCapGrossNaira) >=
          0.15;
      verdictSeverity = severe ? 'red' : 'amber';
      verdictBadgeLabel = severe
        ? 'Severe Estimated Cap Overcharge'
        : 'Estimated Bill Exceeds NERC Cap';
      verdictHeadline = `You were billed ${formatNaira(estimated.currentCycleGrossNaira)} against a ${formatNaira(estimated.regulatedCapGrossNaira)} NERC cap — an estimated ${formatNaira(estimated.overchargeNaira)} overcharge.`;
      plainLanguageSummary = `Under NERC Order No. NERC/307/2022, your feeder's regulated Band ${parsed.serviceBand} ceiling (${appliedCapKwh} kWh at ${formatNaira(appliedTariffExVat)}/kWh plus 7.5% VAT) is ${formatNaira(estimated.regulatedCapGrossNaira)}. Your bill exceeds this cap by ${formatNaira(estimated.overchargeNaira)}, entitling you to request an immediate credit adjustment from ${jurisdictionStage1.authorityName}.`;
    } else if (estimated.regulatedCapGrossNaira === null) {
      verdictSeverity = applianceCheck?.exceedsRealisticLoad ? 'amber' : 'amber';
      verdictBadgeLabel = 'Feeder Cap Required to Finalize Check';
      verdictHeadline =
        'Enter your feeder monthly energy cap (kWh) to compute your exact overcharge ceiling.';
      plainLanguageSummary = `No NERC published monthly cap was matched for this feeder yet. Enter the current month's kWh cap for your feeder to verify whether ${formatNaira(estimated.currentCycleGrossNaira)} exceeds the regulated ceiling.`;
    } else if (applianceCheck?.exceedsRealisticLoad) {
      verdictSeverity = 'amber';
      verdictBadgeLabel = 'Within Cap — Exceeds Typical Appliance Load';
      verdictHeadline = `Bill is within the ${appliedCapKwh} kWh cap, but exceeds your appliance load estimate.`;
      plainLanguageSummary = `${applianceCheck.summary} Under NERC's lower-of-two rule, you may still request a meter installation or billing review.`;
    }

    return {
      verdictSeverity,
      verdictBadgeLabel,
      verdictHeadline,
      plainLanguageSummary,
      moneySummary: {
        billedOrPaidLabel: 'Billed Estimated Amount',
        billedOrPaidNaira: estimated.currentCycleGrossNaira,
        regulatedOrFairLabel:
          appliedCapKwh !== null
            ? `NERC Regulated Cap (${appliedCapKwh} kWh)`
            : 'Expected Fair Value',
        regulatedOrFairValueNaira:
          estimated.regulatedCapGrossNaira ??
          applianceCheck?.estimatedMonthlyCostMaxNaira ??
          estimated.currentCycleGrossNaira,
        varianceLabel: 'Estimated Overcharge',
        varianceNaira: estimated.overchargeNaira,
      },
      appliedTariffExVat,
      appliedTariffInclVat,
      tariffSource,
      appliedCapKwh,
      capSourceLabel,
      mathBreakdown,
      prepaidAnalysis: null,
      applianceCheck,
      bandARemedy,
      jurisdictionStage1,
      jurisdictionStage2,
      regulatoryCitations: Array.from(citations),
      disclaimer: ADMINISTRATIVE_DISCLAIMER,
    };
  }

  const currentCycleGrossNaira =
    parsed.currentChargeNaira !== null && parsed.currentChargeNaira !== undefined
      ? roundNaira(
          parsed.currentChargeNaira +
            (parsed.vatAmountNaira ?? roundNaira(parsed.currentChargeNaira * VAT_RATE)),
        )
      : roundNaira(Math.max(0, parsed.billedAmountNaira - parsed.netArrearsNaira));

  const billedUnitsKwh =
    parsed.unitsKwh !== null && parsed.unitsKwh !== undefined && parsed.unitsKwh > 0
      ? parsed.unitsKwh
      : roundKwh(currentCycleGrossNaira / (appliedTariffExVat * (1 + VAT_RATE)));

  const expectedEnergyExVat = roundNaira(billedUnitsKwh * appliedTariffExVat);
  const expectedVat = roundNaira(expectedEnergyExVat * VAT_RATE);
  const expectedGross = roundNaira(expectedEnergyExVat + expectedVat);
  const varianceNaira = roundNaira(Math.max(0, currentCycleGrossNaira - expectedGross));
  const applianceCheck = buildApplianceCheck(parsed, appliedTariffExVat, billedUnitsKwh);

  const mathBreakdown: MathBreakdownRow[] = [
    {
      label: 'Current Month Metered Charge (Gross)',
      amountNaira: currentCycleGrossNaira,
      unitDetail: `${billedUnitsKwh.toFixed(2)} kWh metered`,
      isFlagged: varianceNaira > 1,
      isTotal: false,
    },
    {
      label: 'Expected Energy Charge (Ex-VAT)',
      formula: `${billedUnitsKwh.toFixed(2)} kWh × ${formatNaira(appliedTariffExVat)}/kWh`,
      amountNaira: expectedEnergyExVat,
      isFlagged: false,
      isTotal: false,
    },
    {
      label: 'Statutory VAT (7.5%)',
      formula: `${formatNaira(expectedEnergyExVat)} × 7.5%`,
      amountNaira: expectedVat,
      isFlagged: false,
      isTotal: false,
    },
    {
      label: 'Expected Total (Incl. 7.5% VAT)',
      amountNaira: expectedGross,
      isFlagged: false,
      isTotal: false,
    },
    {
      label: 'Billing Discrepancy',
      formula: `${formatNaira(currentCycleGrossNaira)} − ${formatNaira(expectedGross)}`,
      amountNaira: varianceNaira,
      isFlagged: varianceNaira > 1,
      isTotal: true,
    },
  ];

  let verdictSeverity: VerdictSeverity = 'green';
  let verdictBadgeLabel = 'Postpaid Metered Bill Verified';
  let verdictHeadline = 'Your metered charges match the regulated tariff and 7.5% VAT.';
  let plainLanguageSummary = `Your metered charge of ${formatNaira(currentCycleGrossNaira)} aligns with ${billedUnitsKwh.toFixed(2)} kWh at Band ${parsed.serviceBand} (${formatNaira(appliedTariffExVat)}/kWh plus 7.5% VAT).`;

  if (
    bandARemedy &&
    (bandARemedy.downgradeEligible ||
      bandARemedy.compensationBand === 'special_20pct_under_18h')
  ) {
    citations.add(
      'Directive No. NERC/2026/002 (20% Band A Special Shortfall Compensation Credit — Non-Offsettable Against Debt)',
    );
    verdictSeverity = 'red';
    verdictBadgeLabel = 'Band A Shortfall Detected';
    verdictHeadline = `Band A supply averaged ${bandARemedy.avgLoggedHours.toFixed(1)} hrs/day — eligible for downgrade and ${formatNaira(bandARemedy.estimatedCreditNaira)} bill credit.`;
    plainLanguageSummary = `Although your meter reading matches the Band A rate, your feeder fell below the 20-hour minimum (${bandARemedy.avgLoggedHours.toFixed(1)} hrs/day). You can claim a Band downgrade and an estimated ${formatNaira(bandARemedy.estimatedCreditNaira)} credit.`;
  } else if (varianceNaira > expectedGross * 0.05 && varianceNaira > 100) {
    verdictSeverity = 'red';
    verdictBadgeLabel = 'Metered Tariff Overcharge Detected';
    verdictHeadline = `Billed ${formatNaira(currentCycleGrossNaira)} vs ${formatNaira(expectedGross)} expected — ${formatNaira(varianceNaira)} overcharge.`;
    plainLanguageSummary = `Your metered bill exceeds ${billedUnitsKwh.toFixed(2)} kWh × ${formatNaira(appliedTariffExVat)}/kWh + 7.5% VAT by ${formatNaira(varianceNaira)}. Request a billing reconciliation from ${jurisdictionStage1.authorityName}.`;
  } else if (varianceNaira > 50 || (bandARemedy && bandARemedy.compensationBand === 'partial_18_to_20h')) {
    verdictSeverity = 'amber';
    verdictBadgeLabel = 'Minor Discrepancy — Review Recommended';
    verdictHeadline = `Review a ${formatNaira(varianceNaira)} variance on your metered statement.`;
    plainLanguageSummary = `A variance of ${formatNaira(varianceNaira)} was found between your metered units and the gross charge. Check for unitemized adjustments or Band A service-failure compensation.`;
  }

  return {
    verdictSeverity,
    verdictBadgeLabel,
    verdictHeadline,
    plainLanguageSummary,
    moneySummary: {
      billedOrPaidLabel: 'Billed Metered Charge',
      billedOrPaidNaira: currentCycleGrossNaira,
      regulatedOrFairLabel: 'Expected Charge (Incl. 7.5% VAT)',
      regulatedOrFairValueNaira: expectedGross,
      varianceLabel:
        bandARemedy && bandARemedy.estimatedCreditNaira > 0 && varianceNaira === 0
          ? 'Estimated 20% Shortfall Credit'
          : 'Billing Variance',
      varianceNaira:
        bandARemedy && bandARemedy.estimatedCreditNaira > 0 && varianceNaira === 0
          ? bandARemedy.estimatedCreditNaira
          : varianceNaira,
    },
    appliedTariffExVat,
    appliedTariffInclVat,
    tariffSource,
    appliedCapKwh,
    capSourceLabel,
    mathBreakdown,
    prepaidAnalysis: null,
    applianceCheck,
    bandARemedy,
    jurisdictionStage1,
    jurisdictionStage2,
    regulatoryCitations: Array.from(citations),
    disclaimer: ADMINISTRATIVE_DISCLAIMER,
  };
}
