import React, { useState } from 'react';
import { Wind, ShieldAlert, Cpu, Sparkles, Key, FileText } from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { ApiKeyModal } from './ApiKeyModal';

interface NavTab {
  id: 'dashboard' | 'routine' | 'iaq' | 'chat' | 'community' | 'ingest';
  label: string;
}

const NAV_TABS: NavTab[] = [
  { id: 'dashboard', label: 'Air Overview' },
  { id: 'routine', label: 'Low-Emission Routine' },
  { id: 'iaq', label: 'Indoor Hacks & CADR' },
  { id: 'chat', label: 'GenAI RAG Advisor' },
  { id: 'community', label: 'Community Simulator' },
  { id: 'ingest', label: 'Ingest Reports' },
];

function getAqiBadgeColor(aqi: number): string {
  if (aqi <= 50) return 'bg-emerald-500 text-white';
  if (aqi <= 100) return 'bg-amber-500 text-slate-900';
  if (aqi <= 200) return 'bg-orange-500 text-white';
  if (aqi <= 300) return 'bg-rose-600 text-white';
  return 'bg-purple-700 text-white';
}

export const Header: React.FC = () => {
  const { airQuality, selectedTab, setSelectedTab, isRemoteAiActive, refreshAiClient, totalIndexedDocs } = useSmogApp();
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  return (
    <header role="banner" className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand and Logo */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-emerald-600 rounded-lg text-white shadow-md shadow-emerald-500/20">
              <Wind className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                SmogShield AI
                <span className="text-[10px] uppercase font-semibold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  GenAI v2.0
                </span>
              </span>
              <p className="text-xs text-slate-400 hidden sm:block">
                Winter Smog & Urban Pollution Community Navigator
              </p>
            </div>
          </div>

          {/* Status Badges & Quick Controls */}
          <div className="flex items-center space-x-3">
            {/* Live AQI Badge */}
            <div
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 shadow-sm ${getAqiBadgeColor(airQuality.aqi)}`}
              role="status"
              aria-label={`Current AQI is ${airQuality.aqi}, categorized as ${airQuality.category}`}
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>AQI {airQuality.aqi} • {airQuality.category}</span>
            </div>

            {/* GenAI Engine Status */}
            <button
              onClick={() => setIsKeyModalOpen(true)}
              className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition"
              aria-label="Configure GenAI API Key"
              title="Click to configure Gemini API Key"
            >
              <Cpu className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>{isRemoteAiActive ? 'Gemini 1.5 Active' : 'Scientific RAG Mode'}</span>
              <Key className="w-3 h-3 text-slate-400 ml-1" aria-hidden="true" />
            </button>

            {/* Ingested Docs Counter */}
            <div
              className="hidden lg:flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800/80 text-slate-400 border border-slate-700/60"
              title="Authoritative knowledge chunks in VectorStore"
            >
              <FileText className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
              <span>{totalIndexedDocs} Chunks RAG</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          role="navigation"
          aria-label="Main Navigation Tabs"
          className="flex space-x-1 sm:space-x-2 border-t border-slate-800/60 overflow-x-auto py-2 scrollbar-none"
        >
          <div role="tablist" aria-label="Application Sections" className="flex space-x-1 sm:space-x-2">
            {NAV_TABS.map((tab) => {
              const isSelected = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`tabpanel-${tab.id}`}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                  }`}
                >
                  {tab.id === 'chat' && <Sparkles className="w-3.5 h-3.5 inline mr-1 text-emerald-300" aria-hidden="true" />}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      <ApiKeyModal
        isOpen={isKeyModalOpen}
        onClose={() => setIsKeyModalOpen(false)}
        onKeySaved={refreshAiClient}
      />
    </header>
  );
};
