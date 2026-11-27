import React, { useState } from 'react';
import { Wind, ShieldAlert, Key } from 'lucide-react';
import { useSmogApp, NavigationTab } from '../context/SmogAppContext';
import { ApiKeyModal } from './ApiKeyModal';

interface NavTabItem {
  id: NavigationTab;
  label: string;
}

const NAV_TABS: NavTabItem[] = [
  { id: 'dashboard', label: 'Air Overview' },
  { id: 'routine', label: 'Low-Emission Routine' },
  { id: 'iaq', label: 'Indoor Hacks & CADR' },
  { id: 'chat', label: 'GenAI RAG Advisor' },
  { id: 'community', label: 'Community Simulator' },
];

function getAqiBadgeColor(aqi: number): string {
  if (aqi <= 50) return 'bg-emerald-500 text-white';
  if (aqi <= 100) return 'bg-amber-500 text-slate-900';
  if (aqi <= 200) return 'bg-orange-500 text-white';
  if (aqi <= 300) return 'bg-rose-600 text-white';
  return 'bg-purple-700 text-white';
}

export const Header: React.FC = () => {
  const { airQuality, selectedTab, setSelectedTab, isRemoteAiActive, refreshAiClient } = useSmogApp();
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  return (
    <header role="banner" className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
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

          <div className="flex items-center space-x-3">
            <div
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 shadow-sm ${getAqiBadgeColor(airQuality.aqi)}`}
              role="status"
              aria-label={`Current AQI is ${airQuality.aqi}, categorized as ${airQuality.category}`}
            >
              <span>AQI {airQuality.aqi}</span>
              <span className="opacity-80">({airQuality.category})</span>
            </div>

            {airQuality.inversionAlert && (
              <div
                className="hidden md:flex items-center space-x-1 bg-rose-950/80 border border-rose-800 text-rose-300 px-2.5 py-1 rounded-full text-xs animate-pulse font-medium"
                role="alert"
                aria-label="Active thermal inversion ceiling trapping ground level pollution"
              >
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Inversion &lt;{airQuality.inversionCeilingMeters}m</span>
              </div>
            )}

            <button
              onClick={() => setIsKeyModalOpen(true)}
              className="flex items-center space-x-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 transition-colors focus:ring-2 focus:ring-emerald-500"
              aria-label="Configure Google Gemini API Key"
            >
              <Key className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span className="hidden sm:inline">Gemini Key</span>
              {isRemoteAiActive ? (
                <span className="w-2 h-2 rounded-full bg-emerald-400 ml-1" title="Gemini 1.5 Active" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-slate-500 ml-1" title="Offline Mode" />
              )}
            </button>
          </div>
        </div>

        <nav
          role="navigation"
          aria-label="Application Sections"
          className="flex space-x-1 overflow-x-auto py-2 border-t border-slate-800/80 scrollbar-none"
        >
          <div role="tablist" aria-label="Application Sections" className="flex space-x-1">
            {NAV_TABS.map(tab => {
              const isActive = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`tabpanel-${tab.id}`}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-emerald-400 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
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
        onSaved={refreshAiClient}
      />
    </header>
  );
};
