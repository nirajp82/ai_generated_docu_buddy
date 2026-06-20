export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | string;
  content: string;
  timestamp: string;
}

export interface DocumentSession {
  id: string;
  title: string;
  sourceType: string;
  sourceUrl?: string;
  characterCount: number;
  isTruncated: boolean;
  summary?: string;
  createdAt: string;
  messages: ChatMessage[];
}

export interface UploadResponse {
  sessionId: string;
  title: string;
  sourceType: string;
  characterCount: number;
  isTruncated: boolean;
}

export interface GeneratedContent {
  content: string;
  type: string;
}

export interface HealthStatus {
  status: string;
  version: string;
  hasApiKey: boolean;
  isKeyValid: boolean;
  message?: string;
  keySource?: string;
  configFileName: string;
  configuredModel?: string;
  maskedApiKey?: string;
}

export interface SettingsStatus {
  hasApiKey: boolean;
  isKeyValid: boolean;
  message?: string;
  keySource?: string;
  configFileName: string;
  model: string;
  maskedApiKey?: string;
}

export interface ModelInfo {
  id: string;
  label: string;
  category: string;
}

export interface SaveSettingsResult {
  configured: boolean;
  isKeyValid: boolean;
  message: string;
}

export interface ConfigTemplateInfo {
  fileName: string;
  relativePath: string;
  absolutePath: string;
  template: string;
  exampleFile: string;
  getKeyUrl: string;
  instructions: string[];
  currentModel?: string;
  hasApiKey: boolean;
}

export interface AppSettings {
  apiKey: string;
  model: string;
  useCustomModel: boolean;
  customModel: string;
}

export const CUSTOM_MODEL_VALUE = '__custom__';

export const DEFAULT_MODEL = 'google/gemini-2.0-flash-exp:free';

export function resolveModel(settings: AppSettings): string {
  if (settings.useCustomModel && settings.customModel.trim())
    return settings.customModel.trim();
  return settings.model;
}

export function defaultSettings(): AppSettings {
  return {
    apiKey: '',
    model: DEFAULT_MODEL,
    useCustomModel: false,
    customModel: '',
  };
}

export function modelSelectValue(settings: AppSettings): string {
  return settings.useCustomModel ? CUSTOM_MODEL_VALUE : settings.model;
}
