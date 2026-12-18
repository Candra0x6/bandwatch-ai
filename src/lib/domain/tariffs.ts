import type { CustomerClass, NigerianDiscoSlug, ServiceBand } from '@/contracts';

export const VAT_RATE = 0.075;

export interface DiscoMetadata {
  readonly slug: NigerianDiscoSlug;
  readonly shortName: string;
  readonly legalName: string;
  readonly coverageStates: readonly string[];
  readonly hasVerifiedTariffTable: boolean;
}

export const ALL_NIGERIAN_DISCOS: readonly DiscoMetadata[] = [
  {
    slug: 'AEDC',
    shortName: 'AEDC',
    legalName: 'Abuja Electricity Distribution Plc',
    coverageStates: ['FCT Abuja', 'Kogi', 'Nasarawa', 'Niger'],
    hasVerifiedTariffTable: true,
  },
  {
    slug: 'IE',
    shortName: 'Ikeja Electric',
    legalName: 'Ikeja Electric Plc',
    coverageStates: ['Lagos', 'Ogun'],
    hasVerifiedTariffTable: true,
  },
  {
    slug: 'EKEDC',
    shortName: 'Eko Electric',
    legalName: 'Eko Electricity Distribution Plc',
    coverageStates: ['Lagos', 'Ogun'],
    hasVerifiedTariffTable: true,
  },
  {
    slug: 'IBEDC',
    shortName: 'IBEDC',
    legalName: 'Ibadan Electricity Distribution Company Plc',
    coverageStates: ['Oyo', 'Ogun', 'Osun', 'Kwara', 'Ekiti', 'Niger'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'EEDC',
    shortName: 'EEDC',
    legalName: 'Enugu Electricity Distribution Company Plc',
    coverageStates: ['Enugu', 'Abia', 'Anambra', 'Ebonyi', 'Imo'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'BEDC',
    shortName: 'BEDC',
    legalName: 'Benin Electricity Distribution Plc',
    coverageStates: ['Edo', 'Delta', 'Ondo', 'Ekiti'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'PHED',
    shortName: 'PHED',
    legalName: 'Port Harcourt Electricity Distribution Plc',
    coverageStates: ['Rivers', 'Bayelsa', 'Cross River', 'Akwa Ibom'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'KEDCO',
    shortName: 'KEDCO',
    legalName: 'Kano Electricity Distribution Company Plc',
    coverageStates: ['Kano', 'Katsina', 'Jigawa'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'KAEDCO',
    shortName: 'KAEDCO',
    legalName: 'Kaduna Electric Distribution Plc',
    coverageStates: ['Kaduna', 'Kebbi', 'Sokoto', 'Zamfara'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'JED',
    shortName: 'JED',
    legalName: 'Jos Electricity Distribution Plc',
    coverageStates: ['Plateau', 'Bauchi', 'Benue', 'Gombe'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'YEDC',
    shortName: 'YEDC',
    legalName: 'Yola Electricity Distribution Company Plc',
    coverageStates: ['Adamawa', 'Borno', 'Taraba', 'Yobe'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'ABA_POWER',
    shortName: 'Aba Power',
    legalName: 'Aba Power Limited Electric',
    coverageStates: ['Abia'],
    hasVerifiedTariffTable: false,
  },
  {
    slug: 'OTHER',
    shortName: 'Other DisCo / State SubCo',
    legalName: 'Other Nigerian Electricity Distribution Licensee',
    coverageStates: [],
    hasVerifiedTariffTable: false,
  },
] as const;

type VerifiedTariffDisco = 'AEDC' | 'IE' | 'EKEDC';

type BandTariffTable = Record<ServiceBand, Record<CustomerClass, number>>;

export const MYTO_TARIFFS: Record<VerifiedTariffDisco, BandTariffTable> = {
  AEDC: {
    R1: { NON_MD: 4.0, MD1: 4.0, MD2: 4.0, R1_LIFELINE: 4.0 },
    A: { NON_MD: 209.5, MD1: 209.5, MD2: 209.5, R1_LIFELINE: 4.0 },
    B: { NON_MD: 63.35, MD1: 76.15, MD2: 76.15, R1_LIFELINE: 4.0 },
    C: { NON_MD: 51.79, MD1: 63.44, MD2: 63.44, R1_LIFELINE: 4.0 },
    D: { NON_MD: 33.95, MD1: 55.82, MD2: 55.82, R1_LIFELINE: 4.0 },
    E: { NON_MD: 33.95, MD1: 55.82, MD2: 55.82, R1_LIFELINE: 4.0 },
  },
  IE: {
    R1: { NON_MD: 4.0, MD1: 4.0, MD2: 4.0, R1_LIFELINE: 4.0 },
    A: { NON_MD: 209.5, MD1: 209.5, MD2: 209.5, R1_LIFELINE: 4.0 },
    B: { NON_MD: 62.48, MD1: 63.17, MD2: 69.75, R1_LIFELINE: 4.0 },
    C: { NON_MD: 45.8, MD1: 50.03, MD2: 53.41, R1_LIFELINE: 4.0 },
    D: { NON_MD: 31.24, MD1: 45.29, MD2: 45.29, R1_LIFELINE: 4.0 },
    E: { NON_MD: 31.24, MD1: 45.29, MD2: 45.29, R1_LIFELINE: 4.0 },
  },
  EKEDC: {
    R1: { NON_MD: 4.0, MD1: 4.0, MD2: 4.0, R1_LIFELINE: 4.0 },
    A: { NON_MD: 209.5, MD1: 209.5, MD2: 209.5, R1_LIFELINE: 4.0 },
    B: { NON_MD: 61.0, MD1: 64.07, MD2: 64.07, R1_LIFELINE: 4.0 },
    C: { NON_MD: 48.53, MD1: 52.05, MD2: 52.05, R1_LIFELINE: 4.0 },
    D: { NON_MD: 32.48, MD1: 43.27, MD2: 43.27, R1_LIFELINE: 4.0 },
    E: { NON_MD: 32.44, MD1: 43.27, MD2: 43.27, R1_LIFELINE: 4.0 },
  },
};

export function roundNaira(amount: number): number {
  const rounded = Math.round((amount + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function roundKwh(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function roundTariff(value: number): number {
  const rounded = Math.round((value + Number.EPSILON) * 10000) / 10000;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatNaira(amount: number): string {
  const safe = roundNaira(amount);
  const negative = safe < 0;
  const fixed = Math.abs(safe).toFixed(2);
  const parts = fixed.split('.');
  const integerPart = parts[0] ?? '0';
  const decimalPart = parts[1] ?? '00';
  const withCommas = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${negative ? '-' : ''}\u20A6${withCommas}.${decimalPart}`;
}

export function getDefaultTariffExVat(
  disco: NigerianDiscoSlug,
  band: ServiceBand,
  customerClass: CustomerClass = 'NON_MD',
): number {
  if (band === 'R1' || customerClass === 'R1_LIFELINE') {
    return 4.0;
  }
  if (disco === 'AEDC' || disco === 'IE' || disco === 'EKEDC') {
    return MYTO_TARIFFS[disco][band][customerClass];
  }
  return MYTO_TARIFFS.AEDC[band][customerClass];
}

export function getDiscoMetadata(slug: NigerianDiscoSlug): DiscoMetadata {
  const found = ALL_NIGERIAN_DISCOS.find((item) => item.slug === slug);
  if (found) {
    return found;
  }
  return ALL_NIGERIAN_DISCOS[ALL_NIGERIAN_DISCOS.length - 1];
}

export function getPromisedHoursForBand(band: ServiceBand): number {
  switch (band) {
    case 'A':
      return 20;
    case 'B':
      return 16;
    case 'C':
      return 12;
    case 'D':
      return 8;
    case 'E':
      return 4;
    case 'R1':
      return 12;
  }
}

export function resolveTargetBandForHours(avgHours: number): ServiceBand {
  if (avgHours >= 20) {
    return 'A';
  }
  if (avgHours >= 16) {
    return 'B';
  }
  if (avgHours >= 12) {
    return 'C';
  }
  if (avgHours >= 8) {
    return 'D';
  }
  return 'E';
}
