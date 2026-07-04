import { type Model } from '../types';
import { getMockAIResponse } from './mockResponse';

const API_BASE_URL = 'http://localhost:8080/api';

/**
 * Perform a quick ping to see if the Spring Boot backend server is reachable.
 */
export async function checkBackendOnline(): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 800); // 800ms threshold
    const res = await fetch(`${API_BASE_URL}/models`, { 
      method: 'GET', 
      signal: controller.signal 
    });
    clearTimeout(timeoutId);
    return res.ok;
  } catch (e) {
    return false;
  }
}

/**
 * Retrieve models from the Spring Boot API, falling back to local defaults if offline.
 */
export async function getModels(): Promise<Model[]> {
  try {
    const isOnline = await checkBackendOnline();
    if (!isOnline) throw new Error('Backend is offline. Using local models.');
    
    const res = await fetch(`${API_BASE_URL}/models`);
    if (!res.ok) throw new Error('API error');
    
    const data = await res.json();
    return data.map((d: any) => ({
      id: d.id,
      name: d.name,
      provider: d.provider as 'Google' | 'OpenAI' | 'Anthropic' | 'Meta' | 'Ollama',
      description: `Inference latency: ${d.latencyMs}ms. Estimated token price: $${d.costPer1kTokens}/1k tokens.`,
      iconName: d.iconName,
      latencyMs: d.latencyMs,
      costPer1kTokens: d.costPer1kTokens,
    }));
  } catch (e) {
    console.log(e);
    // Offline / Fallback models list
    return [
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', description: 'Google flagship model for general task execution, deep reasoning, and media processing.', iconName: 'sparkles', latencyMs: 1200, costPer1kTokens: 0.007 },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', description: 'High-speed model optimized for real-time applications and rapid conversational interfaces.', iconName: 'zap', latencyMs: 450, costPer1kTokens: 0.0003 },
      { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', description: 'Anthropic state-of-the-art model offering exceptional coding, logic, and analytical skills.', iconName: 'brain', latencyMs: 1600, costPer1kTokens: 0.015 },
      { id: 'gpt-4o', name: 'GPT-4o Omniverse', provider: 'OpenAI', description: 'OpenAI high-performance multi-modal engine for complex tasks, integrations, and calculations.', iconName: 'cpu', latencyMs: 950, costPer1kTokens: 0.005 },
      { id: 'llama-3-1-70b', name: 'Llama 3.1 70B', provider: 'Meta', description: 'Meta high-capacity open model, ideal for hosting, code generation, and general utilities.', iconName: 'terminal', latencyMs: 800, costPer1kTokens: 0.0006 }
    ];
  }
}

/**
 * Subscribes to Server-Sent Events (SSE) from the backend to stream AI responses.
 * Fails over automatically to local simulation if the backend is unreachable.
 * 
 * Returns a cancel function to terminate the stream.
 */
export function streamAIResponse(
  prompt: string,
  model: Model,
  useRAG: boolean,
  onChunk: (chunk: string) => void,
  onMetadata: (meta: { latencyMs: number; cost: number }) => void,
  onDone: (fullText: string) => void,
  onError: (err: any) => void
): () => void {
  let isCancelled = false;
  let activeEventSource: EventSource | null = null;
  let activeInterval: any = null;

  const runLocalFallback = () => {
    if (isCancelled) return;
    const mockFullText = getMockAIResponse(prompt, model);
    const chunks = mockFullText.split(/(?<=\s)|(?=\n)/);
    let index = 0;
    let accumulated = '';

    onMetadata({
      latencyMs: model.latencyMs,
      cost: (mockFullText.length / 4000) * model.costPer1kTokens
    });

    activeInterval = setInterval(() => {
      if (isCancelled) {
        if (activeInterval) clearInterval(activeInterval);
        return;
      }
      if (index >= chunks.length) {
        if (activeInterval) clearInterval(activeInterval);
        onDone(accumulated);
        return;
      }
      const chunk = chunks[index];
      accumulated += chunk;
      onChunk(chunk);
      index++;
    }, 35); // 35ms simulated token delay
  };

  checkBackendOnline().then(isOnline => {
    if (isCancelled) return;
    if (!isOnline) {
      runLocalFallback();
      return;
    }

    try {
      const url = `${API_BASE_URL}/ai/stream?prompt=${encodeURIComponent(prompt)}&modelId=${model.id}&useRAG=${useRAG}`;
      activeEventSource = new EventSource(url);
      let accumulated = '';

      activeEventSource.addEventListener('metadata', (event: any) => {
        if (isCancelled) return;
        try {
          const meta = JSON.parse(event.data);
          onMetadata({
            latencyMs: meta.latencyMs,
            cost: meta.cost
          });
        } catch (err) {
          console.error("Failed to parse metadata", err);
        }
      });

      activeEventSource.addEventListener('chunk', (event: any) => {
        if (isCancelled) return;
        const chunk = event.data;
        accumulated += chunk;
        onChunk(chunk);
      });

      activeEventSource.addEventListener('done', () => {
        if (isCancelled) return;
        if (activeEventSource) activeEventSource.close();
        onDone(accumulated);
      });

      activeEventSource.onerror = (err) => {
        if (isCancelled) return;
        if (activeEventSource) activeEventSource.close();
        console.warn("SSE connection interrupted, failing over to local simulation.", err);
        onError(err);
        runLocalFallback();
      };
    } catch (e) {
      console.warn("Failed to create EventSource, failing over to local simulation.", e);
      onError(e);
      runLocalFallback();
    }
  }).catch(err => {
    console.error("Ping error, failing over to local simulation.", err);
    onError(err);
    if (!isCancelled) runLocalFallback();
  });

  // Return cancel cleanup function
  return () => {
    isCancelled = true;
    if (activeEventSource) {
      activeEventSource.close();
    }
    if (activeInterval) {
      clearInterval(activeInterval);
    }
  };
}
