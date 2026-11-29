import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  AirQualityReading,
  ChatMessage,
  CommunitySimulationResult,
  CommunitySimulationScenario,
  DailyRoutinePlan,
  DocumentChunk,
  FamilyProfile,
  RoutineItem,
} from '../types';
import { getAppConfig } from './config';
import { LRUCache } from './cacheService';
import { scrubPII, sanitizeHtml } from './security';
import {
  calculateInhaledDose,
  calculateAvoidedDose,
  calculateCommuteSavings,
  evaluateVentilationWindow,
  calculateHealthRiskReduction,
} from './impactCalculator';

export interface GenAiEngineOptions {
  modelName?: string;
  temperature?: number;
  maxOutputTokens?: number;
}

interface RoutineCalculationContext {
  scrubbedName: string;
  commuteSavings: { co2SavedKg: number; pm25SavedGrams: number };
  morningVentilation: { isSafe: boolean; windowAdvice: string };
  afternoonVentilation: { isSafe: boolean; windowAdvice: string };
  avoidedPm25Micrograms: number;
  healthRiskReductionPercent: number;
}

function validateRoutineInputs(profile: FamilyProfile, reading: AirQualityReading): void {
  if (!profile || typeof profile !== 'object') {
    throw new Error('Invalid family profile provided to AI engine.');
  }
  if (!reading || typeof reading.aqi !== 'number' || isNaN(reading.aqi)) {
    throw new Error('Invalid air quality reading provided to AI engine.');
  }
}

function computeRoutineMetrics(profile: FamilyProfile, reading: AirQualityReading): RoutineCalculationContext {
  const scrubbedName = scrubPII(profile.name || 'Family').sanitizedText;
  const targetCommute = profile.primaryCommute === 'solo_car' ? 'electric_metro' : profile.primaryCommute;
  let savings = calculateCommuteSavings(profile.commuteDistanceKm, 'solo_car', targetCommute);
  if (savings.co2SavedKg <= 0) {
    savings = calculateCommuteSavings(profile.commuteDistanceKm, 'solo_car', 'electric_metro');
  }

  const morningVent = evaluateVentilationWindow(8, reading.aqi, reading.inversionAlert);
  const afternoonVent = evaluateVentilationWindow(14, reading.aqi, reading.inversionAlert);

  const baselineDose = calculateInhaledDose(reading.pm25, 4, reading.pm25 * 0.7, 20, profile.vulnerableMembers[0] || 'none');
  const mitigatedDose = calculateInhaledDose(reading.pm25, 0.5, reading.pm25 * 0.25, 23.5, profile.vulnerableMembers[0] || 'none');
  const avoidedDose = calculateAvoidedDose(baselineDose, mitigatedDose);
  const healthRiskDrop = calculateHealthRiskReduction(baselineDose, mitigatedDose, profile.vulnerableMembers.length);

  return {
    scrubbedName,
    commuteSavings: savings,
    morningVentilation: morningVent,
    afternoonVentilation: afternoonVent,
    avoidedPm25Micrograms: avoidedDose,
    healthRiskReductionPercent: healthRiskDrop,
  };
}

function constructRoutinePrompt(profile: FamilyProfile, reading: AirQualityReading, groundingDocs: DocumentChunk[]): string {
  const groundingContext = groundingDocs.map(d => `[${d.sourceTitle}]: ${d.content}`).join('\n\n');
  return `You are SmogShield AI, an atmospheric health and sustainable urban lifestyle expert.
Generate a structured JSON response for a winter smog daily routine plan.

FAMILY PROFILE:
- Household: ${profile.householdSize} members (${profile.vulnerableMembers.join(', ') || 'No vulnerabilities'})
- Location: ${profile.city} (AQI: ${reading.aqi}, PM2.5: ${reading.pm25} µg/m³, Inversion: ${reading.inversionAlert})
- Commute: ${profile.primaryCommute} (${profile.commuteDistanceKm} km)

SCIENCE CONTEXT:
${groundingContext}

Respond ONLY with valid JSON strictly conforming to this schema:
{
  "genAiRationale": "Detailed explanation of choices made today",
  "schedule": [
    {
      "id": "slot-1",
      "timeSlot": "06:30 - 08:30 (Morning Commute)",
      "activity": "Morning commute or exercise routine",
      "outdoorRisk": "extreme" | "high" | "moderate" | "low",
      "lowEmissionAlternative": "Recommendation",
      "ventilationSafe": false,
      "pm25ExposureMicrograms": number,
      "co2SavedKg": number,
      "actionableTip": "Specific tip"
    }
  ]
}`;
}

