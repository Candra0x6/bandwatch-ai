import type {
  AuditCalculateInput,
  AuditVerdictResult,
  SampleCaseId,
  VoiceLanguage,
} from '@/contracts';
import { AuditCalculateInputSchema } from '@/contracts';
import { calculateAuditVerdict } from './audit';

export interface SampleCaseDefinition {
  readonly id: SampleCaseId;
  readonly personaName: string;
  readonly personaRole: string;
  readonly shortTitle: string;
  readonly tagline: string;
  readonly locationLabel: string;
  readonly discoLabel: string;
  readonly feederId: string;
  readonly feederName: string;
  readonly accountOrMeterNumber: string;
  readonly serviceAddress: string;
  readonly billingMonth: string;
  readonly stsToken20Digit: string | null;
  readonly sampleImagePath: string;
  readonly input: AuditCalculateInput;
  readonly verdict: AuditVerdictResult;
  readonly transcripts: Readonly<Record<VoiceLanguage, string>>;
}

const tundeInput: AuditCalculateInput = AuditCalculateInputSchema.parse({
  disco: 'IE',
  documentType: 'PREPAID_RECEIPT',
  serviceBand: 'A',
  customerClass: 'NON_MD',
  state: 'Lagos',
  feederId: 'ie-ikeja-allen',
  feederName: '11-NEW ALAUSAINJ-T4-ALLEN',
  billingMonth: 'November 2026',
  billedAmountNaira: 67563.75,
  netArrearsNaira: 0,
  unitsKwh: 300,
  vatAmountNaira: 4713.75,
  deductionsTotalNaira: 0,
  isNewTenantDisputingPriorDebt: false,
  appliances: [],
  loggedBandAAvgHours: 12.5,
  bandAShortfallConsecutiveDays: 8,
});

const aminaInput: AuditCalculateInput = AuditCalculateInputSchema.parse({
  disco: 'AEDC',
  documentType: 'ESTIMATED_BILL',
  serviceBand: 'C',
  customerClass: 'NON_MD',
  state: 'FCT Abuja',
  feederId: 'aedc-lugbe-pl-pl',
  feederName: 'AT3_H21_PL_PL',
  billingMonth: 'November 2026',
  billedAmountNaira: 68000,
  netArrearsNaira: 0,
  unitsKwh: null,
  vatAmountNaira: null,
  deductionsTotalNaira: 0,
  isNewTenantDisputingPriorDebt: false,
  appliances: [
    { applianceId: 'clipper_salon', quantity: 2 },
    { applianceId: 'fan', quantity: 2 },
    { applianceId: 'led_bulb', quantity: 4 },
    { applianceId: 'television', quantity: 1 },
  ],
  loggedBandAAvgHours: null,
  bandAShortfallConsecutiveDays: 0,
});

const chineduInput: AuditCalculateInput = AuditCalculateInputSchema.parse({
  disco: 'AEDC',
  documentType: 'PREPAID_RECEIPT',
  serviceBand: 'A',
  customerClass: 'NON_MD',
  state: 'FCT Abuja',
  feederId: 'aedc-gwarinpa-m42-k12',
  feederName: 'AT2_GWARINPA FDR_M42_K12',
  billingMonth: 'November 2026',
  billedAmountNaira: 20000,
  netArrearsNaira: 0,
  unitsKwh: 59.94,
  vatAmountNaira: 941.86,
  deductionsTotalNaira: 6500,
  isNewTenantDisputingPriorDebt: true,
  appliances: [],
  loggedBandAAvgHours: null,
  bandAShortfallConsecutiveDays: 0,
});

