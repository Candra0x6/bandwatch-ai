import type {
  EscalationStage,
  JurisdictionTarget,
  NigerianDiscoSlug,
} from '@/contracts';
import { getDiscoMetadata } from './tariffs';

export interface StateRegulatorRecord {
  readonly state: string;
  readonly authorityName: string;
  readonly acronym: string;
  readonly email: string | null;
  readonly emailEditableReason: string | null;
  readonly portalUrl: string | null;
  readonly phone: string | null;
  readonly address: string | null;
  readonly transferEffectiveDate: string;
  readonly transitionNote: string | null;
}

export interface NercForumRecord {
  readonly state: string;
  readonly authorityName: string;
  readonly email: string;
  readonly phone: string | null;
  readonly address: string;
  readonly portalUrl: string;
}

export interface DiscoCcuRecord {
  readonly disco: NigerianDiscoSlug;
  readonly authorityName: string;
  readonly email: string | null;
  readonly emailEditableReason: string | null;
  readonly phone: string | null;
  readonly portalUrl: string | null;
  readonly address: string | null;
}

const UNVERIFIED_SERC_EMAIL_REASON =
  'Direct consumer-affairs email is not published on the NERC transfer registry; verify on the state commission portal or enter the email manually before sending.';

const FEDERAL_NERC_PORTAL = 'https://nerc.freshdesk.com/support/tickets/new';

