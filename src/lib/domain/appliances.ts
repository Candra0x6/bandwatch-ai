import type { ApplianceEntry, ApplianceId } from '@/contracts';
import { roundKwh } from './tariffs';

export interface ApplianceSpec {
  readonly id: ApplianceId;
  readonly label: string;
  readonly typicalWattage: number;
  readonly typicalDailyHours: number;
  readonly monthlyKwhMin: number;
  readonly monthlyKwhMax: number;
  readonly notes: string;
}

export const APPLIANCE_CATALOG: readonly ApplianceSpec[] = [
  {
    id: 'led_bulb',
    label: 'LED Bulbs',
    typicalWattage: 12,
    typicalDailyHours: 10,
    monthlyKwhMin: 3.0,
    monthlyKwhMax: 4.2,
    notes: '10W–15W energy-saving LED bulbs running 8–10 hours daily',
  },
  {
    id: 'fan',
    label: 'Standing / Ceiling Fans',
    typicalWattage: 55,
    typicalDailyHours: 8,
    monthlyKwhMin: 11.0,
    monthlyKwhMax: 15.0,
    notes: '50W–65W AC standing or ceiling fan running 7–9 hours daily',
  },
  {
    id: 'fridge_freezer',
    label: 'Fridge / Deep Freezer',
    typicalWattage: 180,
    typicalDailyHours: 10,
    monthlyKwhMin: 40.0,
    monthlyKwhMax: 65.0,
    notes: 'Compressor cycling 8–12 hours daily depending on supply availability',
  },
  {
    id: 'clipper_salon',
    label: 'Clippers / Salon Tools',
    typicalWattage: 15,
    typicalDailyHours: 5,
    monthlyKwhMin: 2.0,
    monthlyKwhMax: 3.5,
    notes: 'Electric barbing clippers or intermittent handheld salon tools',
  },
  {
    id: 'television',
    label: 'Television & Chargers',
    typicalWattage: 80,
    typicalDailyHours: 8,
    monthlyKwhMin: 16.0,
    monthlyKwhMax: 22.0,
    notes: '32"–43" LED TV plus phone/POS charging',
  },
  {
    id: 'air_conditioner',
    label: 'Air Conditioner (1.5 HP)',
    typicalWattage: 1200,
    typicalDailyHours: 6,
    monthlyKwhMin: 160.0,
    monthlyKwhMax: 240.0,
    notes: '1.5 HP split unit running 5–7 hours daily with thermostat cycling',
  },
  {
    id: 'iron_dispenser',
    label: 'Pressing Iron / Water Dispenser',
    typicalWattage: 1000,
    typicalDailyHours: 1.2,
    monthlyKwhMin: 28.0,
    monthlyKwhMax: 45.0,
    notes: 'Intermittent heating load for domestic pressing iron or dispenser',
  },
] as const;

const APPLIANCE_MAP: ReadonlyMap<ApplianceId, ApplianceSpec> = new Map(
  APPLIANCE_CATALOG.map((spec) => [spec.id, spec]),
);

export interface ApplianceLoadEstimate {
  readonly estimatedMonthlyKwhMin: number;
  readonly estimatedMonthlyKwhMax: number;
  readonly estimatedMonthlyKwhMid: number;
  readonly totalItems: number;
}

export function estimateApplianceLoad(
  appliances: readonly ApplianceEntry[],
): ApplianceLoadEstimate {
  let minKwh = 0;
  let maxKwh = 0;
  let totalItems = 0;

  for (const entry of appliances) {
    if (entry.quantity <= 0) {
      continue;
    }
    const spec = APPLIANCE_MAP.get(entry.applianceId);
    if (!spec) {
      continue;
    }
    minKwh += spec.monthlyKwhMin * entry.quantity;
    maxKwh += spec.monthlyKwhMax * entry.quantity;
    totalItems += entry.quantity;
  }

  const roundedMin = roundKwh(minKwh);
  const roundedMax = roundKwh(maxKwh);
  const roundedMid = roundKwh((roundedMin + roundedMax) / 2);

  return {
    estimatedMonthlyKwhMin: roundedMin,
    estimatedMonthlyKwhMax: roundedMax,
    estimatedMonthlyKwhMid: roundedMid,
    totalItems,
  };
}