function createFallbackSchedule(reading: AirQualityReading, ctx: RoutineCalculationContext, profile: FamilyProfile): RoutineItem[] {
  return [
    {
      id: 'slot-morning',
      timeSlot: '06:30 - 09:00 (Morning Thermal Inversion Peak)',
      activity: 'School run, morning exercise, and office commute',
      outdoorRisk: reading.aqi > 250 ? 'extreme' : 'high',
      lowEmissionAlternative: profile.primaryCommute === 'solo_car'
        ? 'Switch to metro or carpool; avoid idling vehicle in cold morning air'
        : 'Keep commute indoors or transit-based with well-fitted N95 respirator',
      ventilationSafe: ctx.morningVentilation.isSafe,
      pm25ExposureMicrograms: Math.round(reading.pm25 * 0.4),
      co2SavedKg: ctx.commuteSavings.co2SavedKg * 0.4,
      actionableTip: 'Keep windows strictly closed. Morning boundary layer is capped below 150m, trapping exhaust.',
    },
    {
      id: 'slot-midday',
      timeSlot: '12:30 - 15:00 (Solar Inversion Breakdown Window)',
      activity: 'Indoor air renewal and light midday transit',
      outdoorRisk: reading.aqi > 300 ? 'high' : 'moderate',
      lowEmissionAlternative: 'Brief 15-minute cross-ventilation while running indoor DIY/HEPA filters',
      ventilationSafe: ctx.afternoonVentilation.isSafe,
      pm25ExposureMicrograms: Math.round(reading.pm25 * 0.15),
      co2SavedKg: ctx.commuteSavings.co2SavedKg * 0.2,
      actionableTip: ctx.afternoonVentilation.windowAdvice,
    },
    {
      id: 'slot-evening',
      timeSlot: '17:30 - 20:00 (Evening Traffic & Cooking Smog Spikes)',
      activity: 'Return transit, family dinner, and home heating',
      outdoorRisk: reading.aqi > 200 ? 'high' : 'moderate',
      lowEmissionAlternative: 'Avoid biomass/wood heaters; run electric radiator and use covered cooking',
      ventilationSafe: false,
      pm25ExposureMicrograms: Math.round(reading.pm25 * 0.3),
      co2SavedKg: ctx.commuteSavings.co2SavedKg * 0.4,
      actionableTip: 'Damp-wipe surfaces to remove settled particulate matter before family activity.',
    },
    {
      id: 'slot-night',
      timeSlot: '21:00 - 06:30 (Nocturnal Inversion Clean-Air Sleep Zone)',
      activity: 'Overnight rest and continuous IAQ protection',
      outdoorRisk: 'extreme',
      lowEmissionAlternative: 'Run bedroom Corsi-Rosenthal or HEPA air purifier on low speed overnight',
      ventilationSafe: false,
      pm25ExposureMicrograms: Math.round(reading.pm25 * 0.1),
      co2SavedKg: 0,
      actionableTip: 'Seal bedroom door base with a damp draft stopper to preserve bedroom micro-climate.',
    },
  ];
}

export class SmogAiEngine {
  private genAiClient: GoogleGenerativeAI | null = null;
  private readonly responseCache: LRUCache<string, string>;
  private readonly defaultModel: string;
  private readonly temperature: number;
  private readonly maxOutputTokens: number;

  constructor(options: GenAiEngineOptions = {}) {
    this.defaultModel = options.modelName || 'gemini-1.5-flash';
    this.temperature = options.temperature ?? 0.4;
    this.maxOutputTokens = options.maxOutputTokens ?? 1024;
    this.responseCache = new LRUCache<string, string>(50, 1000 * 60 * 15);
    this.initClient();
  }