export const STATE_REGULATORS: Readonly<Record<string, StateRegulatorRecord>> = {
  Abia: {
    state: 'Abia',
    authorityName: 'Abia State Electricity Regulatory Authority',
    acronym: 'ASERA',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-abia-state-to-asera/',
    phone: null,
    address: 'Umuahia, Abia State',
    transferEffectiveDate: '2025-12-24',
    transitionNote: null,
  },
  'Akwa Ibom': {
    state: 'Akwa Ibom',
    authorityName: 'Akwa Ibom State Electricity Regulatory Commission',
    acronym: 'AKSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-order-of-regulatory-oversight-to-akwa-ibom-state-electricity-regulatory-commission-akserc/',
    phone: null,
    address: 'Uyo, Akwa Ibom State',
    transferEffectiveDate: '2026-08-18',
    transitionNote:
      'Order No. NERC/2026/087 (Aug 18, 2026) transferred oversight to AKSERC with a 6-month transition completing on Feb 17, 2027; copy Federal NERC (complaints@nerc.gov.ng) during transition.',
  },
  Anambra: {
    state: 'Anambra',
    authorityName: 'Anambra State Electricity Regulatory Commission',
    acronym: 'ASERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-to-the-anambra-state-electricity-regulatory-commission-aserc/',
    phone: null,
    address: 'Awka, Anambra State',
    transferEffectiveDate: '2026-01-01',
    transitionNote: null,
  },
  Bayelsa: {
    state: 'Bayelsa',
    authorityName: 'Bayelsa State Electricity Regulatory Agency',
    acronym: 'BYERA',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-bayelsa-state-to-byera/',
    phone: null,
    address: 'Yenagoa, Bayelsa State',
    transferEffectiveDate: '2026-02-20',
    transitionNote: null,
  },
  Edo: {
    state: 'Edo',
    authorityName: 'Edo State Electricity Regulatory Commission',
    acronym: 'ESERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-edo-state-to-eserc/',
    phone: null,
    address: 'Benin City, Edo State',
    transferEffectiveDate: '2025-02-20',
    transitionNote: null,
  },
  Ekiti: {
    state: 'Ekiti',
    authorityName: 'Ekiti State Electricity Regulatory Bureau',
    acronym: 'EERB',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/wp-content/uploads/2024/12/Order-Ekiti-State-Electricity-Bureau-BEDC.pdf',
    phone: null,
    address: 'Ado-Ekiti, Ekiti State',
    transferEffectiveDate: '2024-10-22',
    transitionNote: null,
  },
  Enugu: {
    state: 'Enugu',
    authorityName: 'Enugu State Electricity Regulatory Commission',
    acronym: 'EERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/order-of-transfer-of-regulatory-oversight-of-the-electricity-market-in-enugu-state-from-nerc-to-eerc/',
    phone: null,
    address: 'Enugu, Enugu State',
    transferEffectiveDate: '2024-10-22',
    transitionNote: null,
  },
  Gombe: {
    state: 'Gombe',
    authorityName: 'Gombe State Electricity Regulatory Commission',
    acronym: 'GOSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-gombe-state-to-goserc/',
    phone: null,
    address: 'Gombe, Gombe State',
    transferEffectiveDate: '2026-01-07',
    transitionNote: null,
  },
  Imo: {
    state: 'Imo',
    authorityName: 'Imo State Electricity Regulatory Commission',
    acronym: 'ISERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/order-on-transfer-of-regulatory-oversight-to-imo-state-electricity-regulatory-commission/',
    phone: null,
    address: 'Owerri, Imo State',
    transferEffectiveDate: '2024-12-31',
    transitionNote: null,
  },
  Kogi: {
    state: 'Kogi',
    authorityName: 'Kogi State Electricity Regulatory Commission',
    acronym: 'KERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-kogi-state-to-kserc/',
    phone: null,
    address: 'Lokoja, Kogi State',
    transferEffectiveDate: '2025-03-12',
    transitionNote: null,
  },
  Lagos: {
    state: 'Lagos',
    authorityName: 'Lagos State Electricity Regulatory Commission',
    acronym: 'LASERC',
    email: 'consumeraffairs@laserc.com.ng',
    emailEditableReason: null,
    portalUrl: 'https://www.laserc.com.ng/',
    phone: null,
    address: 'Alausa, Ikeja, Lagos State',
    transferEffectiveDate: '2025-06-04',
    transitionNote:
      'NERC transferred Lagos State electricity oversight (IE and EKEDC) to LASERC on June 4, 2025; Federal NERC Ikeja and Eko Forum Offices are closed.',
  },
  Nasarawa: {
    state: 'Nasarawa',
    authorityName: 'Nasarawa State Electricity Regulatory Commission',
    acronym: 'NASERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-nasarawa-state-to-naserc/',
    phone: null,
    address: 'Lafia, Nasarawa State',
    transferEffectiveDate: '2026-02-03',
    transitionNote: null,
  },
  Niger: {
    state: 'Niger',
    authorityName: 'Niger State Electricity Regulatory Commission',
    acronym: 'NSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-from-nerc-to-nserc-aedc/',
    phone: null,
    address: 'Minna, Niger State',
    transferEffectiveDate: '2025-07-09',
    transitionNote: null,
  },
  Ogun: {
    state: 'Ogun',
    authorityName: 'Ogun State Electricity Regulatory Commission',
    acronym: 'OGSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://ogserc.org.ng/',
    phone: null,
    address: 'Abeokuta, Ogun State',
    transferEffectiveDate: '2025-06-23',
    transitionNote: null,
  },
  Ondo: {
    state: 'Ondo',
    authorityName: 'Ondo State Electricity Regulatory Commission',
    acronym: 'OSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/',
    phone: null,
    address: 'Akure, Ondo State',
    transferEffectiveDate: '2024-10-23',
    transitionNote: null,
  },
  Oyo: {
    state: 'Oyo',
    authorityName: 'Oyo State Electricity Regulatory Commission',
    acronym: 'OYSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-oyo-state-to-oserc/',
    phone: null,
    address: 'Ibadan, Oyo State',
    transferEffectiveDate: '2025-02-05',
    transitionNote: null,
  },
  Plateau: {
    state: 'Plateau',
    authorityName: 'Plateau State Electricity Regulatory Commission',
    acronym: 'PSERC',
    email: null,
    emailEditableReason: UNVERIFIED_SERC_EMAIL_REASON,
    portalUrl: 'https://nerc.gov.ng/media/transfer-of-regulatory-oversight-of-the-electricity-market-in-plateau-state-to-pserc/',
    phone: null,
    address: 'Jos, Plateau State',
    transferEffectiveDate: '2025-09-12',
    transitionNote: null,
  },
};

