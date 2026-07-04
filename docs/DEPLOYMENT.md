# Antigravity ChatBot Deployment Guide

Welcome to the operations and deployment manual for the Antigravity Enterprise AI ChatBot. This document outlines structural details, local setups, container deployment, and system testing.

---

## 🏗️ System Architecture

```mermaid
graph TD
    Client[React SPA Frontend] -->|REST / SSE Streaming| WebServer[NGINX Proxy Router]
    WebServer -->|Port 80| Backend[Spring Boot 3 REST API]
    Backend -->|Database Vectors| DB[PostgreSQL + pgvector]
    Backend -->|Token Buckets / Sessions| Cache[Redis Cache]
```

---

## 🛠️ Local Development Setup

### 1. Requirements
*   **Java**: JDK 21 (Corretto or Eclipse Temurin recommended)
*   **Node.js**: Node v20+ with NPM
*   **Docker**: Docker Desktop (for orchestrating PostgreSQL & Redis)

### 2. Backend Bootup (Local Dev)
By default, the backend boots up configured for a frictionless in-memory **H2 Database** profile with auto-generated schemas:
```bash
cd backend
./mvnw clean compile
./mvnw spring-boot:run
```
*   **H2 Database Console**: Accessible at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:chatbotdb`, Username: `sa`, password empty).
*   **Swagger API Documentation**: Interactive OpenAPI Swagger-UI is available at `http://localhost:8080/swagger-ui.html`.

### 3. Frontend Bootup
Run the local Vite dev server in the frontend folder:
```bash
cd frontend
npm install
npm run dev
```
*   **Local Web Server**: Accessible at `http://localhost:5173`.
*   **Adaptive Fallback**: The client automatically checks if the Spring Boot server is online (pinging port 8080). If offline, it gracefully switches to local simulation so design structures remain completely interactive!

---

## 🐳 Docker Production Deployment

To run the entire secure stack in a production-like environment with persistent **PostgreSQL pgvector** and **Redis** cache containers:

### 1. Build and Launch Containers
In the root directory containing `docker-compose.yml`, execute:
```bash
docker-compose up --build -d
```

This starts:
1.  `chatbot-postgres` (Port 5432): Enabled with the `vector` extension.
2.  `chatbot-redis` (Port 6379): Keeps active rate limiting buckets.
3.  `chatbot-backend` (Port 8080): JVM Spring Boot application connected to postgres & redis.
4.  `chatbot-frontend` (Port 80): NGINX serving static files and proxying `/api` requests.

### 2. View Active Portals
*   **Frontend Chat Interface**: `http://localhost/`
*   **Backend OpenAPI Swagger Docs**: `http://localhost/swagger-ui.html`

---

## 🔒 Security Operations

### 1. Database Column Encryption
All message logs are encrypted inside PostgreSQL using a transparent **AES-128** JPA Attribute Converter (`ContentEncryptor.java`). Database administrators only see base64 encrypted payloads; the application decrypts content automatically when loaded.

### 2. Auditing Logs
Centralized audit logs are written to the server's filesystem:
*   **Location**: `target/logs/audit.log`
*   **Events Captured**: Registrations, successful/failed logins, chat thread creations, downloads/exports, and file uploads.
*   **Auditor API Route**: `/api/admin/audit-logs` (Accessible only by users authenticated with `ROLE_ADMIN` or `ROLE_AUDITOR`).
