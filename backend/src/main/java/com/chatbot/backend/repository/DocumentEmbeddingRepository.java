package com.chatbot.backend.repository;

import com.chatbot.backend.model.DocumentEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentEmbeddingRepository extends JpaRepository<DocumentEmbedding, Long> {

    @Query(value = "SELECT * FROM document_embeddings " +
                   "ORDER BY embedding <=> cast(?1 as vector) " +
                   "LIMIT ?2", nativeQuery = true)
    List<DocumentEmbedding> findSimilarDocuments(float[] queryVector, int limit);
}
