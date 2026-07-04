import { type Model } from '../types';

export const MODELS: Model[] = [
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    description: 'High intelligence, huge context window (2M tokens). Best for complex analysis.',
    iconName: 'sparkles',
    latencyMs: 380,
    costPer1kTokens: 0.007,
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    provider: 'Google',
    description: 'Extremely fast, highly cost-effective. Perfect for rapid responses.',
    iconName: 'zap',
    latencyMs: 120,
    costPer1kTokens: 0.0003,
  },
  {
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    description: 'State-of-the-art coding capabilities and logical reasoning.',
    iconName: 'terminal',
    latencyMs: 420,
    costPer1kTokens: 0.015,
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    description: 'Omni model with balanced intelligence, speed, and media capabilities.',
    iconName: 'brain',
    latencyMs: 350,
    costPer1kTokens: 0.010,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'OpenAI',
    description: 'Fast, lightweight model for everyday tasks.',
    iconName: 'cpu',
    latencyMs: 150,
    costPer1kTokens: 0.00015,
  },
  {
    id: 'llama-3-1-70b',
    name: 'Llama 3.1 70B',
    provider: 'Meta',
    description: 'Powerful open source model with high coding and reasoning skills.',
    iconName: 'code',
    latencyMs: 250,
    costPer1kTokens: 0.0008,
  }
];