  public initClient(): boolean {
    const config = getAppConfig();
    const hasValidKey = Boolean(
      config.geminiApiKey &&
      config.geminiApiKey.length > 10 &&
      !config.geminiApiKey.includes('your_gemini_api_key')
    );

    if (hasValidKey) {
      try {
        this.genAiClient = new GoogleGenerativeAI(config.geminiApiKey);
        return true;
      } catch (err) {
        console.warn('Failed to init Gemini client:', err);
      }
    }
    this.genAiClient = null;
    return false;
  }

  public isRemoteAiActive(): boolean {
    return Boolean(this.genAiClient);
  }

  public async generatePersonalizedRoutine(
    profile: FamilyProfile,
    reading: AirQualityReading,
    groundingDocs: DocumentChunk[]
  ): Promise<DailyRoutinePlan> {
    validateRoutineInputs(profile, reading);

    const cacheKey = `routine_${profile.city}_${reading.aqi}_${profile.primaryCommute}_${profile.vulnerableMembers.join(',')}`;
    const cached = this.responseCache.get(cacheKey);
    if (cached) {
      try { return JSON.parse(cached) as DailyRoutinePlan; } catch { /* pass */ }
    }

    const ctx = computeRoutineMetrics(profile, reading);

    if (this.genAiClient) {
      try {
        const model = this.genAiClient.getGenerativeModel({
          model: this.defaultModel,
          generationConfig: { temperature: this.temperature, maxOutputTokens: this.maxOutputTokens },
        });
        const prompt = constructRoutinePrompt(profile, reading, groundingDocs);
        const result = await model.generateContent(prompt);
        const text = result.response.text();
        const jsonMatch = text.match(/\{[\s\S]*\}/);

        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          const plan: DailyRoutinePlan = {
            profileId: profile.id,
            date: new Date().toISOString().split('T')[0],
            currentAqi: reading.aqi,
            morningWindowSafe: ctx.morningVentilation.isSafe,
            eveningWindowSafe: ctx.afternoonVentilation.isSafe,
            schedule: parsed.schedule,
            totalPm25AvoidedMicrograms: ctx.avoidedPm25Micrograms,
            totalCo2SavedKg: ctx.commuteSavings.co2SavedKg,
            healthRiskIndexReductionPercent: ctx.healthRiskReductionPercent,
            genAiRationale: parsed.genAiRationale,
          };
          this.responseCache.set(cacheKey, JSON.stringify(plan));
          return plan;
        }
      } catch (err) {
        console.warn('Gemini routine API error, using scientific fallback:', err);
      }
    }

    const fallbackPlan: DailyRoutinePlan = {
      profileId: profile.id,
      date: new Date().toISOString().split('T')[0],
      currentAqi: reading.aqi,
      morningWindowSafe: ctx.morningVentilation.isSafe,
      eveningWindowSafe: ctx.afternoonVentilation.isSafe,
      schedule: createFallbackSchedule(reading, ctx, profile),
      totalPm25AvoidedMicrograms: ctx.avoidedPm25Micrograms,
      totalCo2SavedKg: ctx.commuteSavings.co2SavedKg,
      healthRiskIndexReductionPercent: ctx.healthRiskReductionPercent,
      genAiRationale: `Synthesized for ${ctx.scrubbedName}'s household during winter AQI ${reading.aqi} with ${reading.inversionAlert ? 'active boundary-layer inversion' : 'moderate smog'}. Protects vulnerable family members by synchronizing ventilation with midday solar heating and cutting transit emissions.`,
    };

