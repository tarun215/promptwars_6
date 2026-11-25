/**
 * Scientific Impact Calculator for Urban Smog and Air Quality.
 * Provides rigorous mathematical models for inhalation dose, emissions offset,
 * Corsi-Rosenthal CADR, and winter thermal inversion dynamics.
 */

import { CommuteMode, CorsiRosenthalParams, CorsiRosenthalResult, VulnerabilityLevel } from '../types';

/**
 * Standard adult average breathing rate in cubic meters per hour.
 * Children and resting individuals have adjusted values.
 */
export const BREATHING_RATES_M3_PER_HOUR: Record<VulnerabilityLevel, number> = {
  none: 0.83,
  infant: 0.42,
  elderly: 0.70,
  respiratory_asthma: 0.95, // Higher minute ventilation during airway irritation
  cardiovascular: 0.78,
};

/**
 * Emission factors per passenger-kilometer (grams per km).
 */
export const COMMUTE_EMISSION_FACTORS: Record<CommuteMode, { co2GramsPerKm: number; pm25GramsPerKm: number }> = {
  solo_car: { co2GramsPerKm: 192, pm25GramsPerKm: 0.045 },
  carpool: { co2GramsPerKm: 64, pm25GramsPerKm: 0.015 },
  bus: { co2GramsPerKm: 38, pm25GramsPerKm: 0.009 },
  electric_metro: { co2GramsPerKm: 14, pm25GramsPerKm: 0.001 },
  bicycle: { co2GramsPerKm: 0, pm25GramsPerKm: 0.000 },
  work_from_home: { co2GramsPerKm: 0, pm25GramsPerKm: 0.000 },
};

/**
 * Calculates daily PM2.5 inhaled dose in micrograms.
 * Dose = Sum(Concentration_ug_m3 * Time_hours * BreathingRate_m3_h)
 */
export function calculateInhaledDose(
  outdoorPm25: number,
  outdoorHours: number,
  indoorPm25: number,
  indoorHours: number,
  vulnerability: VulnerabilityLevel = 'none'
): number {
  const rate = BREATHING_RATES_M3_PER_HOUR[vulnerability] ?? BREATHING_RATES_M3_PER_HOUR.none;
  const outdoorDose = outdoorPm25 * outdoorHours * rate;
  const indoorDose = indoorPm25 * indoorHours * rate;
  return Math.round((outdoorDose + indoorDose) * 10) / 10;
}

/**
 * Calculates avoided PM2.5 inhalation by switching outdoor activity or adopting indoor filtration.
 */
export function calculateAvoidedDose(
  baselineDose: number,
  mitigatedDose: number
): number {
  return Math.max(0, Math.round((baselineDose - mitigatedDose) * 10) / 10);
}

/**
 * Calculates CO2 and direct PM2.5 emissions saved by switching commute modes.
 */
export function calculateCommuteSavings(
  distanceKmOneWay: number,
  baselineMode: CommuteMode = 'solo_car',
  chosenMode: CommuteMode = 'electric_metro'
): { co2SavedKg: number; pm25SavedGrams: number } {
  const roundTripKm = distanceKmOneWay * 2;
  const baseline = COMMUTE_EMISSION_FACTORS[baselineMode];
  const chosen = COMMUTE_EMISSION_FACTORS[chosenMode];

  const co2DiffGrams = Math.max(0, (baseline.co2GramsPerKm - chosen.co2GramsPerKm) * roundTripKm);
  const pm25DiffGrams = Math.max(0, (baseline.pm25GramsPerKm - chosen.pm25GramsPerKm) * roundTripKm);

  return {
    co2SavedKg: Math.round((co2DiffGrams / 1000) * 100) / 100,
    pm25SavedGrams: Math.round(pm25DiffGrams * 100) / 100,
  };
}

/**
 * Calculates Clean Air Delivery Rate (CADR) and Air Changes per Hour (ACH)
 * for a DIY Corsi-Rosenthal Box Air Cleaner.
 *
 * Formula:
 * CADR = Fan_CFM * Filter_Efficiency * (1 - Bypass_Factor)
 * ACH = (CADR * 60) / Room_Volume_CuFt
 */
