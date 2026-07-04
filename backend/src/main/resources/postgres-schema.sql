-- Phase 5: Database Schema & Vector Search Initialization (PostgreSQL specific)

-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. User Accounts Table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    email VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(120) NOT NULL,
    role VARCHAR(20) DEFAULT 'USER'
);

-- 3. Conversation Sessions Table
CREATE TABLE IF NOT EXISTS conversations (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    created_at VARCHAR(100),
    active_model_id VARCHAR(100),
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Chat Messages Table
CREATE TABLE IF NOT EXISTS messages (
    id BIGSERIAL PRIMARY KEY,
    role VARCHAR(20) NOT NULL,
    content TEXT NOT NULL,
    timestamp VARCHAR(50),
    model_id VARCHAR(100),
    conversation_id BIGINT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE
);

-- 5. Document Attachments Table (Phase 8 RAG files metadata)
CREATE TABLE IF NOT EXISTS attachments (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    size_bytes BIGINT,
    type VARCHAR(100),
    url VARCHAR(255),
    message_id BIGINT NOT NULL REFERENCES messages(id) ON DELETE CASCADE
);

-- 6. Document Embeddings Table for Vector Search
CREATE TABLE IF NOT EXISTS document_embeddings (
    id BIGSERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    embedding vector(1536), -- 1536 dimensions matching standard Gemini / OpenAI models scale
    attachment_id BIGINT REFERENCES attachments(id) ON DELETE CASCADE
);

-- 7. High-Performance HNSW (Hierarchical Navigable Small World) Index for vector cosine similarity distance.
-- Cosine distance (<=>) is standard for text embeddings similarity queries.
CREATE INDEX IF NOT EXISTS document_embeddings_cosine_idx 
ON document_embeddings USING hnsw (embedding vector_cosine_ops);
