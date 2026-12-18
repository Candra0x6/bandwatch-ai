import { describe, expect, it } from 'vitest';
import {
  ADMINISTRATIVE_DISCLAIMER,
  ALL_NIGERIAN_STATES,
  DISCO_CCU_CONTACTS,
  NERC_FORUM_OFFICES,
  SAMPLE_CASES,
  STATE_REGULATORS,
  buildDisputeLetterContent,
  buildMailtoHref,
  normalizeNigerianState,
  resolveJurisdiction,
} from '@/lib/domain';

describe('dual-jurisdiction routing and formal dispute letters', () => {
  it('routes all 17 transitioned states to state regulators and all 19 federal states + FCT Abuja to NERC', () => {
    const transitionedStates = Object.keys(STATE_REGULATORS);
    const federalStates = Object.keys(NERC_FORUM_OFFICES);

    expect(transitionedStates).toHaveLength(17);
    expect(federalStates).toHaveLength(20);
    expect(ALL_NIGERIAN_STATES).toHaveLength(37);

    for (const state of transitionedStates) {
      const target = resolveJurisdiction(2, 'OTHER', state);
      expect(target.level).toBe('state_regulator');
      expect(target.acronym).not.toBeNull();
    }

    for (const state of federalStates) {
      const target = resolveJurisdiction(2, 'OTHER', state);
      expect(target.level).toBe('federal_nerc');
      expect(target.email).toMatch(/@nerc/);
    }

    const lagos = resolveJurisdiction(2, 'IE', 'Lagos State');
    expect(lagos.level).toBe('state_regulator');
    expect(lagos.acronym).toBe('LASERC');
    expect(lagos.email).toBe('consumeraffairs@laserc.com.ng');

    const akwaIbom = resolveJurisdiction(2, 'PHED', 'Akwa-Ibom');
    expect(akwaIbom.level).toBe('state_regulator');
    expect(akwaIbom.acronym).toBe('AKSERC');
    expect(akwaIbom.transitionNote).toContain('Feb 17, 2027');

    const abuja = resolveJurisdiction(2, 'AEDC', 'Abuja');
    expect(abuja.level).toBe('federal_nerc');
    expect(abuja.email).toBe('abujaforum@nerc.gov.ng');

    const kano = resolveJurisdiction(2, 'KEDCO', 'Kano');
    expect(kano.email).toBe('kanoforum@nercng.org');

    const kogi = resolveJurisdiction(2, 'AEDC', 'Kogi');
    expect(kogi.level).toBe('state_regulator');
    expect(kogi.acronym).toBe('KERC');

    expect(normalizeNigerianState('FCT')).toBe('FCT Abuja');
  });

  it('resolves verified Stage 1 DisCo CCU contacts and recipient email overrides', () => {
    expect(DISCO_CCU_CONTACTS.AEDC.email).toBe('customercare@abujaelectricity.com');
    expect(DISCO_CCU_CONTACTS.IE.email).toBe('customercare@ikejaelectric.com');
    expect(DISCO_CCU_CONTACTS.EKEDC.email).toBe('customercare@ekedp.com');

    const stage1 = resolveJurisdiction(1, 'AEDC', 'FCT Abuja');
    expect(stage1.level).toBe('disco_ccu');
    expect(stage1.email).toBe('customercare@abujaelectricity.com');

    const overridden = resolveJurisdiction(
      2,
      'EEDC',
      'Enugu',
      'complaints@eerc.en.gov.ng',
    );
    expect(overridden.email).toBe('complaints@eerc.en.gov.ng');
    expect(overridden.emailEditableReason).toBeNull();
  });

  it('builds Stage 1 and Stage 2 formal letters and encoded mailto links', () => {
    const fixedDate = new Date('2026-12-18T12:00:00.000Z');

    const stage1Letter = buildDisputeLetterContent(
      {
        stage: 1,
        state: 'FCT Abuja',
        disco: 'AEDC',
        consumerName: 'Amina Bello',
        consumerContact: '08090001234',
        accountOrMeterNumber: '0159004821901',
        serviceAddress: 'Shop 12, FHA Market Road, Lugbe, Abuja',
        uploadedDocumentType: 'image',
        verdict: SAMPLE_CASES.amina.verdict,
      },
      fixedDate,
    );

    expect(stage1Letter.dateWat).toBe('2026-12-18');
    expect(stage1Letter.recipient.email).toBe('customercare@abujaelectricity.com');
    expect(stage1Letter.fullPlainText).toContain('15 working days');
    expect(stage1Letter.fullPlainText).toContain('\u20A655,974.36');
    expect(stage1Letter.fullPlainText).toContain(ADMINISTRATIVE_DISCLAIMER);

    const stage2Input = {
      stage: 2 as const,
      state: 'Lagos',
      disco: 'IE' as const,
      consumerName: 'Tunde Adeyemi',
      consumerContact: 'tunde@example.com',
      accountOrMeterNumber: '01011842910',
      stage1TicketNumber: 'IE-2026-99412',
      stage1SubmittedDate: '2026-11-20',
      uploadedDocumentType: 'none' as const,
      verdict: SAMPLE_CASES.tunde.verdict,
    };

    const stage2Letter = buildDisputeLetterContent(stage2Input, fixedDate);
    expect(stage2Letter.recipient.acronym).toBe('LASERC');
    expect(stage2Letter.fullPlainText).toContain('IE-2026-99412');
    expect(stage2Letter.fullPlainText).toContain('LASERC');

    const mailto = buildMailtoHref(stage2Input, fixedDate);
    expect(mailto.startsWith('mailto:consumeraffairs%40laserc.com.ng?subject=')).toBe(true);
    expect(mailto).toContain('&body=');
  });
});
