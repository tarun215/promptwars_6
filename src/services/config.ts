/**
 * Configuration and Environment Variable Management.
 * Follows 12-factor app guidelines with zero hardcoded credentials.
 */

import { AppConfig } from '../types';

const SESSION_KEY_STORAGE = 'smogshield_custom_gemini_api_key';

/**
 * Retrieves application configuration, prioritizing environment variables
 * and falling back to securely stored session keys.
 */
export function getAppConfig(): AppConfig {
  const envKey = import.meta.env.VITE_GEMINI_API_KEY || '';
  const storedKey = typeof window !== 'undefined' ? window.sessionStorage.getItem(SESSION_KEY_STORAGE) || '' : '';
  const effectiveKey = envKey || storedKey;

  return {
    geminiApiKey: effectiveKey,
    isStreamingEnabled: import.meta.env.VITE_ENABLE_GENAI_STREAMING === 'true',
    selectedCity: import.meta.env.VITE_DEFAULT_CITY || 'Delhi-NCR',
    debugMode: import.meta.env.MODE === 'development',
  };
}

/**
 * Stores an API key dynamically in session storage for live testing without touching source code.
 */
export function setCustomApiKey(key: string): void {
  if (typeof window !== 'undefined') {
    if (key.trim()) {
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, key.trim());
    } else {
      window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    }
  }
}

/**
 * Checks if a valid GenAI API key is present.
 */
export function hasValidApiKey(): boolean {
  const config = getAppConfig();
  return Boolean(config.geminiApiKey && config.geminiApiKey.length > 10 && !config.geminiApiKey.includes('your_gemini_api_key'));
}
