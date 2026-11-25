import { describe, it, expect } from 'vitest';
import { SmogAiEngine } from '../services/smogAiEngine';
import { AirQualityReading, FamilyProfile, DocumentChunk } from '../types';

describe('SmogAiEngine Service', () => {
  const engine = new SmogAiEngine();

  const mockProfile: FamilyProfile = {
    id: 'test-profile-1',
    name: 'Sharma Family',
    city: 'Delhi',
    householdSize: 4,
    vulnerableMembers: ['respiratory_asthma', 'elderly'],
    primaryCommute: 'solo_car',
    commuteDistanceKm: 12,
    heatingType: 'electric_radiator',
    roomAreaSqM: 35,
    hasAirPurifier: true,
    purifierType: 'diy_corsi_rosenthal',
  };

  const mockReading: AirQualityReading = {
    aqi: 380,
    category: 'Hazardous',
    pm25: 310,
    pm10: 450,
    no2: 75,
    temperatureC: 10,
    humidityPercent: 85,
    inversionAlert: true,
    inversionCeilingMeters: 80,
    timestamp: '08:00 AM',
    recommendationSummary: 'Severe thermal inversion alert.',
  };

  const mockDocs: DocumentChunk[] = [
    {
      id: 'doc-inversion',
      sourceTitle: 'Thermal Inversion Mechanics',
      sourceCategory: 'inversion_safety',
      content: 'Radiation inversions trap ground pollutants until midday solar heating.',
    },
  ];

  it('generates a personalized routine plan with accurate impact metrics and schedule items', async () => {
    const plan = await engine.generatePersonalizedRoutine(mockProfile, mockReading, mockDocs);

    expect(plan).toBeDefined();
    expect(plan.schedule.length).toBeGreaterThanOrEqual(3);
    expect(plan.totalPm25AvoidedMicrograms).toBeGreaterThan(0);
    expect(plan.totalCo2SavedKg).toBeGreaterThan(0);
    expect(plan.healthRiskIndexReductionPercent).toBeGreaterThan(0);
    expect(plan.genAiRationale).toContain('Sharma');
  });

  it('simulates community-wide mitigation scenario accurately', () => {
    const result = engine.simulateCommunityImpact(
      {
        carpoolParticipationPercent: 40,
        staggeredWorkHoursPercent: 50,
        biomassHeatingPhasedOutPercent: 70,
        activePurifierAdoptionPercent: 60,
      },
      380
    );

    expect(result.projectedBasinPm25).toBeLessThan(result.baselineBasinPm25);
    expect(result.percentImprovement).toBeGreaterThan(0);
    expect(result.communityHospitalizationsPrevented).toBeGreaterThan(0);
    expect(result.tonsCo2PreventedDaily).toBeGreaterThan(0);
  });

  it('answers user queries with grounded citations and actionable guidance', async () => {
    const answer = await engine.answerUserQuery(
      'Can I open windows at 8 AM during a severe winter inversion?',
      [],
      mockProfile,
      mockReading,
      mockDocs
    );

    expect(answer.content).toBeDefined();
    expect(answer.content.length).toBeGreaterThan(50);
    expect(answer.groundingSources).toContain('Thermal Inversion Mechanics');
  });
});
