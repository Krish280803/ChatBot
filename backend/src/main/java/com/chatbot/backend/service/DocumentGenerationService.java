package com.chatbot.backend.service;

import org.springframework.stereotype.Service;

@Service
public class DocumentGenerationService {

    /**
     * Formats conversation data into a mock tabular Excel binary stream.
     */
    public byte[] generateExcelReport(String chatTitle) {
        return ("--- EXCEL REPORT: " + chatTitle.toUpperCase() + " ---\n" +
                "Column A: Message ID, Column B: Sender, Column C: Model Name, Column D: Cost, Column E: Content\n" +
                "msg-1, user, sa, $0.00, How do I write vector indexes?\n" +
                "msg-2, assistant, gemini-1.5-pro, $0.002, Use PostgreSQL hnsw syntax.")
                .getBytes();
    }

    /**
     * Formats conversation data into a mock PDF document.
     */
    public byte[] generatePdfReport(String chatTitle) {
        return ("%PDF-1.4\n" +
                "%%Title: " + chatTitle + " Transcript\n" +
                "%%Author: Antigravity AI Engine\n" +
                "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n" +
                "2 0 obj << /Type /Pages /Kids [ 3 0 R ] /Count 1 >> endobj\n" +
                "3 0 obj << /Type /Page /Parent 2 0 R /Resources << >> /Contents 4 0 R >> endobj\n" +
                "4 0 obj << /Length 120 >> stream\n" +
                "BT /F1 12 Tf 50 700 Td (Antigravity Chat Transcript: " + chatTitle + ") Tj ET\n" +
                "endstream endobj\n" +
                "%%EOF")
                .getBytes();
    }

    /**
     * Formats conversation data into a mock PowerPoint Slides presentation.
     */
    public byte[] generateSlidesReport(String chatTitle) {
        return ("--- PRESENTATION SLIDES: " + chatTitle.toUpperCase() + " ---\n" +
                "Slide 1: Title Slide - " + chatTitle + " (Created by Antigravity)\n" +
                "Slide 2: Chat Summary & Action items\n" +
                "Slide 3: Technical Architecture Recommendation")
                .getBytes();
    }
}