export function calculateCorsiRosenthalCADR(params: CorsiRosenthalParams): CorsiRosenthalResult {
  const { roomVolumeCubicMeters, fanCfmRating, filterGrade } = params;

  // Filter single-pass efficiency for PM2.5 (0.3 to 2.5 micron range)
  const filterEfficiency = filterGrade === 'HEPA' ? 0.9997 : filterGrade === 'MERV-14' ? 0.90 : 0.82;
  const bypassFraction = 0.08; // 8% average leakage for well-taped DIY box

  // 4-filter or 5-filter configuration reduces static pressure drop, yielding ~85% of nominal fan CFM
  const effectiveFanCfm = fanCfmRating * 0.85;
  const achievedCadrCfm = Math.round(effectiveFanCfm * filterEfficiency * (1 - bypassFraction));

  // Convert room volume m^3 to ft^3 (1 m3 = 35.3147 ft3)
  const roomVolumeCuFt = roomVolumeCubicMeters * 35.3147;
  const achievedAch = Math.round(((achievedCadrCfm * 60) / Math.max(roomVolumeCuFt, 1)) * 10) / 10;

  // Time to achieve 90% particle reduction (approx 2.3 time constants: 2.3 / ACH hours)
  const estimatedHoursToPurify = achievedAch > 0 ? Math.round((2.3 / achievedAch) * 60) / 60 : 0;

  // Cost estimate: Standard 20" box fan ($25) + 4x MERV-13 filters ($60) + duct tape ($5) = ~$90
  const estimatedCost = filterGrade === 'HEPA' ? 180 : 90;

  let effectiveness = 'High (Adequate for Moderate Smog)';
  if (achievedAch >= 5.0) {
    effectiveness = 'Exceptional (Hospital-grade Clean Air Standard)';
  } else if (achievedAch >= 3.5) {
    effectiveness = 'Very Good (Protects Against Severe Smog Inversion)';
  } else if (achievedAch < 2.0) {
    effectiveness = 'Moderate (Room volume requires a second auxiliary unit)';
  }

  return {
    achievedCadrCfm,
    achievedAirChangesPerHour: achievedAch,
    estimatedHoursToPurify,
    estimatedCostUsd: estimatedCost,
    effectivenessRating: effectiveness,
    filterCountNeeded: 4,
  };
}

/**
 * Determines whether opening windows for ventilation is safe based on time of day
 * and winter thermal boundary layer inversion status.
 */
export function evaluateVentilationWindow(
  currentHour24: number,
  outdoorAqi: number,
  inversionAlert: boolean
): { isSafe: boolean; windowAdvice: string } {
  // During severe winter smog, radiation inversions trap pollutants tightly between 9 PM and 11 AM.
  // Solar heating breaks the inversion layer between 12:30 PM and 3:30 PM.
  if (inversionAlert || outdoorAqi >= 250) {
    if (currentHour24 >= 12 && currentHour24 <= 15) {
      return {
        isSafe: true,
        windowAdvice: 'Brief 10-15 min cross-ventilation permitted: inversion ceiling has elevated due to solar heating.',
      };
    }
    return {
      isSafe: false,
      windowAdvice: 'Keep windows sealed. Severe thermal inversion trapping ground-level toxic particulates.',
    };
  }

  if (outdoorAqi <= 100) {
    return {
      isSafe: true,
      windowAdvice: 'Air quality is acceptable. Ventilate freely to prevent indoor CO2 and moisture buildup.',
    };
  }

  // Moderate AQI (101 - 249)
  if (currentHour24 >= 11 && currentHour24 <= 16) {
    return {
      isSafe: true,
      windowAdvice: 'Moderate afternoon window: ventilate briefly with exhaust fans active.',
    };
  }

  return {
    isSafe: false,
    windowAdvice: 'Morning/evening temperature inversion: keep windows closed and run indoor filtration.',
  };
}

/**
 * Calculates composite Health Risk Reduction Percentage.
 */
export function calculateHealthRiskReduction(
  baselineDose: number,
  mitigatedDose: number,
  vulnerableCount: number
): number {
  if (baselineDose <= 0) return 0;
  const doseDropRatio = (baselineDose - mitigatedDose) / baselineDose;
  // Weight vulnerability
  const vulnerabilityMultiplier = 1 + Math.min(vulnerableCount * 0.15, 0.6);
  const reduction = Math.min(95, Math.round(doseDropRatio * 100 * vulnerabilityMultiplier));
  return Math.max(0, reduction);
}
