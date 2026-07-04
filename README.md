# Enterprise AI ChatBot Platform

An enterprise-grade, multi-model AI ChatBot platform featuring response comparison, context-aware vector retrieval (RAG), JWT authorization, and document exports.

## Workspace Layout

```text
ChatBot/
├── backend/             # Spring Boot 3 + Java 21 (REST API, Security, RAG)
├── frontend/            # React 19 + TypeScript + Vite (Glassmorphic & Material 3 UI)
└── README.md            # Project overview and run guides
```

## System Requirements

- **Java**: Version 21 (for backend compilation and running)
- **Node.js**: Version 18+ (for frontend development)
- **Docker**: For running PostgreSQL (with `pgvector`) and Redis services
- **Maven**: 3.9+ (or build using the included Maven wrapper)

## Technical Milestones

Our development follows a structured 15-phase path. You can find the detailed blueprint and progress tracking in the active plan artifact:
`~/.gemini/antigravity/brain/e35ff3f1-ef4c-416c-bd81-b82527695746/implementation_plan.md`
