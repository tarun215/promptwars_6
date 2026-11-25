import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  BookOpen,
  Info,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useSmogApp } from '../context/SmogAppContext';
import { validateUserInput } from '../services/security';

export const RagChatInterface: React.FC = () => {
  const { chatMessages, sendChatMessage, isAiGenerating, isRemoteAiActive } = useSmogApp();
  const [inputText, setInputText] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isAiGenerating]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const validation = validateUserInput(inputText);
    if (!validation.isValid) {
      setValidationError(validation.error || 'Please enter a valid question.');
      return;
    }

    const text = inputText;
    setInputText('');
    await sendChatMessage(text);
  };

  const samplePrompts = [
    'How do I size a DIY Corsi-Rosenthal box for a 35 m² bedroom?',
    'When is it safe to open windows during a severe winter inversion?',
    'What commute mode cuts the most daily PM2.5 inhalation for a 15 km trip?',
    'How do I protect an asthmatic child during AQI > 350?',
  ];

  return (
    <div className="flex flex-col h-[750px] bg-slate-800/80 border border-slate-700 rounded-xl overflow-hidden shadow-lg">
      {/* Header */}
      <div className="p-4 border-b border-slate-700/80 bg-slate-900/60 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-emerald-600/20 text-emerald-400 rounded-lg">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Authentic GenAI RAG Smog Assistant
              <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                isRemoteAiActive
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                  : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
              }`}>
                {isRemoteAiActive ? 'Gemini 1.5 Flash' : 'Scientific RAG Engine'}
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Grounded in WHO air quality thresholds, boundary-layer physics, and CADR engineering
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-400 flex items-center gap-1.5 hidden sm:flex">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>PII Scrubbed & Encrypted</span>
        </div>
      </div>

      {/* Messages Stream */}
      <div
        role="log"
        aria-live="polite"
        aria-label="Conversation history with SmogShield AI"
        className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4"
      >
        {chatMessages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  isUser ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-emerald-400 border border-slate-600'
                }`}
                aria-hidden="true"
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  isUser
                    ? 'bg-emerald-600 text-white font-medium shadow-sm'
                    : 'bg-slate-900/90 text-slate-200 border border-slate-700/80 shadow-md'
                }`}
              >
                {/* Render sanitized HTML for assistant or text for user */}
                {isUser ? (
                  <p>{msg.content}</p>
                ) : (
                  <div
                    className="prose prose-invert prose-xs max-w-none space-y-2"
                    dangerouslySetInnerHTML={{ __html: msg.content }}
                  />
                )}

                {/* Grounding Source Citations */}
                {!isUser && msg.groundingSources && msg.groundingSources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-800 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1 font-semibold text-slate-300 mb-1">
                      <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                      <span>RAG Grounding Citations:</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.groundingSources.map((source, i) => (
                        <span
                          key={i}
                          className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700 font-mono text-[10px]"
                        >
                          {source}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isAiGenerating && (
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 rounded-full bg-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-slate-900/80 border border-slate-700 rounded-2xl p-4 text-xs text-slate-300 flex items-center space-x-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
              <span>Querying VectorStore and synthesizing scientific air recommendation...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      <div className="px-4 py-2 bg-slate-900/40 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none">
        <span className="text-[10px] uppercase font-bold text-slate-400 whitespace-nowrap">
          Suggested:
        </span>
        {samplePrompts.map((prompt, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => sendChatMessage(prompt)}
            disabled={isAiGenerating}
            className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-full border border-slate-700 whitespace-nowrap transition disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-900/90 border-t border-slate-700/80">
        {validationError && (
          <div role="alert" className="mb-2 text-xs text-rose-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5" />
            <span>{validationError}</span>
          </div>
        )}
        <div className="flex items-center space-x-2">
          <label htmlFor="rag-chat-input" className="sr-only">
            Ask SmogShield AI a question
          </label>
          <input
            id="rag-chat-input"
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about indoor air hacks, winter commute alternatives, CADR, or smog health risks..."
            disabled={isAiGenerating}
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={isAiGenerating || !inputText.trim()}
            aria-label="Send question to GenAI Assistant"
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-lg text-xs sm:text-sm font-semibold transition flex items-center space-x-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </form>
    </div>
  );
};
