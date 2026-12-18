import { describe, expect, it } from 'vitest';
import {
  ALL_NIGERIAN_DISCOS,
  APPLIANCE_CATALOG,
  MYTO_TARIFFS,
  VAT_RATE,
  VERIFIED_FEEDERS,
  VERIFIED_FEEDER_SEED_ROWS,
  computeBaselineSeriesStats,
  estimateApplianceLoad,
  filterFeeders,
  findFeederByName,
  formatNaira,
  getDefaultTariffExVat,
  getFeederById,
  getFeederSeedById,
  roundNaira,
} from '@/lib/domain';

describe('tariffs, feeders, and appliance domain baselines', () => {
  it('stores exact ex-VAT MYTO 2024-2026 tariffs and 7.5% VAT', () => {
    expect(VAT_RATE).toBe(0.075);
    expect(ALL_NIGERIAN_DISCOS.length).toBe(13);

    expect(getDefaultTariffExVat('AEDC', 'A', 'NON_MD')).toBe(209.5);
    expect(getDefaultTariffExVat('IE', 'A', 'NON_MD')).toBe(209.5);
    expect(getDefaultTariffExVat('EKEDC', 'A', 'NON_MD')).toBe(209.5);

    expect(getDefaultTariffExVat('AEDC', 'R1', 'NON_MD')).toBe(4.0);
    expect(getDefaultTariffExVat('IE', 'B', 'R1_LIFELINE')).toBe(4.0);

    expect(getDefaultTariffExVat('AEDC', 'B', 'NON_MD')).toBe(63.35);
    expect(getDefaultTariffExVat('AEDC', 'C', 'NON_MD')).toBe(51.79);
    expect(getDefaultTariffExVat('IE', 'C', 'NON_MD')).toBe(45.8);
    expect(getDefaultTariffExVat('IE', 'B', 'MD2')).toBe(69.75);
    expect(getDefaultTariffExVat('EKEDC', 'E', 'NON_MD')).toBe(32.44);

    expect(MYTO_TARIFFS.AEDC.A.MD1).toBe(209.5);
    expect(roundNaira(209.5 * (1 + VAT_RATE))).toBe(225.21);
    expect(formatNaira(55974.36)).toBe('\u20A655,974.36');
    expect(formatNaira(-0)).toBe('\u20A60.00');
  });

  it('seeds all 30 real NERC Order 307/2022 feeders with exact caps and baselines', () => {
    expect(VERIFIED_FEEDERS).toHaveLength(30);
    expect(VERIFIED_FEEDER_SEED_ROWS).toHaveLength(30);

    expect(filterFeeders('AEDC')).toHaveLength(12);
    expect(filterFeeders('IE')).toHaveLength(8);
    expect(filterFeeders('EKEDC')).toHaveLength(10);

    const allen = getFeederSeedById('ie-ikeja-allen');
    expect(allen).toBeDefined();
    expect(allen?.name).toBe('11-NEW ALAUSAINJ-T4-ALLEN');
    expect(allen?.publishedCapKwh).toBe(1091);
    expect(allen?.band).toBe('A');
    const allenStats = computeBaselineSeriesStats(
      allen?.baselineDays ?? [],
      allen?.promisedHours ?? 20,
    );
    expect(allenStats.avgHours).toBe(12.5);
    expect(allenStats.consecutiveShortfallDays).toBe(7);

    const lugbe = getFeederById('aedc-lugbe-pl-pl');
    expect(lugbe?.name).toBe('AT3_H21_PL_PL');
    expect(lugbe?.band).toBe('C');
    expect(lugbe?.publishedCapKwh).toBe(216);

    const gwarinpa = findFeederByName('AT2_GWARINPA FDR_M42_K12', 'AEDC');
    expect(gwarinpa?.id).toBe('aedc-gwarinpa-m42-k12');
    expect(gwarinpa?.publishedCapKwh).toBe(343);
  });

  it('estimates realistic Nigerian salon appliance load (~65 kWh/mo)', () => {
    expect(APPLIANCE_CATALOG).toHaveLength(7);

    const load = estimateApplianceLoad([
      { applianceId: 'clipper_salon', quantity: 2 },
      { applianceId: 'fan', quantity: 2 },
      { applianceId: 'led_bulb', quantity: 4 },
      { applianceId: 'television', quantity: 1 },
    ]);

    expect(load.totalItems).toBe(9);
    expect(load.estimatedMonthlyKwhMin).toBeGreaterThanOrEqual(50);
    expect(load.estimatedMonthlyKwhMax).toBeLessThanOrEqual(80);
    expect(load.estimatedMonthlyKwhMid).toBeGreaterThanOrEqual(60);
    expect(load.estimatedMonthlyKwhMid).toBeLessThanOrEqual(70);
  });
});
