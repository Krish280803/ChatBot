package com.chatbot.backend.controller;

import com.chatbot.backend.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AIController {

    @Autowired
    private AIService aiService;

    @PostMapping("/respond")
    public ResponseEntity<?> getAIResponse(@RequestBody Map<String, Object> request) {
        String prompt = (String) request.get("prompt");
        String modelId = (String) request.getOrDefault("modelId", "gemini-1.5-pro");
        boolean compareMode = (Boolean) request.getOrDefault("compareMode", false);
        boolean useRAG = (Boolean) request.getOrDefault("useRAG", false);

        if (!compareMode) {
            Map<String, Object> result = aiService.processQuery(prompt, modelId, null, useRAG);
            return ResponseEntity.ok(result);
        } else {
            // Run primary model query
            Map<String, Object> primaryResult = aiService.processQuery(prompt, modelId, null, useRAG);

            // Fetch secondary comparison model query
            String secondaryModelId = "claude-3-5-sonnet";
            if (modelId.equals("claude-3-5-sonnet")) {
                secondaryModelId = "gemini-1.5-pro";
            }
            Map<String, Object> secondaryResult = aiService.processQuery(prompt, secondaryModelId, null, useRAG);

            Map<String, Object> comparisons = new HashMap<>();
            comparisons.put("prompt", prompt);
            comparisons.put("primary", primaryResult);
            comparisons.put("secondary", secondaryResult);

            return ResponseEntity.ok(comparisons);
        }
    }

    /**
     * Server-Sent Events (SSE) endpoint to stream AI answers chunk-by-chunk.
     */
    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamAIResponse(
            @RequestParam String prompt,
            @RequestParam(defaultValue = "gemini-1.5-pro") String modelId,
            @RequestParam(defaultValue = "false") boolean useRAG) {
        
        SseEmitter emitter = new SseEmitter(60000L); // 1-minute timeout

        // Run SSE stream in a background thread
        CompletableFuture.runAsync(() -> {
            try {
                Map<String, Object> aiResult = aiService.processQuery(prompt, modelId, null, useRAG);
                String fullResponse = (String) aiResult.get("response");
                
                // Segment string by space boundary or newline character
                String[] chunks = fullResponse.split("(?<=\\s)|(?=\\n)");
                
                // 1. Emit metadata first (costs, latency predictions)
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("modelId", modelId);
                metadata.put("latencyMs", aiResult.get("latencyMs"));
                metadata.put("cost", aiResult.get("cost"));
                emitter.send(SseEmitter.event().name("metadata").data(metadata));
                
                // 2. Stream incremental content chunks
                for (String chunk : chunks) {
                    emitter.send(SseEmitter.event().name("chunk").data(chunk));
                    Thread.sleep(40); // Simulate token generation delay (40ms)
                }
                
                // 3. Emit termination signal
                emitter.send(SseEmitter.event().name("done").data("[DONE]"));
                emitter.complete();
            } catch (Exception e) {
                emitter.completeWithError(e);
            }
        });

        return emitter;
    }
}
