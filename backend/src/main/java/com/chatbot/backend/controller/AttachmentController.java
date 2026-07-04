package com.chatbot.backend.controller;

import com.chatbot.backend.model.Attachment;
import com.chatbot.backend.repository.AttachmentRepository;
import com.chatbot.backend.service.DocumentAnalysisService;
import com.chatbot.backend.service.AudioTranscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/attachments")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AttachmentController {

    @Autowired
    private AttachmentRepository attachmentRepository;

    @Autowired
    private DocumentAnalysisService documentAnalysisService;

    private static final String UPLOAD_DIR = "target/uploads";

    @PostMapping("/upload")
    public ResponseEntity<?> uploadAttachment(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Uploaded file is empty");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            // Ensure upload folder exists
            File uploadFolder = new File(UPLOAD_DIR);
            if (!uploadFolder.exists()) {
                uploadFolder.mkdirs();
            }

            // Save file locally with unique uuid prefix
            String uniqueName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path path = Paths.get(UPLOAD_DIR, uniqueName);
            Files.write(path, file.getBytes());

            // Build Attachment Entity
            Attachment attachment = new Attachment(
                    file.getOriginalFilename(),
                    file.getSize(),
                    file.getContentType(),
                    "/uploads/" + uniqueName
            );

            // Save attachment record
            Attachment saved = attachmentRepository.save(attachment);

            // Asynchronously analyze and index in RAG database
            documentAnalysisService.analyzeAndIndexDocument(saved);

            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Failed to upload file: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }

    @Autowired
    private AudioTranscriptionService audioTranscriptionService;

    @PostMapping("/transcribe")
    public ResponseEntity<?> transcribeVoice(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Uploaded audio file is empty");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            String text = audioTranscriptionService.transcribeAudio(file);
            Map<String, String> response = new HashMap<>();
            response.put("text", text);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Transcription failed: " + e.getMessage());
            return ResponseEntity.internalServerError().body(response);
        }
    }
}
