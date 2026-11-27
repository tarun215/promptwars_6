import React, { useState } from 'react';
import {
  Wrench,
  Wind,
  Layers,
  DollarSign,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CURATED_IAQ_HACKS } from '../services/knowledgeBase';
import { calculateCorsiRosenthalCADR } from '../services/impactCalculator';
import { useSmogApp } from '../context/SmogAppContext';
import { SliderControl, MetricCard, SectionHeader } from './UIComponents';

export const IAQHacksAdvisor: React.FC = () => {
  const { profile } = useSmogApp();

  const [roomAreaM2, setRoomAreaM2] = useState<number>(profile.roomAreaSqM || 30);
  const [ceilingHeightM, setCeilingHeightM] = useState<number>(2.7);
  const [fanCfm, setFanCfm] = useState<number>(1800);
  const [filterGrade, setFilterGrade] = useState<'MERV-13' | 'MERV-14' | 'HEPA'>('MERV-13');

  const roomVolumeM3 = roomAreaM2 * ceilingHeightM;
  const cadrResult = calculateCorsiRosenthalCADR({
    roomVolumeCubicMeters: roomVolumeM3,
    targetAirChangesPerHour: 4.5,
    fanCfmRating: fanCfm,
    filterGrade,
  });

  const [expandedHackId, setExpandedHackId] = useState<string | null>('hack-corsi-rosenthal');

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Wrench className="w-5 h-5 text-emerald-400" />
          Indoor Air Quality (IAQ) Hacks & CADR Sizing Tool
        </h2>
        <p className="text-xs text-slate-300 mt-1">
          Evidence-backed non-commercial hacks to slash indoor PM2.5 concentrations by up to 88% during severe winter smog episodes.
        </p>
      </div>

      <section
        role="region"
        aria-label="DIY Corsi-Rosenthal Box Performance & CADR Sizing"
        className="bg-slate-900 border border-emerald-500/30 rounded-xl p-6 shadow-md"
      >
        <SectionHeader
          title="DIY Corsi-Rosenthal Box Performance & CADR Sizing"
          subtitle="Calculate clean air delivery rate (CADR) and room air turnover (ACH)"
          icon={Wind}
          action={
            <span className="text-xs font-mono bg-emerald-950 text-emerald-400 px-2.5 py-1 rounded-full border border-emerald-800">
              Open-Source Protocol
            </span>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
          <div className="space-y-4 bg-slate-950 p-4 rounded-lg border border-slate-800">
            <SliderControl
              label="Room Floor Area"
              value={roomAreaM2}
              min={10}
              max={100}
              unit="m²"
              description={`Approx ${(roomAreaM2 * 10.764).toFixed(0)} sq ft`}
              onChange={val => setRoomAreaM2(val)}
            />

            <SliderControl
              label="Ceiling Height"
              value={ceilingHeightM}
              min={2.2}
              max={4.0}
              step={0.1}
              unit="m"
              onChange={val => setCeilingHeightM(val)}
            />

            <div>
              <label htmlFor="fan-cfm" className="block text-xs font-semibold text-slate-300 mb-1">
                20-inch Box Fan: <strong className="text-white">{fanCfm} CFM</strong>
              </label>
              <select
                id="fan-cfm"
                value={fanCfm}
                onChange={e => setFanCfm(parseInt(e.target.value, 10))}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value={1500}>Standard 20" Box Fan (1,500 CFM)</option>
                <option value={1800}>High-Airflow 20" Box Fan (1,800 CFM)</option>
                <option value={2200}>Industrial Fan (2,200 CFM)</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-grade" className="block text-xs font-semibold text-slate-300 mb-1">
                Filter Grade (4x Filters)
              </label>
              <select
                id="filter-grade"
                value={filterGrade}
                onChange={e => setFilterGrade(e.target.value as 'MERV-13' | 'MERV-14' | 'HEPA')}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="MERV-13">MERV-13 (Recommended: Low Resistance, 85% Capture)</option>
                <option value="MERV-14">MERV-14 (90% Capture)</option>
                <option value="HEPA">True HEPA (99.97% Ultra-Fine Capture)</option>
              </select>
            </div>
          </div>

          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricCard
              label="Delivered CADR for PM2.5"
              value={`${cadrResult.achievedCadrCfm} CFM`}
              subtitle="Equivalent to 2.5x commercial purifiers in parallel."
              footer={
                <>
                  <span>Filter Surface: <strong>32 sq ft</strong></span>
                  <span>Bypass seal: <strong>&lt;8%</strong></span>
                </>
              }
            />

            <MetricCard
              label="Air Changes per Hour (ACH)"
              value={`${cadrResult.achievedAirChangesPerHour} ACH`}
              subtitle={`Rating: ${cadrResult.effectivenessRating}`}
              footer={
                <span>90% Clearance Time: <strong>{cadrResult.estimatedHoursToPurify} hrs</strong></span>
              }
            />

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 sm:col-span-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  Estimated Build Cost: ~${cadrResult.estimatedCostUsd} USD
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Commercial HEPA units with equivalent CADR ({cadrResult.achievedCadrCfm} CFM) cost $350 - $600 USD.
                </p>
              </div>
              <div className="bg-emerald-950 text-emerald-300 border border-emerald-800 px-3 py-1.5 rounded-lg text-xs font-mono font-bold whitespace-nowrap">
                Save ~${450 - cadrResult.estimatedCostUsd} USD
              </div>
            </div>
          </div>
        </div>
      </section>

      <section role="region" aria-label="Curated Indoor Hacks" className="space-y-4">
        <SectionHeader
          title="Step-by-Step Community Smog Mitigation Guides"
          subtitle="Curated, practical protocols for indoor air protection"
          icon={Layers}
        />

        <div className="space-y-3">
          {CURATED_IAQ_HACKS.map((hack) => {
            const isExpanded = expandedHackId === hack.id;
            return (
              <div
                key={hack.id}
                className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setExpandedHackId(isExpanded ? null : hack.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 flex items-center justify-between focus:outline-none focus:bg-slate-800"
                >
                  <div className="flex items-center space-x-3">
                    <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white">{hack.title}</h4>
                      <p className="text-xs text-slate-300 mt-0.5">{hack.summary}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                      -{hack.estimatedPm25ReductionPercent}% PM2.5
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-3 text-xs">
                    <div>
                      <strong className="text-slate-200 block mb-1">Execution Steps:</strong>
                      <ol className="list-decimal list-inside space-y-1 text-slate-300 leading-relaxed">
                        {hack.steps.map((step, idx) => (
                          <li key={idx} className="pl-1">{step}</li>
                        ))}
                      </ol>
                    </div>

                    <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-slate-300">
                      <strong className="text-emerald-400">Scientific Mechanism: </strong>
                      {hack.scientificMechanism}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
