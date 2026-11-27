import React from 'react';
import {
  AlertTriangle,
  Activity,
  Thermometer,
  ShieldCheck,
  Leaf,
  Users,
  ArrowRight,
  TrendingDown,
  Info,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { MetricCard } from './common/MetricCard';
import { RiskBadge } from './common/RiskBadge';
import { SectionHeader } from './common/SectionHeader';

export const DashboardOverview: React.FC = () => {
  const { airQuality, profile, routinePlan, setSelectedTab } = useSmogApp();

  return (
    <div className="space-y-6">
      {/* Hero Inversion Alert Banner */}
      {airQuality.inversionAlert && (
        <section
          role="region"
          aria-label="Severe Winter Inversion Warning"
          className="bg-gradient-to-r from-rose-950/80 via-slate-900 to-amber-950/80 border-l-4 border-rose-500 rounded-xl p-5 shadow-lg relative overflow-hidden"
        >
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-rose-500/20 text-rose-400 rounded-lg mt-0.5">
              <AlertTriangle className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white tracking-wide">
                  Active Winter Thermal Inversion Trap Detected
                </h2>
                <span className="text-xs bg-rose-500/30 text-rose-300 font-mono px-2 py-0.5 rounded border border-rose-500/40">
                  Ceiling ~{airQuality.inversionCeilingMeters}m
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                Radiative surface cooling is trapping vehicular emissions and heating smoke in a shallow ground-level atmospheric blanket.
                <strong className="text-rose-200"> Ground windows must stay sealed</strong> until solar warming breaks the inversion boundary layer around 12:30 PM.
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                <span className="bg-slate-800/80 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700">
                  ⛔ Morning outdoor workouts restricted
                </span>
                <span className="bg-slate-800/80 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700">
                  🛡️ Run Corsi-Rosenthal / HEPA filtration
                </span>
                <span className="bg-slate-800/80 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700">
                  🕒 Safe ventilation window: 1:00 PM – 2:30 PM
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Grid: AQI Metrics & Real-Time Air Composition using Reusable MetricCard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* AQI & PM2.5 Card */}
        <MetricCard
          label="Air Quality Index"
          value={airQuality.aqi}
          accentColor={airQuality.aqi > 300 ? 'purple' : airQuality.aqi > 200 ? 'rose' : 'amber'}
          subtitle={`Category: ${airQuality.category}`}
          icon={<Activity className="w-4 h-4" />}
          footer={
            <>
              <span>PM2.5: <strong className="text-white">{airQuality.pm25} µg/m³</strong></span>
              <span className="text-rose-400 font-medium">{(airQuality.pm25 / 15).toFixed(0)}x WHO limit</span>
            </>
          }
        />

        {/* Secondary Pollutants & Weather */}
        <MetricCard
          label="Atmospheric State"
          value={`${airQuality.temperatureC}°C`}
          accentColor="cyan"
          icon={<Thermometer className="w-4 h-4" />}
          subtitle={`${airQuality.humidityPercent}% Relative Humidity`}
          footer={
            <>
              <span>PM10: <strong className="text-white">{airQuality.pm10} µg/m³</strong></span>
              <span>NO2: <strong className="text-white">{airQuality.no2} ppb</strong></span>
            </>
          }
        />

        {/* Family Shield Status */}
        <div
          role="region"
          aria-label="Household Protection"
          className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <span>Household Protection</span>
              <Users className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            </div>
            <div className="text-sm font-semibold text-white">
              {profile.name} ({profile.householdSize} members)
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {profile.vulnerableMembers.map((vuln, idx) => (
                <span key={idx} className="text-[11px] bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded">
                  🛡️ {vuln.replace('_', ' ')}
                </span>
              ))}
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-400 border-t border-slate-700/60 pt-2">
            Indoor Purifier: <strong className="text-emerald-400">{profile.hasAirPurifier ? profile.purifierType.replace(/_/g, ' ') : 'None'}</strong>
          </div>
        </div>

        {/* Direct Impact Summary */}
        <MetricCard
          label="Routine Impact Avoidance"
          value={`+${routinePlan?.healthRiskIndexReductionPercent ?? 74}%`}
          accentColor="emerald"
          icon={<TrendingDown className="w-4 h-4" />}
          subtitle="Health risk drop via coordinated routine"
          footer={
            <>
              <span>Inhaled PM2.5 Cut: <strong className="text-emerald-300">{routinePlan?.totalPm25AvoidedMicrograms ?? 310} µg</strong></span>
              <span>CO2: <strong className="text-emerald-300">{routinePlan?.totalCo2SavedKg ?? 4.2} kg</strong></span>
            </>
          }
        />
      </div>

      {/* Action Plan & Quick Navigation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Emission Daily Routine Snapshot */}
        <section
          role="region"
          aria-labelledby="routine-snapshot-title"
          className="lg:col-span-2 bg-slate-800/60 border border-slate-700 rounded-xl p-6 shadow-md"
        >
          <SectionHeader
            id="routine-snapshot-title"
            title="Personalized Low-Emission Schedule Snapshot"
            description="Grounded in thermal inversion forecasts and household commute"
            icon={<Leaf className="w-5 h-5 text-emerald-400" />}
            rightAction={
              <button
                onClick={() => setSelectedTab('routine')}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus:outline-none focus:underline"
              >
                <span>Full Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          <div className="space-y-3">
            {routinePlan?.schedule.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-slate-900/60 border border-slate-700/60 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-emerald-400">{item.timeSlot}</span>
                    <RiskBadge level={item.outdoorRisk} size="sm" />
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-1">{item.activity}</h3>
                  <p className="text-xs text-slate-300 mt-0.5">{item.actionableTip}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-xs text-emerald-400 font-semibold block">
                    Save {item.co2SavedKg.toFixed(1)} kg CO2
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Ventilation: {item.ventilationSafe ? '✅ Permitted' : '❌ Sealed'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-emerald-950/40 border border-emerald-800/40 rounded-lg flex items-start gap-2.5">
            <Info className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-white">GenAI Rationale: </strong>
              {routinePlan?.genAiRationale || 'Personalized schedule synchronizes outdoor activity with midday solar boundary layer expansion to minimize severe particle inhalation.'}
            </p>
          </div>
        </section>

        {/* Quick IAQ Hack & DIY Corsi-Rosenthal Preview */}
        <section
          role="region"
          aria-labelledby="iaq-preview-title"
          className="bg-slate-800/60 border border-slate-700 rounded-xl p-6 shadow-md flex flex-col justify-between"
        >
          <div>
            <SectionHeader
              id="iaq-preview-title"
              title="Indoor Air Hack"
              icon={<ShieldCheck className="w-5 h-5 text-amber-400" />}
              rightAction={
                <button
                  onClick={() => setSelectedTab('iaq')}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus:outline-none focus:underline"
                >
                  <span>CADR Tool</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              }
            />

            <div className="bg-slate-900/70 border border-slate-700/80 rounded-lg p-4">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wide">
                Community Proven Hack
              </span>
              <h3 className="text-base font-bold text-white mt-1">
                The Corsi-Rosenthal Box
              </h3>
              <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                4 MERV-13 furnace filters taped to a 20-inch box fan delivers <strong>280+ CFM CADR</strong>—outperforming $500 HEPA air purifiers for less than $90.
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-300 border-t border-slate-700 pt-2 font-mono">
                <span>Est. Cost: ~$90</span>
                <span>PM2.5 Drop: ~88%</span>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Zero-resuspension damp mopping protocol</span>
              </div>
              <div className="text-xs text-slate-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Silicone exterior door sweeps block 25% draft infiltration</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setSelectedTab('iaq')}
            className="w-full mt-5 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            Calculate Room Air Changes (CADR)
          </button>
        </section>
      </div>
    </div>
  );
};
