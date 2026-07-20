---
name: APEX-Mind architecture
description: Full-stack industrial AI knowledge management app for heavy-asset plants (refineries). Key architecture decisions and locations.
---

## Stack
- **Frontend**: `artifacts/apex-mind` — React + Vite, Wouter routing, Tailwind, shadcn/ui, Recharts, @xyflow/react (Knowledge Graph)
- **Backend**: `artifacts/api-server` — Express 5, Drizzle ORM + PostgreSQL, @google/generative-ai
- **DB schema**: `lib/db/src/schema/apex.ts` — single file with all 20 tables and enums
- **API spec**: `lib/api-spec/openapi.yaml` — 40 endpoints, all named component schemas (no inline objects)
- **Generated hooks**: `lib/api-client-react/src/generated/api.ts` — import from `@workspace/api-client-react`
- **Seed script**: `scripts/src/seed.ts` — run with `pnpm --filter @workspace/scripts run seed`

## AI Integration
- Gemini via `@google/generative-ai` npm package, using `GEMINI_API_KEY` secret
- Powers: chat RAG responses with citations, entity extraction, RCA generation, compliance gap justification
- Fallback: all AI endpoints have graceful fallbacks so the app works without Gemini

## DB Tables
assets, documents, document_entities, graph_nodes, graph_edges, work_orders, maintenance_records, inspections, incidents, compliance_regulations, compliance_checks, tribal_knowledge_notes, conversations, conversation_messages, citations, rca_reports, notifications, agent_trace_logs, benchmark_questions, activity_feed, users

## Pages (wouter routes)
- `/` — Dashboard Hub
- `/ingestion` — Universal Ingestion Sandbox
- `/graph` — Knowledge Graph Brain
- `/copilot` — Field Copilot (chat + RCA)
- `/compliance` — HSE Audit & Compliance Center

**Why:** Industrial hackathon demo showcasing multi-agent AI, knowledge graph, RAG with citations, RCA/risk forecasting, HSE compliance.