export const NERC_FORUM_OFFICES: Readonly<Record<string, NercForumRecord>> = {
  'FCT Abuja': {
    state: 'FCT Abuja',
    authorityName: 'NERC Abuja Forum Office',
    email: 'abujaforum@nerc.gov.ng',
    phone: '0814-686-2225',
    address: 'No. 14, Road 131, Gwarinpa, Abuja',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Adamawa: {
    state: 'Adamawa',
    authorityName: 'NERC Yola Forum Office',
    email: 'yolaforum@nerc.gov.ng',
    phone: '0903-780-8535',
    address: 'No. 5, Nguroje Street, Karewa Extension, Jimeta, Yola',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Bauchi: {
    state: 'Bauchi',
    authorityName: 'NERC Bauchi Forum Office',
    email: 'bauchiforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Bauchi, Bauchi State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Benue: {
    state: 'Benue',
    authorityName: 'NERC Makurdi Forum Office',
    email: 'makurdiforum@nerc.gov.ng',
    phone: '0906-227-7249',
    address: 'No. 10, IDS Close, Old GRA, Makurdi',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Borno: {
    state: 'Borno',
    authorityName: 'NERC Federal Consumer Affairs Desk (Borno)',
    email: 'complaints@nerc.gov.ng',
    phone: null,
    address: 'Nigerian Electricity Regulatory Commission, Plot 1387, Cadastral Zone A00, CBD, Abuja',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  'Cross River': {
    state: 'Cross River',
    authorityName: 'NERC Calabar Forum Office',
    email: 'calabarforum@nerc.gov.ng',
    phone: '0906-286-3159',
    address: 'Plot 109, MCC Road by Ibok Street, Calabar',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Delta: {
    state: 'Delta',
    authorityName: 'NERC Asaba Forum Office',
    email: 'asabaforum@nerc.gov.ng',
    phone: '0906-227-7247',
    address: 'No. 1, Chief Lois Ndukwe Close, G.R.A. Asaba, Delta',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Ebonyi: {
    state: 'Ebonyi',
    authorityName: 'NERC Abakaliki Forum Office',
    email: 'abakalikiforum@nerc.gov.ng',
    phone: '0903-780-8590',
    address: 'No. 3, Ezekuna Crescent, Abakaliki',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Jigawa: {
    state: 'Jigawa',
    authorityName: 'NERC Jigawa Forum Office',
    email: 'jigawaforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Dutse, Jigawa State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Kaduna: {
    state: 'Kaduna',
    authorityName: 'NERC Kaduna Forum Office',
    email: 'kadunaforum@nerc.gov.ng',
    phone: '0810-680-7299',
    address: 'No. 21A, Degel 2 Road, Unguwar Rimi, Kaduna',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Kano: {
    state: 'Kano',
    authorityName: 'NERC Kano Forum Office',
    email: 'kanoforum@nercng.org',
    phone: '0814-686-2222',
    address: 'No. 2, Miller Road, Bompai, Nassarawa G.R.A, Kano',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Katsina: {
    state: 'Katsina',
    authorityName: 'NERC Katsina Forum Office',
    email: 'katsinaforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Katsina, Katsina State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Kebbi: {
    state: 'Kebbi',
    authorityName: 'NERC Birnin Kebbi Forum Office',
    email: 'birninkebbiforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Birnin Kebbi, Kebbi State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Kwara: {
    state: 'Kwara',
    authorityName: 'NERC Ilorin Forum Office',
    email: 'ilorinforum@nerc.gov.ng',
    phone: '0906-292-4603',
    address: 'No. 30, Stadium Road, off Taiwo Road, Ilorin',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Osun: {
    state: 'Osun',
    authorityName: 'NERC Osogbo Forum Office',
    email: 'osogboforum@nerc.gov.ng',
    phone: '0906-292-4604',
    address: 'No. 51, Isiaka Adeleke Way, Osogbo',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Rivers: {
    state: 'Rivers',
    authorityName: 'NERC Port Harcourt Forum Office',
    email: 'phforum@nerc.gov.ng',
    phone: '0814-686-2223',
    address: 'No. 9C, David Nna Layout, off 2nd Artillery Junction, Rumuogba, PH',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Sokoto: {
    state: 'Sokoto',
    authorityName: 'NERC Sokoto Forum Office',
    email: 'sokotoforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Sokoto, Sokoto State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Taraba: {
    state: 'Taraba',
    authorityName: 'NERC Federal Consumer Affairs Desk (Taraba)',
    email: 'complaints@nerc.gov.ng',
    phone: null,
    address: 'Nigerian Electricity Regulatory Commission, Plot 1387, Cadastral Zone A00, CBD, Abuja',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Yobe: {
    state: 'Yobe',
    authorityName: 'NERC Damaturu Forum Office',
    email: 'damaturuforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Damaturu, Yobe State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
  Zamfara: {
    state: 'Zamfara',
    authorityName: 'NERC Gusau Forum Office',
    email: 'gusauforum@nerc.gov.ng',
    phone: null,
    address: 'NERC Forum Office, Gusau, Zamfara State',
    portalUrl: FEDERAL_NERC_PORTAL,
  },
};

export const DISCO_CCU_CONTACTS: Readonly<Record<'AEDC' | 'IE' | 'EKEDC', DiscoCcuRecord>> = {
  AEDC: {
    disco: 'AEDC',
    authorityName: 'Abuja Electricity Distribution Plc — Customer Complaints Unit (CCU)',
    email: 'customercare@abujaelectricity.com',
    emailEditableReason: null,
    phone: '08039070070 (WhatsApp: 08152141414)',
    portalUrl: 'https://www.abujaelectricity.com/contact-us/',
    address: 'No. 1 Ziguinchor Street, Off IBB Way, Wuse Zone 4, FCT Abuja',
  },
  IE: {
    disco: 'IE',
    authorityName: 'Ikeja Electric Plc — Customer Complaints Unit (CCU)',
    email: 'customercare@ikejaelectric.com',
    emailEditableReason: null,
    phone: '0201-7000-250 / 0201-227-2940',
    portalUrl: 'https://ikejaelectric.com/customer-complaint-form/',
    address: 'Obafemi Awolowo Way, Alausa, Ikeja, Lagos',
  },
  EKEDC: {
    disco: 'EKEDC',
    authorityName: 'Eko Electricity Distribution Plc — Customer Complaints Unit (CCU)',
    email: 'customercare@ekedp.com',
    emailEditableReason: null,
    phone: '0708-067-1170 / 0700-123-5666',
    portalUrl: 'https://ekedp.com/make-complaints',
    address: '24/25 Marina Rd, Lagos Island, Lagos',
  },
};

export const ALL_NIGERIAN_STATES: readonly string[] = [
  ...Object.keys(STATE_REGULATORS),
  ...Object.keys(NERC_FORUM_OFFICES),
].sort((a, b) => a.localeCompare(b));

const STATE_LOOKUP: ReadonlyMap<string, string> = (() => {
  const map = new Map<string, string>();
  for (const state of ALL_NIGERIAN_STATES) {
    const key = state.toLowerCase();
    map.set(key, state);
    map.set(`${key} state`, state);
  }
  map.set('abuja', 'FCT Abuja');
  map.set('fct', 'FCT Abuja');
  map.set('f.c.t', 'FCT Abuja');
  map.set('f.c.t.', 'FCT Abuja');
  map.set('fct, abuja', 'FCT Abuja');
  map.set('federal capital territory', 'FCT Abuja');
  map.set('akwa-ibom', 'Akwa Ibom');
  map.set('cross-river', 'Cross River');
  map.set('nassarawa', 'Nasarawa');
  return map;
})();

export function normalizeNigerianState(rawState: string): string {
  const cleaned = rawState.trim().replace(/\s+/g, ' ');
  const direct = STATE_LOOKUP.get(cleaned.toLowerCase());
  if (direct) {
    return direct;
  }
  const withoutStateSuffix = cleaned.toLowerCase().replace(/\s+state$/, '');
  const matched = STATE_LOOKUP.get(withoutStateSuffix);
  return matched ?? cleaned;
}

export function resolveJurisdiction(
  stage: EscalationStage,
  disco: NigerianDiscoSlug,
  state: string,
  recipientEmailOverride?: string | null,
): JurisdictionTarget {
  const normalizedState = normalizeNigerianState(state);
  const overrideEmail = recipientEmailOverride?.trim() || null;

  if (stage === 1) {
    if (disco === 'AEDC' || disco === 'IE' || disco === 'EKEDC') {
      const ccu = DISCO_CCU_CONTACTS[disco];
      return {
        stage: 1,
        level: 'disco_ccu',
        authorityName: ccu.authorityName,
        acronym: disco,
        state: normalizedState,
        email: overrideEmail ?? ccu.email,
        emailEditableReason: overrideEmail ? null : ccu.emailEditableReason,
        portalUrl: ccu.portalUrl,
        phone: ccu.phone,
        address: ccu.address,
        transitionNote: null,
      };
    }

    const meta = getDiscoMetadata(disco);
    return {
      stage: 1,
      level: 'disco_ccu',
      authorityName: `${meta.legalName} — Customer Complaints Unit (CCU)`,
      acronym: disco === 'OTHER' ? null : disco,
      state: normalizedState,
      email: overrideEmail,
      emailEditableReason: overrideEmail
        ? null
        : 'Enter the Customer Complaints Unit (CCU) email printed on your DisCo bill or website before sending.',
      portalUrl: null,
      phone: null,
      address: null,
      transitionNote: null,
    };
  }

  const stateRegulator = STATE_REGULATORS[normalizedState];
  if (stateRegulator) {
    return {
      stage: 2,
      level: 'state_regulator',
      authorityName: stateRegulator.authorityName,
      acronym: stateRegulator.acronym,
      state: stateRegulator.state,
      email: overrideEmail ?? stateRegulator.email,
      emailEditableReason: overrideEmail ? null : stateRegulator.emailEditableReason,
      portalUrl: stateRegulator.portalUrl,
      phone: stateRegulator.phone,
      address: stateRegulator.address,
      transitionNote: stateRegulator.transitionNote,
    };
  }

  const forumOffice = NERC_FORUM_OFFICES[normalizedState];
  if (forumOffice) {
    return {
      stage: 2,
      level: 'federal_nerc',
      authorityName: forumOffice.authorityName,
      acronym: 'NERC Forum',
      state: forumOffice.state,
      email: overrideEmail ?? forumOffice.email,
      emailEditableReason: null,
      portalUrl: forumOffice.portalUrl,
      phone: forumOffice.phone,
      address: forumOffice.address,
      transitionNote: null,
    };
  }

  return {
    stage: 2,
    level: 'federal_nerc',
    authorityName: 'Nigerian Electricity Regulatory Commission (NERC) Consumer Affairs',
    acronym: 'NERC',
    state: normalizedState,
    email: overrideEmail ?? 'complaints@nerc.gov.ng',
    emailEditableReason: null,
    portalUrl: FEDERAL_NERC_PORTAL,
    phone: null,
    address: 'Plot 1387, Cadastral Zone A00, Central Business District, Abuja',
    transitionNote: null,
  };
}