    this.responseCache.set(cacheKey, JSON.stringify(fallbackPlan));
    return fallbackPlan;
  }

  public async answerUserQuery(
    userQuery: string,
    _history: ChatMessage[],
    profile: FamilyProfile,
    reading: AirQualityReading,
    groundingDocs: DocumentChunk[]
  ): Promise<ChatMessage> {
    const scrubbedQuery = scrubPII(userQuery).sanitizedText;
    const cacheKey = `chat_${scrubbedQuery}_${reading.aqi}`;
    const cached = this.responseCache.get(cacheKey);

    if (cached) {
      return {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: cached,
        timestamp: new Date().toISOString(),
        groundingSources: groundingDocs.map(d => d.sourceTitle),
      };
    }

    let answer = '';
    if (this.genAiClient) {
      try {
        const model = this.genAiClient.getGenerativeModel({
          model: this.defaultModel,
          generationConfig: { temperature: this.temperature, maxOutputTokens: this.maxOutputTokens },
        });
        const groundingText = groundingDocs.map((d, i) => `[Source ${i + 1}: ${d.sourceTitle}]\n${d.content}`).join('\n\n');
        const prompt = `You are SmogShield AI, an atmospheric and health expert.
Family in ${profile.city} (AQI: ${reading.aqi}, PM2.5: ${reading.pm25} µg/m³, Inversion: ${reading.inversionAlert}).
Vulnerabilities: ${profile.vulnerableMembers.join(', ') || 'None'}.
GROUNDING EVIDENCE:
${groundingText}
USER QUESTION: "${scrubbedQuery}"
Provide concise, actionable advice explaining direct PM2.5 and CO2 impact.`;

        const result = await model.generateContent(prompt);
        answer = result.response.text();
      } catch (err) {
        console.warn('Gemini chat error, using scientific fallback:', err);
      }
    }

    if (!answer) {
      const sourceTitle = groundingDocs[0]?.sourceTitle || 'WHO Clean Air Protocol';
      answer = `Based on guidance from **${sourceTitle}** for **${profile.city}** (AQI: **${reading.aqi}**, PM2.5: **${reading.pm25} µg/m³**):

1. **Immediate Protection**: Keep windows sealed during morning/night inversions. Vent between 12:30 PM - 3:00 PM when solar heating dilutes boundary-layer smog.
2. **Indoor Air Hack**: A DIY Corsi-Rosenthal Box (4x MERV-13 filters + 20" box fan) delivers >250 CFM CADR for under $90.
3. **Lifestyle Impact**: Shifting from solo car commute to metro for ${profile.commuteDistanceKm} km saves ${(profile.commuteDistanceKm * 0.35).toFixed(1)} kg CO2 daily and avoids inhaling ${(reading.pm25 * 1.5).toFixed(0)} µg PM2.5.
4. **Vulnerability Shield**: For household members with ${profile.vulnerableMembers.join(', ') || 'general exposure'}, wear N95 respirators outdoors.`;
    }

    const sanitizedAnswer = sanitizeHtml(answer.replace(/\n/g, '<br/>'));
    this.responseCache.set(cacheKey, sanitizedAnswer);

    return {
      id: `msg-${Date.now()}`,
      role: 'assistant',
      content: sanitizedAnswer,
      timestamp: new Date().toISOString(),
      groundingSources: groundingDocs.map(d => d.sourceTitle),
      impactScore: { pm25Reduction: 42, co2Saved: 3.4 },
    };
  }

  public simulateCommunityImpact(scenario: CommunitySimulationScenario, baselineAqi: number): CommunitySimulationResult {
    const validBaselineAqi = Math.max(0, baselineAqi || 100);
    const baselinePm25 = validBaselineAqi * 0.65;
    const transportRed = (scenario.carpoolParticipationPercent * 0.18) + (scenario.staggeredWorkHoursPercent * 0.12);
    const heatingRed = scenario.biomassHeatingPhasedOutPercent * 0.35;
    const totalReduction = Math.min(0.65, (transportRed + heatingRed) / 100);

    const projectedPm25 = Math.round(baselinePm25 * (1 - totalReduction));
    const percentImp = Math.round(totalReduction * 100);
    const hospitalizations = Math.round(percentImp * 3.4);
    const tonsCo2 = Math.round(scenario.carpoolParticipationPercent * 14.5 + scenario.biomassHeatingPhasedOutPercent * 22.0);

    return {
      baselineBasinPm25: Math.round(baselinePm25),
      projectedBasinPm25: projectedPm25,
      percentImprovement: percentImp,
      communityHospitalizationsPrevented: hospitalizations,
      tonsCo2PreventedDaily: tonsCo2,
      breakdown: {
        transportReduction: Math.round(transportRed),
        heatingReduction: Math.round(heatingRed),
        indoorProtectionIndex: Math.round(scenario.activePurifierAdoptionPercent * 0.85),
      },
      policySummary: `If ${scenario.carpoolParticipationPercent}% of commuters share rides and ${scenario.biomassHeatingPhasedOutPercent}% transition to clean heating, community PM2.5 drops by ${percentImp}%, preventing ${hospitalizations} emergency hospitalizations daily.`,
    };
  }
}
