import type { BaselineDayPoint, DiscoCode, FeederListItem, NigerianDiscoSlug } from '@/contracts';
import { getPromisedHoursForBand, roundKwh } from './tariffs';

export const CAP_SCHEDULE_LABEL =
  'NERC Published Cap Baseline (Order NERC/307/2022 — Editable)';

export interface VerifiedFeederSeed extends FeederListItem {
  readonly baselineDays: readonly BaselineDayPoint[];
}

function buildBaselineDays(hoursList: readonly [number, number, number, number, number, number, number]): readonly BaselineDayPoint[] {
  const labels = ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'] as const;
  return hoursList.map((hours, index) => ({
    dayOffset: index - 6,
    label: labels[index] ?? 'Today',
    hours,
  }));
}

export const VERIFIED_FEEDER_SEED_ROWS: readonly VerifiedFeederSeed[] = [
  {
    id: 'aedc-wuse2-b52-1b',
    disco: 'AEDC',
    businessUnit: 'Jahi (Wuse 2)',
    name: 'AT2_WUSE 2 FDR_B52_1B',
    state: 'FCT Abuja',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 189,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([20.5, 21.0, 19.5, 20.5, 21.0, 20.0, 20.5]),
  },
  {
    id: 'aedc-gwarinpa-m42-k12',
    disco: 'AEDC',
    businessUnit: 'Gwarinpa',
    name: 'AT2_GWARINPA FDR_M42_K12',
    state: 'FCT Abuja',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 343,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([20.0, 19.5, 20.5, 21.0, 20.0, 20.5, 20.5]),
  },
  {
    id: 'aedc-gwarinpa-m42-k5',
    disco: 'AEDC',
    businessUnit: 'Gwarinpa',
    name: 'AT2_GWARINPA FDR_M42_K5',
    state: 'FCT Abuja',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 403,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([19.0, 18.5, 19.0, 18.0, 19.5, 18.5, 19.0]),
  },
  {
    id: 'aedc-garki-g22-4left',
    disco: 'AEDC',
    businessUnit: 'Garki',
    name: 'AT3_H1_G22_4LEFT',
    state: 'FCT Abuja',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 145,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([17.5, 16.0, 18.0, 17.0, 16.5, 17.5, 17.0]),
  },
  {
    id: 'aedc-garki-g22-1left',
    disco: 'AEDC',
    businessUnit: 'Garki',
    name: 'AT3_H1_G22_1LEFT',
    state: 'FCT Abuja',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 337,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([21.0, 20.5, 21.5, 20.0, 21.0, 20.5, 21.0]),
  },
  {
    id: 'aedc-maitama-b5-2b',
    disco: 'AEDC',
    businessUnit: 'Maitama',
    name: 'AT2_WUSE 2 FDR_B5_2B',
    state: 'FCT Abuja',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 336,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([22.0, 21.5, 22.0, 21.0, 21.5, 22.0, 21.5]),
  },
  {
    id: 'aedc-lugbe-e2-fd2',
    disco: 'AEDC',
    businessUnit: 'Lugbe',
    name: 'AT3_H21_E2_FD2',
    state: 'FCT Abuja',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 109,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.0, 11.5, 13.0, 12.5, 11.0, 12.0, 12.5]),
  },
  {
    id: 'aedc-lugbe-e2-fd5',
    disco: 'AEDC',
    businessUnit: 'Lugbe',
    name: 'AT3_H21_E2_FD5',
    state: 'FCT Abuja',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 155,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.5, 13.0, 12.0, 11.5, 12.5, 13.0, 12.0]),
  },
  {
    id: 'aedc-lugbe-pl-pl',
    disco: 'AEDC',
    businessUnit: 'Lugbe',
    name: 'AT3_H21_PL_PL',
    state: 'FCT Abuja',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 216,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.0, 13.0, 11.5, 12.5, 12.0, 13.5, 12.5]),
  },
  {
    id: 'aedc-kubwa-k2-fd1',
    disco: 'AEDC',
    businessUnit: 'Bwari (Kubwa)',
    name: 'AT4_KUBWA FDR_K2_FD1',
    state: 'FCT Abuja',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 129,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([11.5, 12.0, 12.5, 11.0, 12.0, 12.5, 12.0]),
  },
  {
    id: 'aedc-kubwa-k2-fd4',
    disco: 'AEDC',
    businessUnit: 'Bwari (Kubwa)',
    name: 'AT4_KUBWA FDR_K2_FD4',
    state: 'FCT Abuja',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 169,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([13.0, 12.5, 12.0, 13.0, 12.0, 11.5, 12.5]),
  },
  {
    id: 'aedc-abaji-l2-fd1',
    disco: 'AEDC',
    businessUnit: 'Abaji',
    name: 'GW_L36_L2_FD1',
    state: 'FCT Abuja',
    band: 'B',
    promisedHours: getPromisedHoursForBand('B'),
    publishedCapKwh: 165,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([16.5, 16.0, 17.0, 16.5, 15.5, 16.0, 16.5]),
  },
  {
    id: 'ie-ikeja-allen',
    disco: 'IE',
    businessUnit: 'Ikeja BU',
    name: '11-NEW ALAUSAINJ-T4-ALLEN',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 1091,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([13.0, 11.5, 12.0, 14.0, 12.5, 11.5, 13.0]),
  },
  {
    id: 'ie-ikeja-oregun',
    disco: 'IE',
    businessUnit: 'Ikeja BU',
    name: '11-NEW ALAUSAINJ-T4-OREGUN',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 1178,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([20.5, 21.0, 20.0, 20.5, 21.0, 20.5, 20.0]),
  },
  {
    id: 'ie-shomolu-emmanuel-keshi',
    disco: 'IE',
    businessUnit: 'Shomolu BU',
    name: '11-MAGODOINJ-T1-EMMANUEL KESHI',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 1073,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([18.5, 19.0, 18.0, 19.5, 18.5, 19.0, 18.5]),
  },
  {
    id: 'ie-ikeja-ijaye',
    disco: 'IE',
    businessUnit: 'Ikeja BU',
    name: '11-OGBAINJ-T1-IJAYE',
    state: 'Lagos',
    band: 'B',
    promisedHours: getPromisedHoursForBand('B'),
    publishedCapKwh: 979,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([16.5, 17.0, 16.0, 16.5, 17.5, 16.0, 16.5]),
  },
  {
    id: 'ie-shomolu-community',
    disco: 'IE',
    businessUnit: 'Shomolu BU',
    name: '11-AKOKAINJ-T1-COMMUNITY',
    state: 'Lagos',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 474,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([13.0, 12.5, 13.5, 12.0, 12.5, 13.0, 12.5]),
  },
  {
    id: 'ie-oshodi-fasheun',
    disco: 'IE',
    businessUnit: 'Oshodi BU',
    name: '11-AGO OKOTAINJ-T1-FASHEUN',
    state: 'Lagos',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 431,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.0, 12.5, 11.5, 13.0, 12.0, 12.5, 12.0]),
  },
  {
    id: 'ie-akowonjo-ipaja',
    disco: 'IE',
    businessUnit: 'Akowonjo BU',
    name: '11-ABESANINJ-T1-IPAJA',
    state: 'Lagos',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 421,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.5, 12.0, 13.0, 11.5, 12.5, 12.0, 12.5]),
  },
  {
    id: 'ie-akowonjo-aboru',
    disco: 'IE',
    businessUnit: 'Akowonjo BU',
    name: '11-ABESANINJ-T1-ABORU',
    state: 'Lagos',
    band: 'D',
    promisedHours: getPromisedHoursForBand('D'),
    publishedCapKwh: 277,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([8.5, 9.0, 8.0, 8.5, 9.5, 8.0, 8.5]),
  },
  {
    id: 'ekedc-ajele-nepa2',
    disco: 'EKEDC',
    businessUnit: 'Ajele (Island)',
    name: '11kV-NEPA 2',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 336,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([21.5, 21.0, 22.0, 21.5, 21.0, 20.5, 21.5]),
  },
  {
    id: 'ekedc-ajele-moloney',
    disco: 'EKEDC',
    businessUnit: 'Ajele (Island)',
    name: '11kV-MOLONEY',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 503,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([20.5, 20.0, 21.0, 20.5, 20.0, 21.0, 20.5]),
  },
  {
    id: 'ekedc-ijora-abeokuta-express',
    disco: 'EKEDC',
    businessUnit: 'Ijora',
    name: '11kV-ABEOKUTA EXPRESS',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 421,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([16.5, 15.5, 17.0, 16.0, 15.0, 16.5, 16.0]),
  },
  {
    id: 'ekedc-apapa-ajegunle-express',
    disco: 'EKEDC',
    businessUnit: 'Apapa',
    name: '11kV-AJEGUNLE EXPRESS',
    state: 'Lagos',
    band: 'A',
    promisedHours: 20,
    publishedCapKwh: 315,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([18.5, 19.0, 18.0, 18.5, 19.0, 18.5, 18.0]),
  },
  {
    id: 'ekedc-lekki-ajiran',
    disco: 'EKEDC',
    businessUnit: 'Lekki',
    name: '11kV-AJIRAN',
    state: 'Lagos',
    band: 'B',
    promisedHours: getPromisedHoursForBand('B'),
    publishedCapKwh: 669,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([17.0, 16.5, 17.5, 16.0, 17.0, 16.5, 17.0]),
  },
  {
    id: 'ekedc-lekki-admiralty',
    disco: 'EKEDC',
    businessUnit: 'Lekki',
    name: '11kV-ADMIRALTY',
    state: 'Lagos',
    band: 'B',
    promisedHours: getPromisedHoursForBand('B'),
    publishedCapKwh: 899,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([17.5, 18.0, 17.0, 17.5, 18.0, 17.0, 17.5]),
  },
  {
    id: 'ekedc-mushin-akinyele',
    disco: 'EKEDC',
    businessUnit: 'Mushin',
    name: '11kV-AKINYELE',
    state: 'Lagos',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 388,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.5, 13.0, 12.0, 12.5, 13.0, 12.0, 12.5]),
  },
  {
    id: 'ekedc-apapa-alaba',
    disco: 'EKEDC',
    businessUnit: 'Apapa',
    name: '11kV-ALABA (ALABA)',
    state: 'Lagos',
    band: 'C',
    promisedHours: getPromisedHoursForBand('C'),
    publishedCapKwh: 228,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([12.0, 11.5, 12.5, 12.0, 11.5, 12.0, 12.5]),
  },
  {
    id: 'ekedc-ijora-adeshina',
    disco: 'EKEDC',
    businessUnit: 'Ijora (Surulere)',
    name: '11kV-ADESHINA',
    state: 'Lagos',
    band: 'D',
    promisedHours: getPromisedHoursForBand('D'),
    publishedCapKwh: 270,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([9.0, 8.5, 9.5, 8.0, 9.0, 8.5, 9.0]),
  },
  {
    id: 'ekedc-mushin-agege-motor-road',
    disco: 'EKEDC',
    businessUnit: 'Mushin',
    name: '11kV-AGEGE MOTOR ROAD',
    state: 'Lagos',
    band: 'D',
    promisedHours: getPromisedHoursForBand('D'),
    publishedCapKwh: 357,
    capScheduleLabel: CAP_SCHEDULE_LABEL,
    baselineDays: buildBaselineDays([8.5, 9.0, 8.0, 9.0, 8.5, 8.0, 9.0]),
  },
] as const;

