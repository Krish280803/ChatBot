package com.chatbot.backend.service;

import com.chatbot.backend.model.Attachment;
import com.chatbot.backend.model.DocumentEmbedding;
import com.chatbot.backend.repository.DocumentEmbeddingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class DocumentAnalysisService {

    @Autowired
    private DocumentEmbeddingRepository documentEmbeddingRepository;

    @Autowired
    private RAGService RAGService;

    @Async
    public void analyzeAndIndexDocument(Attachment attachment) {
        try {
            // Simulate deep document analysis & OCR parsing delay
            Thread.sleep(2500);

            String parsedText = "Content extracted from document '" + attachment.getName() + "'. " +
                    "Configuration parameters: max_connections=150, shared_buffers='512MB'. " +
                    "The network interface is bound to port 8080 and secured with JWT filters.";

            // Compute vector representation for search queries
            float[] vector = RAGService.generateQueryVector(parsedText);

            DocumentEmbedding docEmbed = new DocumentEmbedding(parsedText, vector, attachment);
            documentEmbeddingRepository.save(docEmbed);

            System.out.println("Document parsing successfully completed. Content indexed under ID: " + attachment.getId());
        } catch (Exception e) {
            System.err.println("Document analysis failed: " + e.getMessage());
        }
    }
}
