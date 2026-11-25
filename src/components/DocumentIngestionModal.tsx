import React, { useState } from 'react';
import {
  FileUp,
  FileText,
  CheckCircle2,
  Sparkles,
  Layers,
  Search,
  AlertCircle,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { IngestionResult } from '../services/documentProcessor';

export const DocumentIngestionModal: React.FC = () => {
  const { ingestNewDocument, lastIngestionResult, totalIndexedDocs } = useSmogApp();

  const [docTitle, setDocTitle] = useState('');
  const [docContent, setDocContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentResult, setCurrentResult] = useState<IngestionResult | null>(lastIngestionResult);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sampleDatasets = [
    {
      title: 'CPCB Winter Thermal Inversion Advisory (Delhi-NCR)',
      content: `CENTRAL POLLUTION CONTROL BOARD (CPCB) WINTER INVERSION ADVISORY
Surface temperature in Delhi-NCR plunged to 9.2°C at 05:00 hours with near-calm wind speed (<3 km/h).
A sharp radiation inversion ceiling has developed at an altitude of 80 to 120 meters above ground level.
The Air Quality Index (AQI) has reached 412 in Anand Vihar and 398 in RK Puram, driven predominantly by PM2.5 concentrations exceeding 315 µg/m³.
Under these inversion conditions, vehicular cold-engine idling and unvented solid fuel heating emissions are trapped tightly.
Citizens are advised to avoid morning outdoor physical exercise and keep windows sealed until solar boundary layer expansion at 13:00 hours.`,
    },
    {
      title: 'School Indoor Air Quality Audit & Corsi-Rosenthal Trial',
      content: `COMMUNITY SCHOOL IAQ FIELD REPORT: CORSI-ROSENTHAL BOX TRIAL
Baseline measurements across 12 classrooms during winter smog spell indicated indoor PM2.5 levels between 180 and 220 µg/m³ with windows sealed.
Four DIY Corsi-Rosenthal boxes (4x MERV-13 filters with 20-inch box fans delivering 270 CFM CADR) were placed in classrooms 1 through 4.
After 45 minutes of continuous operation, indoor PM2.5 plunged by 84% to 28 µg/m³.
Total material expenditure per classroom was $85 USD compared to commercial quote of $520 USD per room.
Recommendation: Deploy Corsi-Rosenthal units across all elementary wings and adopt twice-daily damp microfiber cleaning.`,
    },
    {
      title: 'Urban Staggered Commute & Metro Transition Study',
      content: `SUSTAINABLE TRANSIT AND PEAK-HOUR EMISSION ANALYSIS
Study of 14,000 commuters in urban arterial corridors showed that shifting peak office work hours from 09:00 to 10:30 AM reduced cold-start traffic congestion by 38%.
Commuters switching from solo car driving to the electric metro line saved 165 grams of CO2 per passenger-kilometer and eliminated 0.04 grams of direct tailpipe PM2.5 emissions per km.
Personal exposure monitoring demonstrated a 68% decrease in inhaled fine particulate dose when commuting via air-conditioned metro coaches compared to roadside motorcycle or non-recirculating car journeys.`,
    },
  ];

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!docTitle.trim() || !docContent.trim()) {
      setErrorMsg('Please enter both a document title and text content.');
      return;
    }

    setIsProcessing(true);
    try {
      const result = await ingestNewDocument(docTitle, docContent);
      setCurrentResult(result);
      setDocTitle('');
      setDocContent('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to ingest document');
    } finally {
      setIsProcessing(false);
    }
  };

  const loadSample = (sample: { title: string; content: string }) => {
    setDocTitle(sample.title);
    setDocContent(sample.content);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      {/* Intro */}
      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileUp className="w-5 h-5 text-emerald-400" />
              Document & Air Quality Report Ingestion
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              Ingest real sensor logs, weather bulletins, or household audits. Documents are semantically analyzed, chunked, and embedded into VectorStore Float32Array space.
            </p>
          </div>
          <div className="text-xs font-mono bg-slate-900 border border-slate-700 text-emerald-400 px-3 py-1.5 rounded-lg w-fit">
            Total VectorStore Chunks: <strong>{totalIndexedDocs}</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ingestion Form */}
        <section
          role="region"
          aria-labelledby="ingestion-form-title"
          className="bg-slate-800/90 border border-slate-700 rounded-xl p-6 shadow-md space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-700 pb-3">
            <h3 id="ingestion-form-title" className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-400" />
              Ingest New Text or Report
            </h3>
            <span className="text-xs text-slate-400">Authentic NLP Chunking</span>
          </div>

          {/* Quick Sample Loaders */}
          <div>
            <span className="text-xs text-slate-400 block mb-1.5 font-semibold">
              Or load sample real-world documents:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {sampleDatasets.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadSample(s)}
                  className="text-[11px] bg-slate-900 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-md border border-slate-700 transition"
                >
                  📄 {s.title.split('(')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleIngest} className="space-y-4">
            {errorMsg && (
              <div role="alert" className="p-3 bg-rose-950/60 border border-rose-800 rounded-lg text-xs text-rose-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label htmlFor="doc-title" className="block text-xs font-semibold text-slate-300 mb-1">
                Document / Report Title
              </label>
              <input
                id="doc-title"
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g. Anand Vihar Morning AQI Log or Bedroom IAQ Audit"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label htmlFor="doc-content" className="block text-xs font-semibold text-slate-300 mb-1">
                Document Text Content (Reports, Logs, Sensor Feeds)
              </label>
              <textarea
                id="doc-content"
                rows={8}
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
                placeholder="Paste paragraph text or report details here..."
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs sm:text-sm text-white font-mono focus:outline-none focus:border-emerald-500 leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isProcessing ? 'Processing & Vectorizing...' : 'Process, Embed & Vectorize'}</span>
            </button>
          </form>
        </section>

        {/* Ingestion Feedback & Chunk Inspection */}
        <section
          role="region"
          aria-labelledby="inspection-title"
          className="bg-slate-800/90 border border-slate-700 rounded-xl p-6 shadow-md flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between border-b border-slate-700 pb-3 mb-4">
              <h3 id="inspection-title" className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Semantic Ingestion Telemetry
              </h3>
              <span className="text-xs text-slate-400">Zero-Fake Categorization</span>
            </div>

            {currentResult ? (
              <div className="space-y-4">
                <div className="bg-slate-900/80 border border-slate-700 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400 uppercase font-semibold">Analyzed Document:</span>
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                      Category: {currentResult.detectedCategory}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{currentResult.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{currentResult.summary}</p>
                </div>

                {/* Extracted Metrics */}
                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase">Detected PM2.5</span>
                    <strong className="text-rose-400 text-sm">
                      {currentResult.extractedMetrics.detectedPm25 ? `${currentResult.extractedMetrics.detectedPm25} µg/m³` : 'N/A'}
                    </strong>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px] uppercase">Generated Chunks</span>
                    <strong className="text-emerald-400 text-sm">
                      {currentResult.totalChunks} Chunks (128-dim Float32)
                    </strong>
                  </div>
                </div>

                {/* Chunks List */}
                <div>
                  <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Indexed Semantic Chunks in Memory:
                  </h5>
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {currentResult.chunks.map((chunk, idx) => (
                      <div
                        key={chunk.id}
                        className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 leading-relaxed font-mono"
                      >
                        <div className="flex justify-between text-[10px] text-slate-400 mb-1 border-b border-slate-800 pb-1">
                          <span>Chunk #{idx + 1} ({chunk.id})</span>
                          <span className="text-cyan-400">Embedding: Float32Array(128)</span>
                        </div>
                        <p className="text-slate-200 line-clamp-3">{chunk.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 space-y-3">
                <Search className="w-10 h-10 mx-auto text-slate-600" />
                <p className="text-xs max-w-sm mx-auto">
                  No custom documents ingested yet. Upload your winter air sensor logs, neighborhood air audits, or click one of the sample reports on the left to test real-time semantic chunking and RAG indexing.
                </p>
              </div>
            )}
          </div>

          {currentResult && (
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Ready for RAG Retrieval
              </span>
              <span>Available in GenAI RAG tab</span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
