import type {
  ChatMessage,
  ConfigTemplateInfo,
  DocumentSession,
  GeneratedContent,
  HealthStatus,
  ModelInfo,
  SaveSettingsResult,
  SettingsStatus,
  UploadResponse,
} from '../types';

class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new ApiError(body.error || body.message || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  async health(): Promise<HealthStatus> {
    return request('/api/settings/health');
  },

  async getSettings(): Promise<SettingsStatus> {
    return request('/api/settings');
  },

  async getModels(): Promise<ModelInfo[]> {
    return request('/api/settings/models');
  },

  async getConfigTemplate(): Promise<ConfigTemplateInfo> {
    return request('/api/settings/config-template');
  },

  async saveSettings(apiKey: string, model: string): Promise<SaveSettingsResult> {
    return request('/api/settings/api-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey: apiKey || undefined, model }),
    });
  },

  async saveModel(model: string): Promise<SaveSettingsResult> {
    try {
      return await request('/api/settings/model', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model }),
      });
    } catch {
      return request('/api/settings/api-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model }),
      });
    }
  },

  async listSessions(): Promise<DocumentSession[]> {
    return request('/api/documents');
  },

  async getSession(id: string): Promise<DocumentSession> {
    return request(`/api/documents/${id}`);
  },

  async uploadFile(file: File): Promise<UploadResponse> {
    const form = new FormData();
    form.append('file', file);
    return request('/api/documents/upload', { method: 'POST', body: form });
  },

  async ingestUrl(url: string): Promise<UploadResponse> {
    return request('/api/documents/url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url }),
    });
  },

  async summarizeDocument(sessionId: string): Promise<GeneratedContent> {
    return request(`/api/documents/${sessionId}/summary`, { method: 'POST' });
  },

  async sendMessage(sessionId: string, message: string): Promise<ChatMessage> {
    return request('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, message }),
    });
  },

  async summarizeChat(sessionId: string): Promise<GeneratedContent> {
    return request('/api/chat/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
  },

  async generateFaq(sessionId: string): Promise<GeneratedContent> {
    return request('/api/chat/faq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    });
  },

  async deleteSession(id: string): Promise<void> {
    return request(`/api/documents/${id}`, { method: 'DELETE' });
  },
};

export { ApiError };
