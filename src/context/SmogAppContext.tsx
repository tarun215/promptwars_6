/**
 * Central State Management for SmogShield AI.
 * React Context providing strict typing, zero 'any' types, and seamless
 * integration between GenAI engine, vector store, and accessible UI components.
 */

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import {
  AirQualityReading,
  ChatMessage,
  CommunitySimulationResult,
  CommunitySimulationScenario,
  DailyRoutinePlan,
  FamilyProfile,
} from '../types';
import { SmogAiEngine } from '../services/smogAiEngine';
import { VectorStore } from '../services/vectorStore';
import { INITIAL_KNOWLEDGE_BASE } from '../services/knowledgeBase';
import { processAndIngestDocument, IngestionResult } from '../services/documentProcessor';

export interface SmogAppContextType {
  profile: FamilyProfile;
  airQuality: AirQualityReading;
  routinePlan: DailyRoutinePlan | null;
  chatMessages: ChatMessage[];
  selectedTab: 'dashboard' | 'routine' | 'iaq' | 'chat' | 'community' | 'ingest';
  isAiGenerating: boolean;
  totalIndexedDocs: number;
  lastIngestionResult: IngestionResult | null;
  isRemoteAiActive: boolean;
  updateProfile: (updates: Partial<FamilyProfile>) => void;
  updateAirQuality: (updates: Partial<AirQualityReading>) => void;
  regenerateRoutine: () => Promise<void>;
  sendChatMessage: (content: string) => Promise<void>;
  simulateCommunity: (scenario: CommunitySimulationScenario) => CommunitySimulationResult;
  ingestNewDocument: (title: string, content: string) => Promise<IngestionResult>;
  setSelectedTab: (tab: 'dashboard' | 'routine' | 'iaq' | 'chat' | 'community' | 'ingest') => void;
  refreshAiClient: () => void;
}

const DEFAULT_PROFILE: FamilyProfile = {
  id: 'profile-family-1',
  name: 'Sharma Household',
  city: 'Delhi-NCR (Anand Vihar)',
  householdSize: 4,
  vulnerableMembers: ['elderly', 'respiratory_asthma'],
  primaryCommute: 'solo_car',
  commuteDistanceKm: 14,
  heatingType: 'electric_radiator',
  roomAreaSqM: 35,
  hasAirPurifier: true,
  purifierType: 'diy_corsi_rosenthal',
};

const DEFAULT_READING: AirQualityReading = {
  aqi: 385,
  category: 'Hazardous',
  pm25: 320,
  pm10: 480,
  no2: 82,
  temperatureC: 11,
  humidityPercent: 88,
  inversionAlert: true,
  inversionCeilingMeters: 90,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  recommendationSummary: 'Severe winter thermal inversion trapping toxic ground-level particulates. Keep ground windows closed and run Corsi-Rosenthal / HEPA filtration continuously.',
};

const SmogAppContext = createContext<SmogAppContextType | undefined>(undefined);

export const SmogAppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<FamilyProfile>(DEFAULT_PROFILE);
  const [airQuality, setAirQuality] = useState<AirQualityReading>(DEFAULT_READING);
  const [routinePlan, setRoutinePlan] = useState<DailyRoutinePlan | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      content: 'Welcome to **SmogShield AI**. I am your personal air quality advisor grounded in WHO guidelines and atmospheric physics. How can I help protect your family from severe winter smog today?',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [selectedTab, setSelectedTab] = useState<'dashboard' | 'routine' | 'iaq' | 'chat' | 'community' | 'ingest'>('dashboard');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [lastIngestionResult, setLastIngestionResult] = useState<IngestionResult | null>(null);

  // Initialize VectorStore and Engine once
  const vectorStore = useMemo(() => {
    const store = new VectorStore(128);
    store.addDocuments(INITIAL_KNOWLEDGE_BASE);
    return store;
  }, []);

  const aiEngine = useMemo(() => new SmogAiEngine(), []);
  const [isRemoteAiActive, setIsRemoteAiActive] = useState<boolean>(aiEngine.isRemoteAiActive());

  const refreshAiClient = () => {
    aiEngine.initClient();
    setIsRemoteAiActive(aiEngine.isRemoteAiActive());
  };

  // Generate initial routine upon mount
  useEffect(() => {
    const initRoutine = async () => {
      setIsAiGenerating(true);
      try {
        const topDocs = vectorStore.searchText('winter thermal inversion routine', 3);
        const plan = await aiEngine.generatePersonalizedRoutine(profile, airQuality, topDocs.map(r => r.chunk));
        setRoutinePlan(plan);
      } catch (err) {
        console.error('Routine init error:', err);
      } finally {
        setIsAiGenerating(false);
      }
    };
    initRoutine();
  }, [profile.city]);

  const updateProfile = (updates: Partial<FamilyProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const updateAirQuality = (updates: Partial<AirQualityReading>) => {
    setAirQuality(prev => ({ ...prev, ...updates }));
  };

  const regenerateRoutine = async () => {
    setIsAiGenerating(true);
    try {
      const topDocs = vectorStore.searchText(`${profile.city} ${profile.primaryCommute} commute air safety`, 3);
      const plan = await aiEngine.generatePersonalizedRoutine(profile, airQuality, topDocs.map(r => r.chunk));
      setRoutinePlan(plan);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const sendChatMessage = async (content: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };

    setChatMessages(prev => [...prev, userMsg]);
    setIsAiGenerating(true);

    try {
      // Retrieve semantically relevant documents using VectorStore
      const searchResults = vectorStore.searchText(content, 3);
      const groundedDocs = searchResults.map(r => r.chunk);

      const aiReply = await aiEngine.answerUserQuery(
        content,
        chatMessages,
        profile,
        airQuality,
        groundedDocs
      );

      setChatMessages(prev => [...prev, aiReply]);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const simulateCommunity = (scenario: CommunitySimulationScenario): CommunitySimulationResult => {
    return aiEngine.simulateCommunityImpact(scenario, airQuality.aqi);
  };

  const ingestNewDocument = async (title: string, content: string): Promise<IngestionResult> => {
    const result = processAndIngestDocument(title, content, 128);
    vectorStore.addDocuments(result.chunks);
    setLastIngestionResult(result);
    return result;
  };

  return (
    <SmogAppContext.Provider
      value={{
        profile,
        airQuality,
        routinePlan,
        chatMessages,
        selectedTab,
        isAiGenerating,
        totalIndexedDocs: vectorStore.count(),
        lastIngestionResult,
        isRemoteAiActive,
        updateProfile,
        updateAirQuality,
        regenerateRoutine,
        sendChatMessage,
        simulateCommunity,
        ingestNewDocument,
        setSelectedTab,
        refreshAiClient,
      }}
    >
      {children}
    </SmogAppContext.Provider>
  );
};

export function useSmogApp(): SmogAppContextType {
  const context = useContext(SmogAppContext);
  if (!context) {
    throw new Error('useSmogApp must be used within a SmogAppProvider');
  }
  return context;
}