function toFeederListItem(seed: VerifiedFeederSeed): FeederListItem {
  return {
    id: seed.id,
    disco: seed.disco,
    businessUnit: seed.businessUnit,
    name: seed.name,
    state: seed.state,
    band: seed.band,
    promisedHours: seed.promisedHours,
    publishedCapKwh: seed.publishedCapKwh,
    capScheduleLabel: seed.capScheduleLabel,
  };
}

export const VERIFIED_FEEDERS: readonly FeederListItem[] =
  VERIFIED_FEEDER_SEED_ROWS.map(toFeederListItem);

const FEEDER_BY_ID: ReadonlyMap<string, VerifiedFeederSeed> = new Map(
  VERIFIED_FEEDER_SEED_ROWS.map((row) => [row.id, row]),
);

export function getFeederSeedById(id: string): VerifiedFeederSeed | undefined {
  return FEEDER_BY_ID.get(id);
}

export function getFeederById(id: string): FeederListItem | undefined {
  const seed = FEEDER_BY_ID.get(id);
  return seed ? toFeederListItem(seed) : undefined;
}

export function findFeederByName(
  rawName: string,
  disco?: NigerianDiscoSlug,
): FeederListItem | undefined {
  const normalized = rawName.trim().toLowerCase();
  if (!normalized) {
    return undefined;
  }
  const pool =
    disco && (disco === 'AEDC' || disco === 'IE' || disco === 'EKEDC')
      ? VERIFIED_FEEDERS.filter((f) => f.disco === disco)
      : VERIFIED_FEEDERS;

  const exact = pool.find((f) => f.name.toLowerCase() === normalized);
  if (exact) {
    return exact;
  }
  return pool.find(
    (f) =>
      f.name.toLowerCase().includes(normalized) ||
      normalized.includes(f.name.toLowerCase()),
  );
}

export function filterFeeders(
  disco?: DiscoCode,
  query?: string,
): readonly FeederListItem[] {
  const normalizedQuery = query?.trim().toLowerCase() ?? '';
  return VERIFIED_FEEDERS.filter((feeder) => {
    if (disco && disco !== 'OTHER' && feeder.disco !== disco) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    return (
      feeder.name.toLowerCase().includes(normalizedQuery) ||
      feeder.businessUnit.toLowerCase().includes(normalizedQuery) ||
      feeder.state.toLowerCase().includes(normalizedQuery) ||
      feeder.disco.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function computeBaselineSeriesStats(
  days: readonly BaselineDayPoint[],
  promisedHours: number,
): { avgHours: number; consecutiveShortfallDays: number } {
  if (days.length === 0) {
    return { avgHours: 0, consecutiveShortfallDays: 0 };
  }
  const total = days.reduce((sum, point) => sum + point.hours, 0);
  const avgHours = roundKwh(total / days.length);

  let consecutive = 0;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    const day = days[i];
    if (day && day.hours < promisedHours) {
      consecutive += 1;
    } else {
      break;
    }
  }

  return {
    avgHours,
    consecutiveShortfallDays: consecutive,
  };
}
