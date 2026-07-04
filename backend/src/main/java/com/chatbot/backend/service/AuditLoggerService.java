package com.chatbot.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileWriter;
import java.io.PrintWriter;
import java.time.LocalDateTime;

@Service
public class AuditLoggerService {

    private static final Logger logger = LoggerFactory.getLogger(AuditLoggerService.class);
    private static final String AUDIT_LOG_FILE = "target/logs/audit.log";

    /**
     * Record a system audit entry with structured metadata.
     */
    public void logEvent(String username, String action, String details, String status) {
        String logEntry = String.format("[%s] USER: %s | ACTION: %s | STATUS: %s | DETAILS: %s", 
                LocalDateTime.now(), username, action, status, details);
        
        // Output to application server logs
        logger.info("AUDIT_EVENT: {}", logEntry);

        // Append to dedicated secure file
        try {
            File logFolder = new File("target/logs");
            if (!logFolder.exists()) {
                logFolder.mkdirs();
            }
            try (PrintWriter writer = new PrintWriter(new FileWriter(AUDIT_LOG_FILE, true))) {
                writer.println(logEntry);
            }
        } catch (Exception e) {
            logger.error("Audit log persistence failed: {}", e.getMessage());
        }
    }
}
