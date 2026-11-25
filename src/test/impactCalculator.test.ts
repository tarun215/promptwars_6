import { describe, it, expect } from 'vitest';
import {
  calculateInhaledDose,
  calculateAvoidedDose,
  calculateCommuteSavings,
  calculateCorsiRosenthalCADR,
  evaluateVentilationWindow,
  calculateHealthRiskReduction,
} from '../services/impactCalculator';

describe('Scientific Impact Calculator', () => {
  it('calculates inhaled PM2.5 dose correctly across indoor and outdoor exposures', () => {
    // 300 ug/m3 for 2 outdoor hours + 50 ug/m3 for 22 indoor hours at standard 0.83 m3/h
    // outdoor = 300 * 2 * 0.83 = 498
    // indoor = 50 * 22 * 0.83 = 913
    // total = 1411 ug
    const dose = calculateInhaledDose(300, 2, 50, 22, 'none');
    expect(dose).toBeCloseTo(1411.0, 0);
  });

  it('calculates avoided dose accurately', () => {
    const avoided = calculateAvoidedDose(1500, 400);
    expect(avoided).toBe(1100);
  });

  it('computes commute CO2 and PM2.5 savings when switching from solo car to electric metro', () => {
    const distanceKm = 15; // 30 km round trip
    const savings = calculateCommuteSavings(distanceKm, 'solo_car', 'electric_metro');

    // solo car: 192g CO2/km, metro: 14g CO2/km -> diff = 178g/km * 30km = 5340g = 5.34 kg
    expect(savings.co2SavedKg).toBeCloseTo(5.34, 1);
    expect(savings.pm25SavedGrams).toBeGreaterThan(0);
  });

  it('sizes Corsi-Rosenthal DIY Box CADR and room ACH accurately', () => {
    const result = calculateCorsiRosenthalCADR({
      roomVolumeCubicMeters: 80, // ~2825 cu ft
      targetAirChangesPerHour: 4.5,
      fanCfmRating: 2000,
      filterGrade: 'MERV-13',
    });

    expect(result.achievedCadrCfm).toBeGreaterThan(200);
    expect(result.achievedAirChangesPerHour).toBeGreaterThan(3.0);
    expect(result.estimatedCostUsd).toBeLessThan(120);
    expect(result.filterCountNeeded).toBe(4);
  });

  it('evaluates ventilation window safety during morning inversion vs midday solar break', () => {
    // 08:00 AM under severe inversion -> unsafe
    const morning = evaluateVentilationWindow(8, 350, true);
    expect(morning.isSafe).toBe(false);
    expect(morning.windowAdvice).toContain('inversion');

    // 14:00 (2:00 PM) solar mixing window -> permitted
    const afternoon = evaluateVentilationWindow(14, 350, true);
    expect(afternoon.isSafe).toBe(true);
    expect(afternoon.windowAdvice).toContain('cross-ventilation permitted');
  });

  it('calculates health risk reduction percentage accurately', () => {
    const baseline = 1500;
    const mitigated = 300;
    const reduction = calculateHealthRiskReduction(baseline, mitigated, 2);
    expect(reduction).toBeGreaterThan(70);
    expect(reduction).toBeLessThanOrEqual(95);
  });
});
