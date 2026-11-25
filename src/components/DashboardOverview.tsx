import React from 'react';
import {
  AlertTriangle,
  Flame,
  Activity,
  Droplets,
  Thermometer,
  ShieldCheck,
  Leaf,
  Users,
  ArrowRight,
  TrendingDown,
  Info,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';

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

      {/* Grid: AQI Metrics & Real-Time Air Composition */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* AQI & PM2.5 Card */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Air Quality Index</span>
            <Activity className="w-4 h-4 text-rose-400" aria-hidden="true" />
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-extrabold text-white">{airQuality.aqi}</span>
            <span className="text-xs font-bold text-rose-400 uppercase tracking-wide">
              {airQuality.category}
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-300 border-t border-slate-700/60 pt-2 flex justify-between">
            <span>PM2.5: <strong className="text-white">{airQuality.pm25} µg/m³</strong></span>
            <span className="text-rose-400 font-medium">{(airQuality.pm25 / 15).toFixed(0)}x WHO limit</span>
          </div>
        </div>

        {/* Secondary Pollutants & Weather */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Atmospheric State</span>
            <Thermometer className="w-4 h-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="flex items-baseline space-x-3">
            <span className="text-3xl font-extrabold text-white">{airQuality.temperatureC}°C</span>
            <span className="text-xs text-slate-300 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-blue-400" /> {airQuality.humidityPercent}% RH
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-300 border-t border-slate-700/60 pt-2 flex justify-between">
            <span>PM10: <strong className="text-white">{airQuality.pm10} µg/m³</strong></span>
            <span>NO2: <strong className="text-white">{airQuality.no2} ppb</strong></span>
          </div>
        </div>

        {/* Family Shield Status */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Household Protection</span>
            <Users className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="text-sm font-semibold text-white">
            {profile.name} ({profile.householdSize} members)
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {profile.vulnerableMembers.map((v, i) => (
              <span key={i} className="text-[11px] bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 px-2 py-0.5 rounded">
                🛡️ {v.replace('_', ' ')}
              </span>
            ))}
          </div>
          <div className="mt-3 text-xs text-slate-400 border-t border-slate-700/60 pt-2">
            Indoor Purifier: <strong className="text-emerald-400">{profile.hasAirPurifier ? profile.purifierType.replace(/_/g, ' ') : 'None'}</strong>
          </div>
        </div>

        {/* Direct Impact Summary */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <span>Routine Impact Avoidance</span>
            <TrendingDown className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">
            +{routinePlan?.healthRiskIndexReductionPercent ?? 74}%
          </div>
          <p className="text-xs text-slate-300 mt-1">Health risk drop via coordinated routine</p>
          <div className="mt-3 text-xs text-slate-300 border-t border-slate-700/60 pt-2 flex justify-between">
            <span>Inhaled PM2.5 Cut: <strong className="text-emerald-300">{routinePlan?.totalPm25AvoidedMicrograms ?? 310} µg</strong></span>
            <span>CO2: <strong className="text-emerald-300">{routinePlan?.totalCo2SavedKg ?? 4.2} kg</strong></span>
          </div>
        </div>
      </div>

      {/* Action Plan & Quick Navigation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Emission Daily Routine Snapshot */}
        <section
          role="region"
          aria-labelledby="routine-snapshot-title"
          className="lg:col-span-2 bg-slate-800/60 border border-slate-700 rounded-xl p-6 shadow-md"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 id="routine-snapshot-title" className="text-lg font-bold text-white flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-400" />
                Personalized Low-Emission Schedule Snapshot
              </h2>
              <p className="text-xs text-slate-400">
                Grounded in thermal inversion forecasts and household commute
              </p>
            </div>
            <button
              onClick={() => setSelectedTab('routine')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus:outline-none focus:underline"
            >
              <span>Full Schedule</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {routinePlan?.schedule.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="bg-slate-900/60 border border-slate-700/60 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-emerald-400">{item.timeSlot}</span>
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      item.outdoorRisk === 'extreme' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                      item.outdoorRisk === 'high' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}>
                      {item.outdoorRisk} risk
                    </span>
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
            <div className="flex items-center justify-between mb-4">
              <h2 id="iaq-preview-title" className="text-lg font-bold text-white flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                Indoor Air Hack
              </h2>
              <button
                onClick={() => setSelectedTab('iaq')}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 focus:outline-none focus:underline"
              >
                <span>CADR Tool</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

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
