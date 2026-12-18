import type {
  DisputePackInput,
  EscalationStage,
  JurisdictionTarget,
} from '@/contracts';
import { ADMINISTRATIVE_DISCLAIMER } from './audit';
import { resolveJurisdiction } from './jurisdiction';
import { formatNaira, getDiscoMetadata } from './tariffs';

export interface DisputeLetterContent {
  readonly referenceId: string;
  readonly dateWat: string;
  readonly stage: EscalationStage;
  readonly recipient: JurisdictionTarget;
  readonly subject: string;
  readonly salutation: string;
  readonly openingParagraph: string;
  readonly factsParagraphs: readonly string[];
  readonly remediesRequested: readonly string[];
  readonly closingParagraph: string;
  readonly signOff: string;
  readonly fullPlainText: string;
  readonly disclaimer: string;
}

export function formatWatDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Lagos',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function buildReferenceId(stage: EscalationStage, dateWat: string, seedText: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = (hash >>> 0).toString(36).toUpperCase().slice(0, 6).padStart(6, '0');
  const compactDate = dateWat.replace(/-/g, '');
  return `BW-S${stage}-${compactDate}-${suffix}`;
}

export function buildDisputeLetterContent(
  input: DisputePackInput,
  now: Date = new Date(),
): DisputeLetterContent {
  const dateWat = formatWatDate(now);
  const recipient = resolveJurisdiction(
    input.stage,
    input.disco,
    input.state,
    input.recipientEmailOverride,
  );
  const discoName =
    input.discoCustomName?.trim() || getDiscoMetadata(input.disco).legalName;
  const accountLabel = input.accountOrMeterNumber?.trim() || 'Provided on attached statement';
  const addressLabel = input.serviceAddress?.trim() || `${input.state}, Nigeria`;
  const referenceId = buildReferenceId(
    input.stage,
    dateWat,
    `${input.consumerName}|${accountLabel}|${input.verdict.moneySummary.billedOrPaidNaira}`,
  );

  const subject =
    input.stage === 1
      ? `FORMAL ELECTRICITY BILLING / SERVICE DISPUTE — ${input.verdict.verdictBadgeLabel.toUpperCase()} (Account/Meter: ${accountLabel})`
      : `STAGE 2 REGULATORY ESCALATION AGAINST ${discoName.toUpperCase()} — ${input.verdict.verdictBadgeLabel.toUpperCase()} (Ticket: ${input.stage1TicketNumber?.trim() || 'Stage 1 Unresolved'})`;

  const salutation =
    input.stage === 1
      ? `Dear Customer Complaints Unit Manager (${discoName}),`
      : `Dear Consumer Affairs Directorate (${recipient.authorityName}),`;

  const openingParagraph =
    input.stage === 1
      ? `I am writing formally under the NERC Customer Protection Regulations 2023 to dispute an electricity billing and/or service-band charge on my account (${accountLabel}) located at ${addressLabel}. Please issue an official complaint acknowledgement ticket number upon receipt and resolve this dispute within the mandatory 15 working days.`
      : `I hereby escalate an unresolved consumer complaint against ${discoName} regarding Account/Meter ${accountLabel} (${addressLabel}). ${
          input.stage1TicketNumber?.trim()
            ? `This complaint was first lodged with ${discoName}'s Customer Complaints Unit under Ticket Reference ${input.stage1TicketNumber.trim()}${input.stage1SubmittedDate?.trim() ? ` on ${input.stage1SubmittedDate.trim()}` : ''}, and remains unresolved or unsatisfactorily addressed beyond the statutory 15-working-day window under NERC Customer Protection Regulations 2023.`
            : `A Stage 1 complaint was previously raised with ${discoName}'s Customer Complaints Unit without satisfactory resolution within the statutory 15-working-day period under NERC Customer Protection Regulations 2023.`
        }`;

  const factsParagraphs: string[] = [
    `Summary of Audit Finding (${input.verdict.verdictBadgeLabel}): ${input.verdict.verdictHeadline}`,
    `Financial Breakdown: ${input.verdict.moneySummary.billedOrPaidLabel}: ${formatNaira(input.verdict.moneySummary.billedOrPaidNaira)} | ${input.verdict.moneySummary.regulatedOrFairLabel}: ${formatNaira(input.verdict.moneySummary.regulatedOrFairValueNaira)} | ${input.verdict.moneySummary.varianceLabel}: ${formatNaira(input.verdict.moneySummary.varianceNaira)}. Applied Tariff: ${formatNaira(input.verdict.appliedTariffExVat)}/kWh ex-VAT (${formatNaira(input.verdict.appliedTariffInclVat)}/kWh incl. 7.5% VAT).`,
  ];

  if (input.verdict.prepaidAnalysis && input.verdict.prepaidAnalysis.flags.length > 0) {
    factsParagraphs.push(
      `Prepaid Receipt Analysis: ${input.verdict.prepaidAnalysis.flags.join(' ')}`,
    );
  }

  if (input.verdict.applianceCheck) {
    factsParagraphs.push(`Appliance Load Cross-Check: ${input.verdict.applianceCheck.summary}`);
  }

  if (input.verdict.bandARemedy) {
    const r = input.verdict.bandARemedy;
    factsParagraphs.push(
      `Band A Supply Record: Recorded average daily supply is ${r.avgLoggedHours.toFixed(1)} hours/day against the mandatory 20-hour Band A floor (daily shortfall: ${r.dailyShortfallHours.toFixed(1)} hours/day). ${r.downgradeEligible && r.recommendedTargetBand ? `Feeder qualifies for mandatory downgrade to Band ${r.recommendedTargetBand} (saving ${formatNaira(r.estimatedTariffSavingsExVat)}/kWh ex-VAT). ` : ''}${r.estimatedCreditNaira > 0 ? `Estimated 20% shortfall compensation credit: ${r.estimatedCreditKwh.toFixed(2)} kWh (${formatNaira(r.estimatedCreditNaira)}). ` : ''}${r.antiDebtOffsetNotice}`,
    );
  }

  if (input.feederSummary) {
    const live = input.feederSummary.liveCommunity;
    const corroborationLine = live.isCorroborated
      ? `Community-Corroborated (${live.shortfallReporters} independent BandWatch reporters logged < 20h supply over the 7-day window, live average ${live.avgHours !== null ? `${live.avgHours.toFixed(1)}h/day` : 'N/A'}).`
      : `Live community reports logged: ${live.distinctReporters} distinct reporter(s) in the last 7 days (not yet meeting the 3-reporter corroboration threshold); pre-loaded chart baseline is labeled Sample Baseline Data only.`;
    factsParagraphs.push(
      `Feeder Reference (${input.feederSummary.feeder.name}, ${input.feederSummary.feeder.businessUnit}): ${corroborationLine}`,
    );
  }

  if (recipient.transitionNote) {
    factsParagraphs.push(`Jurisdiction Note: ${recipient.transitionNote}`);
  }

  const remediesRequested: string[] = [];

  if (input.verdict.bandARemedy?.downgradeEligible && input.verdict.bandARemedy.recommendedTargetBand) {
    remediesRequested.push(
      `Reclassify the feeder from Band A to Band ${input.verdict.bandARemedy.recommendedTargetBand} reflecting actual delivered hours of supply.`,
    );
  }

  if (input.verdict.bandARemedy && input.verdict.bandARemedy.estimatedCreditNaira > 0) {
    remediesRequested.push(
      `Issue a prepaid token or postpaid bill credit of approximately ${input.verdict.bandARemedy.estimatedCreditKwh.toFixed(2)} kWh (${formatNaira(input.verdict.bandARemedy.estimatedCreditNaira)}) under Directive No. NERC/2026/002, without offsetting any pre-existing debt.`,
    );
  }

  if (input.verdict.prepaidAnalysis && input.verdict.prepaidAnalysis.totalDeductionsNaira > 0) {
    remediesRequested.push(
      `Provide a full itemized reconciliation of the ${formatNaira(input.verdict.prepaidAnalysis.totalDeductionsNaira)} deducted and reverse any prior-occupant or undocumented debt transfer prohibited under NERC Customer Protection Regulations 2023 Reg 29(3).`,
    );
  }

  if (!input.verdict.prepaidAnalysis && input.verdict.moneySummary.varianceNaira > 0) {
    remediesRequested.push(
      `Re-issue a corrected bill capped strictly within NERC Order No. NERC/307/2022 and apply a credit adjustment of ${formatNaira(input.verdict.moneySummary.varianceNaira)}.`,
    );
  }

  remediesRequested.push(
    'Maintain uninterrupted electricity supply and suspend any disconnection action while this formal billing dispute remains active (NERC Customer Protection Regulations 2023).',
  );

  if (input.stage === 1) {
    remediesRequested.push(
      'Provide a written complaint ticket number immediately and a formal resolution within 15 working days.',
    );
  } else {
    remediesRequested.push(
      `Direct ${discoName} to comply with applicable NERC/SERC Orders and issue the appropriate billing or token credit adjustment.`,
    );
  }

  const closingParagraph = `Regulatory Authorities Cited: ${input.verdict.regulatoryCitations.join('; ')}. Please contact me via ${input.consumerContact} with your written response and acknowledgement reference.`;

  const signOff = `Yours faithfully,\n${input.consumerName}\nContact: ${input.consumerContact}\nAccount / Meter: ${accountLabel}\nService Address: ${addressLabel}`;

  const fullPlainText = [
    `Reference: ${referenceId}`,
    `Date (WAT): ${dateWat}`,
    `To: ${recipient.authorityName}${recipient.acronym ? ` (${recipient.acronym})` : ''}`,
    recipient.email ? `Email: ${recipient.email}` : null,
    recipient.address ? `Address: ${recipient.address}` : null,
    '',
    `Subject: ${subject}`,
    '',
    salutation,
    '',
    openingParagraph,
    '',
    ...factsParagraphs,
    '',
    'Remedies Requested:',
    ...remediesRequested.map((item, idx) => `${idx + 1}. ${item}`),
    '',
    closingParagraph,
    '',
    signOff,
    '',
    ADMINISTRATIVE_DISCLAIMER,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');

  return {
    referenceId,
    dateWat,
    stage: input.stage,
    recipient,
    subject,
    salutation,
    openingParagraph,
    factsParagraphs,
    remediesRequested,
    closingParagraph,
    signOff,
    fullPlainText,
    disclaimer: ADMINISTRATIVE_DISCLAIMER,
  };
}

export function buildMailtoHref(
  input: DisputePackInput,
  now: Date = new Date(),
): string {
  const letter = buildDisputeLetterContent(input, now);
  const to = letter.recipient.email ?? '';
  const compactBody = [
    letter.salutation,
    '',
    letter.openingParagraph,
    '',
    letter.factsParagraphs[0] ?? '',
    letter.factsParagraphs[1] ?? '',
    '',
    'Remedies Requested:',
    ...letter.remediesRequested.slice(0, 3).map((item, idx) => `${idx + 1}. ${item}`),
    '',
    letter.signOff,
    '',
    `Ref: ${letter.referenceId} | ${letter.dateWat}`,
  ].join('\n');

  const trimmedBody =
    compactBody.length > 1600
      ? `${compactBody.slice(0, 1560)}...\n[Full breakdown attached in Official PDF Pack]`
      : compactBody;

  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(letter.subject)}&body=${encodeURIComponent(trimmedBody)}`;
}
