package com.chatbot.backend.service;

import com.chatbot.backend.model.Conversation;
import com.chatbot.backend.model.Message;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatMemoryService {

    private static final int DEFAULT_MEMORY_LIMIT = 10;

    /**
     * Extracts and formats the last N messages of a conversation to feed into the prompt context.
     */
    public String getFormattedHistory(Conversation conversation, int limit) {
        List<Message> messages = conversation.getMessages();
        if (messages == null || messages.isEmpty()) {
            return "";
        }

        // Fetch last N messages
        int start = Math.max(0, messages.size() - limit);
        List<Message> recentMessages = messages.subList(start, messages.size());

        return recentMessages.stream()
                .map(msg -> String.format("[%s] (%s): %s", 
                        msg.getRole().toUpperCase(), 
                        msg.getModelId() != null ? msg.getModelId() : "User", 
                        msg.getContent()))
                .collect(Collectors.joining("\n"));
    }

    public String getFormattedHistory(Conversation conversation) {
        return getFormattedHistory(conversation, DEFAULT_MEMORY_LIMIT);
    }
}
