package com.chatbot.backend.service;

import com.chatbot.backend.model.ModelDetail;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class ModelService {

    /**
     * Retrieves models list. Caches response in Redis under 'modelsCache'.
     */
    @Cacheable(value = "modelsCache")
    public List<ModelDetail> getModels() {
        // Introduce small mock lag to prove caching is functional
        try {
            Thread.sleep(150);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        
        List<ModelDetail> models = new ArrayList<>();
        models.add(new ModelDetail("gemini-1.5-pro", "Gemini 1.5 Pro", "Google", 1200, 0.007, "sparkles"));
        models.add(new ModelDetail("gemini-1.5-flash", "Gemini 1.5 Flash", "Google", 450, 0.0003, "zap"));
        models.add(new ModelDetail("claude-3-5-sonnet", "Claude 3.5 Sonnet", "Anthropic", 1600, 0.015, "brain"));
        models.add(new ModelDetail("gpt-4o", "GPT-4o Omniverse", "OpenAI", 950, 0.005, "cpu"));
        models.add(new ModelDetail("llama-3-1-70b", "Llama 3.1 70B", "Meta", 800, 0.0006, "terminal"));
        return models;
    }
}
