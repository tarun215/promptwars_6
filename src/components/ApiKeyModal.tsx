import React, { useState } from 'react';
import { Key, ShieldCheck, X } from 'lucide-react';
import { getAppConfig, setCustomApiKey } from '../services/config';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({ isOpen, onClose, onKeySaved }) => {
  const config = getAppConfig();
  const [apiKeyInput, setApiKeyInput] = useState<string>(config.geminiApiKey || '');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomApiKey(apiKeyInput);
    setIsSaved(true);
    onKeySaved();
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
    >
      <div className="bg-slate-800 border border-slate-700 rounded-xl max-w-lg w-full p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          aria-label="Close API configuration modal"
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
            <Key className="w-6 h-6" />
          </div>
          <div>
            <h2 id="api-modal-title" className="text-xl font-bold text-white">
              Google Gemini GenAI Configuration
            </h2>
            <p className="text-xs text-slate-400">Authentic GenAI model integration</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 mb-4 leading-relaxed">
          SmogShield AI integrates directly with the <strong>@google/generative-ai</strong> SDK. You can provide your Gemini API key below to activate live multi-turn generation. Without a key, the assistant automatically uses grounded client-side scientific RAG with WHO & atmospheric physics models.
        </p>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="gemini-key-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1">
              Gemini API Key
            </label>
            <input
              id="gemini-key-input"
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            />
            <p className="text-xs text-slate-400 mt-1">
              Keys are stored strictly in session memory or environment variables and never logged or leaked.
            </p>
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-700 text-slate-200 text-sm font-medium hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 flex items-center space-x-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isSaved ? 'Saved!' : 'Save & Activate'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
