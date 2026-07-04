package com.chatbot.backend.controller;

import com.chatbot.backend.exception.ResourceNotFoundException;
import com.chatbot.backend.model.Attachment;
import com.chatbot.backend.model.Conversation;
import com.chatbot.backend.model.Message;
import com.chatbot.backend.model.User;
import com.chatbot.backend.repository.ConversationRepository;
import com.chatbot.backend.repository.UserRepository;
import com.chatbot.backend.security.CustomUserDetails;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chats")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ChatController {

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.chatbot.backend.service.AuditLoggerService auditLoggerService;

    private User getCurrentUser() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userDetails.getId()));
    }

    @GetMapping
    public ResponseEntity<List<Conversation>> getConversations() {
        User user = getCurrentUser();
        List<Conversation> conversations = conversationRepository.findByUserOrderByIdDesc(user);
        return ResponseEntity.ok(conversations);
    }

    @PostMapping
    public ResponseEntity<Conversation> createConversation(@RequestBody Map<String, String> request) {
        User user = getCurrentUser();
        String title = request.getOrDefault("title", "New Conversation");
        String modelId = request.getOrDefault("modelId", "gemini-1.5-pro");

        Conversation conversation = new Conversation(
                title,
                new Date().toString(),
                modelId,
                user
        );

        Conversation saved = conversationRepository.save(conversation);
        auditLoggerService.logEvent(user.getEmail(), "CHAT_CREATE", "Created conversation session '" + title + "' (ID: " + saved.getId() + ")", "SUCCESS");
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteConversation(@PathVariable Long id) {
        User user = getCurrentUser();
        Conversation conversation = conversationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with id: " + id));

        if (!conversation.getUser().getId().equals(user.getId())) {
            auditLoggerService.logEvent(user.getEmail(), "CHAT_DELETE", "Unauthorized deletion attempt of conversation ID: " + id, "FAILURE");
            Map<String, String> response = new HashMap<>();
            response.put("error", "Unauthorized access to resource!");
            return new ResponseEntity<>(response, HttpStatus.FORBIDDEN);
        }

        conversationRepository.delete(conversation);
        auditLoggerService.logEvent(user.getEmail(), "CHAT_DELETE", "Deleted conversation ID: " + id, "SUCCESS");
        Map<String, String> response = new HashMap<>();
        response.put("message", "Conversation deleted successfully!");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{chatId}/messages")
    public ResponseEntity<Conversation> addMessageToConversation(
            @PathVariable Long chatId,
            @RequestBody Map<String, Object> request) {
        
        User user = getCurrentUser();
        Conversation conversation = conversationRepository.findById(chatId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with id: " + chatId));

        if (!conversation.getUser().getId().equals(user.getId())) {
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }

        String content = (String) request.get("content");
        String role = (String) request.getOrDefault("role", "user");
        String modelId = (String) request.get("modelId");

        Message message = new Message(
                role,
                content,
                new Date().toString().substring(11, 16),
                modelId
        );

        // Process attachments if present
        if (request.containsKey("attachments")) {
            List<Map<String, Object>> attList = (List<Map<String, Object>>) request.get("attachments");
            for (Map<String, Object> attMap : attList) {
                Attachment attachment = new Attachment(
                        (String) attMap.get("name"),
                        Long.valueOf(attMap.get("sizeBytes").toString()),
                        (String) attMap.get("type"),
                        (String) attMap.get("url")
                );
                message.addAttachment(attachment);
            }
        }

        conversation.addMessage(message);
        
        // Auto-update conversation title on first message
        if (conversation.getMessages().size() == 1 && "New Conversation".equals(conversation.getTitle())) {
            String title = content.substring(0, Math.min(content.length(), 24));
            if (content.length() > 24) title += "...";
            conversation.setTitle(title);
        }

        Conversation updated = conversationRepository.save(conversation);
        return ResponseEntity.ok(updated);
    }

    @Autowired
    private com.chatbot.backend.service.DocumentGenerationService documentGenerationService;

    @GetMapping("/{chatId}/export/{type}")
    public ResponseEntity<byte[]> exportConversation(
            @PathVariable Long chatId,
            @PathVariable String type) {
        
        User user = getCurrentUser();
        Conversation conversation = conversationRepository.findById(chatId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found with id: " + chatId));

        if (!conversation.getUser().getId().equals(user.getId())) {
            auditLoggerService.logEvent(user.getEmail(), "CHAT_EXPORT", "Unauthorized export attempt of conversation ID: " + chatId, "FAILURE");
            return new ResponseEntity<>(HttpStatus.FORBIDDEN);
        }

        auditLoggerService.logEvent(user.getEmail(), "CHAT_EXPORT", "Exported conversation ID " + chatId + " as type: " + type, "SUCCESS");

        byte[] report;
        String filename;
        String contentType;

        if ("excel".equalsIgnoreCase(type)) {
            report = documentGenerationService.generateExcelReport(conversation.getTitle());
            filename = "chat_" + chatId + "_report.xlsx";
            contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        } else if ("pdf".equalsIgnoreCase(type)) {
            report = documentGenerationService.generatePdfReport(conversation.getTitle());
            filename = "chat_" + chatId + "_report.pdf";
            contentType = "application/pdf";
        } else {
            report = documentGenerationService.generateSlidesReport(conversation.getTitle());
            filename = "chat_" + chatId + "_report.pptx";
            contentType = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        }

        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"" + filename + "\"")
                .header("Content-Type", contentType)
                .body(report);
    }
}