export const SAMPLE_CASES: Readonly<Record<SampleCaseId, SampleCaseDefinition>> = {
  tunde: {
    id: 'tunde',
    personaName: 'Tunde Adeyemi',
    personaRole: 'Small Design Office · Ikeja, Lagos',
    shortTitle: 'Band A Outage Shortfall',
    tagline: 'Paid Band A rate for 12.5 hrs/day average supply',
    locationLabel: 'Ikeja, Lagos (LASERC)',
    discoLabel: 'Ikeja Electric (IE)',
    feederId: 'ie-ikeja-allen',
    feederName: '11-NEW ALAUSAINJ-T4-ALLEN',
    accountOrMeterNumber: '01011842910',
    serviceAddress: '18 Allen Avenue, Ikeja, Lagos',
    billingMonth: 'November 2026',
    stsToken20Digit: '7194-2208-6431-9055-3812',
    sampleImagePath: '/samples/images/tunde-receipt.png',
    input: tundeInput,
    verdict: calculateAuditVerdict(tundeInput),
    transcripts: {
      en: 'Tunde, your Ikeja Electric Band A check shows a red alert. You paid ₦67,563.75 for 300 units at ₦209.50 per kilowatt-hour before VAT, expecting at least 20 hours of light every day. Instead, your Allen feeder averaged only 12.5 hours for eight straight days. Because of this shortfall, you qualify to move down to Band C at ₦45.80 per unit and claim an estimated ₦13,512.75 energy token credit that cannot be used to clear old debt. Send your Stage 1 complaint to Ikeja Electric first; if unresolved after 15 working days, escalate to LASERC in Lagos.',
      pcm: 'Tunde, dis check on your Ikeja Electric Band A light show red alert. You pay ₦67,563.75 for 300 units at ₦209.50 per unit before VAT, because dem promise at least 20 hours light every day. Instead, your Allen feeder give only 12.5 hours average for eight days straight. So you fit ask dem to drop your feeder to Band C at ₦45.80 per unit, plus collect around ₦13,512.75 token credit wey dem no fit use cut old debt. First send Stage 1 complaint to Ikeja Electric; if dem no settle am inside 15 working days, carry am go LASERC for Lagos.',
      yo: 'Túndé, àyẹ̀wò iná Band A rẹ pẹ̀lú Ikeja Electric fi àmì pupa hàn. O san ₦67,563.75 fún 300 yúnítì ní ₦209.50 fún yúnítì kọ̀ọ̀kan ṣáájú VAT, láti gba wákàtí ogún lójúmọ́. Ṣùgbọ́n fídà Allen rẹ fún ọ ní wákàtí 12.5 lójúmọ́ fún ọjọ́ mẹ́jọ tẹ̀lé ara wọn. O ní ẹ̀tọ́ láti béèrè ìsọ̀kalẹ̀ sí Band C ní ₦45.80 àti ìsanpadà tó tó ₦13,512.75 gẹ́gẹ́ bí yúnítì iná tí wọn kò gbọdọ̀ fi san gbèsè àtijọ́. Kọ̀wé ẹ̀sùn Stage 1 sí Ikeja Electric; tí wọn kò bá yanjú rẹ̀ láàárín ọjọ́ iṣẹ́ mẹ́ẹ̀ẹ́dógún, gbé e lọ sí LASERC ní Èkó.',
      ha: 'Tunde, binciken wutar Ikeja Electric Band A ɗinka ya nuna jan gargaɗi. Ka biya ₦67,563.75 domin yunit 300 a kan ₦209.50 kowanne yunit kafin VAT, da alƙawarin aƙalla awanni 20 kullum. Amma fida ɗin Allen ya ba da matsakaicin awanni 12.5 ne kawai na kwana takwas a jere. Saboda haka, kana da haƙƙin neman saukar da layin zuwa Band C a kan ₦45.80 da kuma ƙiyasin ₦13,512.75 a matsayin yunit na diyya wanda ba a cire tsohon bashi daga ciki ba. Fara tura ƙorafi zuwa Ikeja Electric; idan ba a warware cikin kwanakin aiki 15 ba, ka kai wa LASERC a Legas.',
      ig: 'Tunde, nyocha ọkụ Ikeja Electric Band A gị gosiri ihe ịdọ aka ná ntị ọbara ọbara. Ị kwụrụ ₦67,563.75 maka yunit 300 na ₦209.50 n’otu yunit tupu VAT, ebe a kwere nkwa awa 20 kwa ụbọchị. Kama, fịda Allen gị nyere naanị nkezi awa 12.5 ruo ụbọchị asatọ n’usoro. N’ihi ya, ị nwere ikike ịrịọ ka e budata ya na Band C na ₦45.80 ma nata ihe dị ka ₦13,512.75 dị ka kredit ọkụ a na-agaghị eji kwụọ ụgwọ ochie. Ziga mkpesa Stage 1 na Ikeja Electric; ma ọ bụrụ na ha edozighị ya n’ime ụbọchị ọrụ 15, buga ya LASERC na Lagos.',
    },
  },
  amina: {
    id: 'amina',
    personaName: 'Amina Bello',
    personaRole: 'Unmetered Hair Salon · Lugbe, Abuja',
    shortTitle: 'Unmetered Overbilling',
    tagline: 'Billed ₦68,000 against a ₦12,025.64 NERC Lugbe cap',
    locationLabel: 'Lugbe, FCT Abuja (NERC Forum)',
    discoLabel: 'Abuja Electric (AEDC)',
    feederId: 'aedc-lugbe-pl-pl',
    feederName: 'AT3_H21_PL_PL',
    accountOrMeterNumber: '0159004821901',
    serviceAddress: 'Shop 12, FHA Market Road, Lugbe, FCT Abuja',
    billingMonth: 'November 2026',
    stsToken20Digit: null,
    sampleImagePath: '/samples/images/amina-bill.png',
    input: aminaInput,
    verdict: calculateAuditVerdict(aminaInput),
    transcripts: {
      en: 'Amina, your Abuja Electric estimated bill shows a clear red overcharge. AEDC billed your salon ₦68,000.00 for one month, yet the official NERC energy cap for your Lugbe Band C feeder is only 216 kilowatt-hours. Including the 7.5 percent VAT, your highest allowed monthly bill is ₦12,025.64, which means you were overcharged by about ₦55,974.36. Even your salon clippers, two fans, four bulbs, and TV use around 65 units a month. File your Stage 1 complaint with AEDC Customer Care for a bill correction; if unresolved after 15 working days, escalate to NERC Abuja Forum.',
      pcm: 'Amina, dis Abuja Electric estimated bill show clear red overcharge. AEDC bring bill of ₦68,000.00 for your salon for one month, but NERC official limit for your Lugbe Band C feeder na only 216 units. When you add 7.5 percent VAT, di highest money dem suppose charge you na ₦12,025.64, so dem overcharge you by ₦55,974.36. Even your two clippers, two fans, four bulbs and small TV dey chop around 65 units per month. First report to AEDC Customer Care make dem correct am; if dem no answer after 15 working days, carry di matter go NERC Abuja Forum.',
      yo: 'Àmínà, ìwé owó iná AEDC rẹ fi àṣejù owó gidi hàn. AEDC kọ ₦68,000.00 fún ṣọ́ọ̀bù rẹ fún oṣù kan, ṣùgbọ́n òpin yúnítì NERC fún fídà Lugbe Band C jẹ́ 216 yúnítì péré. Pẹ̀lú owó orí VAT 7.5%, owó tó pọ̀ jù lọ tí wọ́n lè gbà ni ₦12,025.64, èyí túmọ̀ sí pé wọ́n fi ₦55,974.36 lé e. Àwọn ẹ̀rọ ṣọ́ọ̀bù rẹ kò sì lo ju nǹkan bí 65 yúnítì lóṣù lọ. Fi ẹ̀sùn Stage 1 ránṣẹ́ sí AEDC Customer Care; tí wọn kò bá tún un ṣe láàárín ọjọ́ iṣẹ́ mẹ́ẹ̀ẹ́dógún, gbé e lọ sí NERC Abuja Forum.',
      ha: 'Amina, lissafin kuɗin wutar AEDC ɗinki ya nuna an yi miki ƙarin kuɗi mai yawa. AEDC ta rubuta miki ₦68,000.00 na wata ɗaya, alhali iyaka ta hukumar NERC ga layin Lugbe Band C ita ce yunit 216 kawai. Tare da harajin VAT na kashi 7.5, mafi girman kuɗin da za a iya karɓa shi ne ₦12,025.64, wato an ƙara miki ₦55,974.36. Kayan shagonki kamar kilifa, fanka biyu, fitilu huɗu da talabijin ba su wuce yunit 65 a wata ba. Tura ƙorafi zuwa AEDC Customer Care; idan ba a gyara cikin kwanakin aiki 15 ba, sai ki kai NERC Abuja Forum.',
      ig: 'Amina, akwụkwọ ụgwọ ọkụ AEDC gị gosiri oke ụgwọ gabigara ókè. AEDC dere ₦68,000.00 maka ụlọ isi gị n’otu ọnwa, mana oke yunit NERC nyere maka fịda Lugbe Band C gị bụ naanị yunit 216. Tinyere ụtụ VAT nke 7.5%, ụgwọ kachasị ha ga-ana gị bụ ₦12,025.64, nke pụtara na ha nariịrị gị ₦55,974.36 karịa. Ngwa ụlọ ahịa gị niile na-eri naanị ihe dị ka yunit 65 kwa ọnwa. Biko ziga mkpesa Stage 1 na AEDC Customer Care; ma ha edozighị ya n’ime ụbọchị ọrụ 15, buga ya NERC Abuja Forum.',
    },
  },
  chinedu: {
    id: 'chinedu',
    personaName: 'Chinedu Okafor',
    personaRole: 'Provision Shop · Gwarinpa, Abuja',
    shortTitle: 'Prepaid Hidden Deduction',
    tagline: 'Paid ₦20,000 — ₦6,500 (32.5%) deducted for prior debt',
    locationLabel: 'Gwarinpa, FCT Abuja (NERC Forum)',
    discoLabel: 'Abuja Electric (AEDC)',
    feederId: 'aedc-gwarinpa-m42-k12',
    feederName: 'AT2_GWARINPA FDR_M42_K12',
    accountOrMeterNumber: '45021894321',
    serviceAddress: 'Plot 24, 3rd Avenue, Gwarinpa, FCT Abuja',
    billingMonth: 'November 2026',
    stsToken20Digit: '4821-9034-7712-5509-1184',
    sampleImagePath: '/samples/images/chinedu-receipt.png',
    input: chineduInput,
    verdict: calculateAuditVerdict(chineduInput),
    transcripts: {
      en: 'Chinedu, your Abuja Electric prepaid token check raised an amber warning. You paid ₦20,000.00 for your shop meter in Gwarinpa, but only ₦13,500.00 went into electricity units, giving you 59.94 kilowatt-hours. Exactly ₦6,500.00, which is 32.5 percent of your money or about 28.86 units, was taken for arrears. Under NERC Customer Protection Regulations 2023 Regulation 29(3), a DisCo cannot push a previous tenant’s old debt onto a new customer or deduct arrears without a written agreement. Write to AEDC Customer Care for a full breakdown; if unresolved in 15 working days, escalate to NERC Abuja Forum.',
      pcm: 'Chinedu, dis check on your Abuja Electric prepaid receipt show amber warning. You pay ₦20,000.00 for your Gwarinpa shop meter, but na only ₦13,500.00 buy light give you 59.94 units. Dem comot ₦6,500.00 sharp sharp, wey be 32.5 percent of your money or 28.86 units lost for old debt. Under NERC rule Reg 29(3), DisCo no get right to carry former tenant debt put on new customer head, or deduct debt without written agreement. First message AEDC Customer Care make dem explain and refund; if nothing happen after 15 working days, take am go NERC Abuja Forum.',
      yo: 'Chinedu, àyẹ̀wò ìwé kádì iná AEDC rẹ fi ìkìlọ̀ àwọ̀ òrom̀bó hàn. O san ₦20,000.00 fún mítà ṣọ́ọ̀bù rẹ ní Gwarinpa, ṣùgbọ́n ₦13,500.00 péré ló ra 59.94 yúnítì iná. Wọ́n yọ ₦6,500.00 kúrò fún gbèsè, èyí tó jẹ́ ìdá 32.5% tàbí nǹkan bí 28.86 yúnítì tó ṣòfò. Lábẹ́ òfin NERC Reg 29(3), ilé-iṣẹ́ iná kò lẹ́tọ̀ọ́ láti gbé gbèsè olùgbé tẹ́lẹ̀ lé oníbàárà tuntun lórí láìsí àdéhùn ní kíkọ. Kọ̀wé sí AEDC Customer Care fún àlàyé àti ìdápadà; tí wọn kò bá yanjú rẹ̀ láàárín ọjọ́ iṣẹ́ mẹ́ẹ̀ẹ́dógún, lọ sí NERC Abuja Forum.',
      ha: 'Chinedu, binciken risit ɗin wutar AEDC ɗinka ya nuna gargaɗin bincike. Ka biya ₦20,000.00 a shagonka na Gwarinpa, amma ₦13,500.00 ne kawai ya sayi yunit 59.94 na wuta. An cire ₦6,500.00, wato kashi 32.5 na kuɗinka ko yunit 28.86, a matsayin tsohon bashi. A ƙarƙashin dokar NERC Reg 29(3), kamfanin wuta ba shi da haƙƙin ɗora bashin tsohon ɗan haya a kan sabon abokin ciniki ba tare da rubutacciyar yarjejeniya ba. Rubuta wa AEDC Customer Care don neman bayani; idan ba a gyara cikin kwanakin aiki 15 ba, kai wa NERC Abuja Forum.',
      ig: 'Chinedu, nyocha akwụkwọ ọkụ prepaid AEDC gị gosiri ịdọ aka ná ntị dị mkpa. Ị kwụrụ ₦20,000.00 maka mịta ụlọ ahịa gị na Gwarinpa, mana naanị ₦13,500.00 zụtara yunit 59.94 nke ọkụ. E wepụrụ ₦6,500.00, nke bụ 32.5% nke ego gị ma ọ bụ ihe dị ka yunit 28.86 furu efu, maka ụgwọ ochie. N’okpuru iwu NERC Reg 29(3), DisCo enweghị ikike ibufere onye nwe ụlọ ọhụrụ ụgwọ onye bi ebe ahụ mbụ n’enweghị nkwekọrịta edere ede. Ziga mkpesa na AEDC Customer Care; ma ha edozighị ya n’ime ụbọchị ọrụ 15, buga ya NERC Abuja Forum.',
    },
  },
};

export const SAMPLE_CASE_LIST: readonly SampleCaseDefinition[] = [
  SAMPLE_CASES.tunde,
  SAMPLE_CASES.amina,
  SAMPLE_CASES.chinedu,
];

export function getSampleCase(id: SampleCaseId): SampleCaseDefinition {
  return SAMPLE_CASES[id];
}
