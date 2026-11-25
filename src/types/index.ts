/**
 * Centralized TypeScript type definitions for SmogShield AI.
 * Strict adherence to TypeScript conventions with ZERO 'any' types.
 */

export type AqiCategory = 'Good' | 'Moderate' | 'UnhealthySensitive' | 'Unhealthy' | 'VeryUnhealthy' | 'Hazardous';

export type CommuteMode = 'electric_metro' | 'bus' | 'bicycle' | 'carpool' | 'solo_car' | 'work_from_home';

export type HomeHeatingType = 'heat_pump' | 'electric_radiator' | 'natural_gas' | 'biomass_wood' | 'kerosene';

export type VulnerabilityLevel = 'none' | 'infant' | 'elderly' | 'respiratory_asthma' | 'cardiovascular';

export interface FamilyProfile {
  id: string;
  name: string;
  city: string;
  householdSize: number;
  vulnerableMembers: VulnerabilityLevel[];
  primaryCommute: CommuteMode;
  commuteDistanceKm: number;
  heatingType: HomeHeatingType;
  roomAreaSqM: number;
  hasAirPurifier: boolean;
  purifierType: 'none' | 'hepa_h13' | 'diy_corsi_rosenthal' | 'ionizer';
}

export interface AirQualityReading {
  aqi: number;
  category: AqiCategory;
  pm25: number;      // micrograms per m3
  pm10: number;      // micrograms per m3
  no2: number;       // ppb
  temperatureC: number;
  humidityPercent: number;
  inversionAlert: boolean;
  inversionCeilingMeters?: number;
  timestamp: string;
  recommendationSummary: string;
}

export interface RoutineItem {
  id: string;
  timeSlot: string;
  activity: string;
  outdoorRisk: 'low' | 'moderate' | 'high' | 'extreme';
  lowEmissionAlternative: string;
  ventilationSafe: boolean;
  pm25ExposureMicrograms: number;
  co2SavedKg: number;
  actionableTip: string;
}

export interface DailyRoutinePlan {
  profileId: string;
  date: string;
  currentAqi: number;
  morningWindowSafe: boolean;
  eveningWindowSafe: boolean;
  schedule: RoutineItem[];
  totalPm25AvoidedMicrograms: number;
  totalCo2SavedKg: number;
  healthRiskIndexReductionPercent: number;
  genAiRationale: string;
}

export interface IAQHack {
  id: string;
  title: string;
  category: 'diy_purifier' | 'ventilation' | 'heating_safety' | 'bio_filtration' | 'cleaning';
  effortLevel: 'easy' | 'moderate' | 'advanced';
  costTier: 'free' | 'low' | 'moderate';
  estimatedPm25ReductionPercent: number;
  summary: string;
  steps: string[];
  scientificMechanism: string;
}

export interface CorsiRosenthalParams {
  roomVolumeCubicMeters: number;
  targetAirChangesPerHour: number;
  fanCfmRating: number;
  filterGrade: 'MERV-13' | 'MERV-14' | 'HEPA';
}

export interface CorsiRosenthalResult {
  achievedCadrCfm: number;
  achievedAirChangesPerHour: number;
  estimatedHoursToPurify: number;
  estimatedCostUsd: number;
  effectivenessRating: string;
  filterCountNeeded: number;
}

export interface DocumentChunk {
  id: string;
  sourceTitle: string;
  sourceCategory: 'who_guidelines' | 'inversion_safety' | 'iaq_mitigation' | 'sustainable_transit' | 'user_upload';
  content: string;
  vector?: Float32Array;
  metadata?: Record<string, string | number | boolean>;
}

export interface SearchResult {
  chunk: DocumentChunk;
  similarity: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  groundingSources?: string[];
  impactScore?: {
    pm25Reduction: number;
    co2Saved: number;
  };
}

export interface CommunitySimulationScenario {
  carpoolParticipationPercent: number;
  staggeredWorkHoursPercent: number;
  biomassHeatingPhasedOutPercent: number;
  activePurifierAdoptionPercent: number;
}

export interface CommunitySimulationResult {
  baselineBasinPm25: number;
  projectedBasinPm25: number;
  percentImprovement: number;
  communityHospitalizationsPrevented: number;
  tonsCo2PreventedDaily: number;
  breakdown: {
    transportReduction: number;
    heatingReduction: number;
    indoorProtectionIndex: number;
  };
  policySummary: string;
}

export interface CryptoEncryptedPayload {
  cipherText: string;
  ivHex: string;
  saltHex: string;
  keyDerivationAlgorithm: string;
}

export interface AppConfig {
  geminiApiKey: string;
  isStreamingEnabled: boolean;
  selectedCity: string;
  debugMode: boolean;
}
