/**
 * Main SmogShield AI Application Component.
 * Implements React.lazy code splitting, Suspense, strict semantic HTML,
 * full keyboard navigation, skip-to-main-content link, and WCAG AA/AAA accessibility.
 */

import React, { Suspense } from 'react';
import { SmogAppProvider, useSmogApp } from './context/SmogAppContext';
import { Header } from './components/Header';
import { SkipLink } from './components/SkipLink';
import { ShieldCheck, Heart, Wind } from 'lucide-react';

// Code splitting via React.lazy for optimal client performance
const DashboardOverview = React.lazy(() =>
  import('./components/DashboardOverview').then(module => ({ default: module.DashboardOverview }))
);
const RoutinePlanner = React.lazy(() =>
  import('./components/RoutinePlanner').then(module => ({ default: module.RoutinePlanner }))
);
const IAQHacksAdvisor = React.lazy(() =>
  import('./components/IAQHacksAdvisor').then(module => ({ default: module.IAQHacksAdvisor }))
);
const RagChatInterface = React.lazy(() =>
  import('./components/RagChatInterface').then(module => ({ default: module.RagChatInterface }))
);
const CommunitySimulator = React.lazy(() =>
  import('./components/CommunitySimulator').then(module => ({ default: module.CommunitySimulator }))
);
const DocumentIngestionModal = React.lazy(() =>
  import('./components/DocumentIngestionModal').then(module => ({ default: module.DocumentIngestionModal }))
);

const AppContent: React.FC = () => {
  const { selectedTab } = useSmogApp();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Accessible skip link */}
      <SkipLink />

      {/* Semantic Accessible Header */}
      <Header />

      {/* Screen-reader Live Region */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        Active tab: {selectedTab}
      </div>

      {/* Main Content Area */}
      <main
        id="main-content"
        role="main"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 focus:outline-none"
      >
        <Suspense
          fallback={
            <div
              role="status"
              aria-busy="true"
              aria-label="Loading section"
              className="flex items-center justify-center min-h-[400px] text-emerald-400"
            >
              <div className="flex flex-col items-center space-y-3">
                <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs font-semibold text-slate-300">Loading module...</span>
              </div>
            </div>
          }
        >
          <div
            id={`tabpanel-${selectedTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${selectedTab}`}
            className="animate-fadeIn"
          >
            {selectedTab === 'dashboard' && <DashboardOverview />}
            {selectedTab === 'routine' && <RoutinePlanner />}
            {selectedTab === 'iaq' && <IAQHacksAdvisor />}
            {selectedTab === 'chat' && <RagChatInterface />}
            {selectedTab === 'community' && <CommunitySimulator />}
            {selectedTab === 'ingest' && <DocumentIngestionModal />}
          </div>
        </Suspense>
      </main>

      {/* Semantic Accessible Footer */}
      <footer
        role="contentinfo"
        className="bg-slate-900 border-t border-slate-800 py-6 mt-12 text-slate-400 text-xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Wind className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span className="font-bold text-slate-200">SmogShield AI</span>
            <span>— Winter Clean Air & Community Health Initiative</span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1 text-slate-400">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Web Crypto AES-GCM & PBKDF2
            </span>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-slate-400">
              <Heart className="w-3.5 h-3.5 text-rose-400" /> WHO 2021 Aligned
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SmogAppProvider>
      <AppContent />
    </SmogAppProvider>
  );
};

export default App;
