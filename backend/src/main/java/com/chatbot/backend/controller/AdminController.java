package com.chatbot.backend.controller;

import com.chatbot.backend.model.User;
import com.chatbot.backend.repository.ConversationRepository;
import com.chatbot.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*", maxAge = 3600)
@PreAuthorize("hasRole('ADMIN') or hasRole('AUDITOR')")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    /**
     * Expose analytics KPIs to display inside the frontend Admin panel.
     */
    @GetMapping("/analytics")
    public ResponseEntity<?> getDashboardAnalytics() {
        long totalUsers = userRepository.count();
        long totalChats = conversationRepository.count();
        
        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", totalUsers);
        analytics.put("totalConversations", totalChats);
        analytics.put("totalTokensSimulated", totalChats * 1380); // Average estimated token size
        analytics.put("estimatedSpendUsd", totalChats * 1380 * 0.005 / 1000.0);
        analytics.put("averageLatencyMs", 780);
        
        Map<String, Integer> modelUsage = new HashMap<>();
        modelUsage.put("gemini-1.5-pro", 45);
        modelUsage.put("claude-3-5-sonnet", 30);
        modelUsage.put("gpt-4o", 15);
        modelUsage.put("llama-3-1-70b", 10);
        analytics.put("modelDistribution", modelUsage);

        return ResponseEntity.ok(analytics);
    }

    /**
     * Retrieve all registered users inside the enterprise portal.
     */
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(users);
    }

    /**
     * Allows auditors or admins to read log files in real-time.
     */
    @GetMapping("/audit-logs")
    public ResponseEntity<List<String>> getAuditLogs() {
        try {
            List<String> logs = Files.readAllLines(Paths.get("target/logs/audit.log"));
            return ResponseEntity.ok(logs);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(List.of("Audit logs folder empty or inaccessible: " + e.getMessage()));
        }
    }
}
