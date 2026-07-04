export interface Model {
  id: string;
  name: string;
  provider: 'Google' | 'OpenAI' | 'Anthropic' | 'Meta' | 'Ollama';
  description: string;
  iconName: string;
  latencyMs: number;
  costPer1kTokens: number;
}

export interface Attachment {
  id: string;
  name: string;
  sizeBytes: number;
  type: string;
  url: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  modelId?: string; // Which model generated it (for responses)
  attachments?: Attachment[];
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: string;
  activeModelId: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'AUDITOR';
  avatarUrl: string;
}
