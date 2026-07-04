package com.chatbot.backend.service;

import org.springframework.stereotype.Service;

@Service
public class PromptTemplateManager {

    private static final String DEFAULT_SYSTEM_INSTRUCTION = 
        "You are Antigravity, an advanced enterprise AI assistant. " +
        "Provide clear, accurate, and professional markdown responses. " +
        "Ensure all code snippets are clean, copy-ready, and specify their programming language.";

    private static final String RAG_SYSTEM_INSTRUCTION_TEMPLATE = 
        "You are Antigravity, an advanced enterprise AI assistant.\n" +
        "Answer the user query using ONLY the provided verified context documents below.\n" +
        "If the answer cannot be determined from the context, state that you do not have sufficient information.\n\n" +
        "=== VERIFIED CONTEXT DOCUMENTS ===\n" +
        "%s\n" +
        "=================================\n";

    public String getDefaultSystemInstruction() {
        return DEFAULT_SYSTEM_INSTRUCTION;
    }

    public String formatRagPrompt(String userQuery, String mergedContext) {
        String systemPart = String.format(RAG_SYSTEM_INSTRUCTION_TEMPLATE, mergedContext);
        return systemPart + "\nUser Query: " + userQuery + "\nAnswer:";
    }
}
