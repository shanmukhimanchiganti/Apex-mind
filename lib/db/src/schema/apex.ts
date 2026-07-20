import {
  pgTable,
  text,
  numeric,
  boolean,
  timestamp,
  integer,
  pgEnum,
  uuid,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// ─── Enums ────────────────────────────────────────────────────────────────────
export const assetStatusEnum = pgEnum("asset_status", [
  "Normal",
  "Warning",
  "Critical",
]);
export const docTypeEnum = pgEnum("doc_type", [
  "PID",
  "Manual",
  "RegulationStandard",
  "MaintenanceLog",
  "WorkOrder",
]);
export const entityTypeEnum = pgEnum("entity_type", [
  "Equipment",
  "Parameter",
  "Regulation",
]);
export const nodeGroupEnum = pgEnum("node_group", [
  "equipment",
  "document",
  "regulation",
  "history",
]);
export const workOrderStatusEnum = pgEnum("work_order_status", [
  "open",
  "closed",
]);
export const inspectionResultEnum = pgEnum("inspection_result", [
  "Pass",
  "Fail",
]);
export const severityEnum = pgEnum("severity", [
  "low",
  "medium",
  "high",
  "critical",
]);
export const complianceStatusEnum = pgEnum("compliance_status", [
  "Pass",
  "Gap",
]);
export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "compliance_gap",
  "risk_alert",
  "extraction_review",
]);
export const riskTrendEnum = pgEnum("risk_trend", [
  "improving",
  "stable",
  "worsening",
]);
export const activityTypeEnum = pgEnum("activity_type", [
  "tribal_knowledge",
  "compliance_gap",
  "risk_alert",
  "extraction_complete",
  "work_order",
]);
export const userRoleEnum = pgEnum("user_role", [
  "technician",
  "engineer",
  "auditor",
  "admin",
]);

// ─── Users ────────────────────────────────────────────────────────────────────
export const usersTable = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: userRoleEnum("role").notNull().default("technician"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Assets ───────────────────────────────────────────────────────────────────
export const assetsTable = pgTable("assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  tag: text("tag").notNull().unique(),
  name: text("name").notNull(),
  unitLocation: text("unit_location").notNull(),
  status: assetStatusEnum("status").notNull().default("Normal"),
  currentTemp: numeric("current_temp").notNull().default("0"),
  currentVibration: numeric("current_vibration").notNull().default("0"),
  currentFlow: numeric("current_flow").notNull().default("0"),
  maxFlow: numeric("max_flow").notNull().default("0"),
  riskScore: numeric("risk_score").notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Documents ────────────────────────────────────────────────────────────────
export const documentsTable = pgTable("documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  filename: text("filename").notNull(),
  docType: docTypeEnum("doc_type").notNull(),
  storagePath: text("storage_path").notNull().default(""),
  ocrConfidence: numeric("ocr_confidence").notNull().default("0.9"),
  rawText: text("raw_text").notNull().default(""),
  uploadedBy: uuid("uploaded_by").references(() => usersTable.id),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

export const documentEntitiesTable = pgTable("document_entities", {
  id: uuid("id").defaultRandom().primaryKey(),
  documentId: uuid("document_id")
    .notNull()
    .references(() => documentsTable.id),
  entityType: entityTypeEnum("entity_type").notNull(),
  label: text("label").notNull(),
  bboxTop: numeric("bbox_top").notNull().default("10"),
  bboxLeft: numeric("bbox_left").notNull().default("10"),
  bboxW: numeric("bbox_w").notNull().default("20"),
  bboxH: numeric("bbox_h").notNull().default("5"),
  confidence: numeric("confidence").notNull().default("0.9"),
});

// ─── Graph ────────────────────────────────────────────────────────────────────
export const graphNodesTable = pgTable("graph_nodes", {
  id: text("id").primaryKey(),
  group: nodeGroupEnum("group").notNull(),
  label: text("label").notNull(),
  positionTop: numeric("position_top").notNull().default("100"),
  positionLeft: numeric("position_left").notNull().default("100"),
  verified: boolean("verified").notNull().default(false),
});

export const graphEdgesTable = pgTable("graph_edges", {
  id: uuid("id").defaultRandom().primaryKey(),
  sourceNodeId: text("source_node_id")
    .notNull()
    .references(() => graphNodesTable.id),
  targetNodeId: text("target_node_id")
    .notNull()
    .references(() => graphNodesTable.id),
  relationType: text("relation_type").notNull(),
  verified: boolean("verified").notNull().default(false),
  verifiedBy: uuid("verified_by").references(() => usersTable.id),
});

// ─── Work Orders & Maintenance ────────────────────────────────────────────────
export const workOrdersTable = pgTable("work_orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  author: text("author").notNull(),
  description: text("description").notNull(),
  status: workOrderStatusEnum("status").notNull().default("open"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const maintenanceRecordsTable = pgTable("maintenance_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  recordDate: text("record_date").notNull(),
  activity: text("activity").notNull(),
  technician: text("technician").notNull(),
});

export const inspectionsTable = pgTable("inspections", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  inspectionDate: text("inspection_date").notNull(),
  inspector: text("inspector").notNull(),
  result: inspectionResultEnum("result").notNull(),
  notes: text("notes").notNull().default(""),
});

export const incidentsTable = pgTable("incidents", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  description: text("description").notNull(),
  severity: severityEnum("severity").notNull(),
  occurredAt: timestamp("occurred_at").defaultNow().notNull(),
});

// ─── Compliance ───────────────────────────────────────────────────────────────
export const complianceRegulationsTable = pgTable("compliance_regulations", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: text("code").notNull().unique(),
  clause: text("clause").notNull(),
  thresholdParam: text("threshold_param").notNull(),
  thresholdValue: numeric("threshold_value").notNull(),
  intervalDays: integer("interval_days"),
  governingBody: text("governing_body").notNull(),
});

export const complianceChecksTable = pgTable("compliance_checks", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  regulationId: uuid("regulation_id")
    .notNull()
    .references(() => complianceRegulationsTable.id),
  status: complianceStatusEnum("status").notNull(),
  gapJustification: text("gap_justification"),
  evaluatedAt: timestamp("evaluated_at").defaultNow().notNull(),
});

// ─── Tribal Knowledge ─────────────────────────────────────────────────────────
export const tribalKnowledgeNotesTable = pgTable("tribal_knowledge_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  authorId: uuid("author_id").references(() => usersTable.id),
  authorName: text("author_name").notNull(),
  noteText: text("note_text").notNull(),
  autoLinkedEntities: jsonb("auto_linked_entities")
    .notNull()
    .$type<string[]>()
    .default([]),
  graphNodeId: text("graph_node_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Conversations & Chat ─────────────────────────────────────────────────────
export const conversationsTable = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => usersTable.id),
  startedAt: timestamp("started_at").defaultNow().notNull(),
});

export const conversationMessagesTable = pgTable("conversation_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id")
    .notNull()
    .references(() => conversationsTable.id),
  role: messageRoleEnum("role").notNull(),
  content: text("content").notNull(),
  agentUsed: text("agent_used"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const citationsTable = pgTable("citations", {
  id: uuid("id").defaultRandom().primaryKey(),
  messageId: uuid("message_id")
    .notNull()
    .references(() => conversationMessagesTable.id),
  documentId: uuid("document_id").references(() => documentsTable.id),
  label: text("label").notNull(),
  snippet: text("snippet"),
});

// ─── RCA Reports ──────────────────────────────────────────────────────────────
export const rcaReportsTable = pgTable("rca_reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  assetId: uuid("asset_id")
    .notNull()
    .references(() => assetsTable.id),
  riskScore: numeric("risk_score").notNull().default("0"),
  riskTrend: riskTrendEnum("risk_trend").notNull().default("stable"),
  forecastText: text("forecast_text").notNull().default(""),
  fiveWhysJson: jsonb("five_whys_json").notNull().$type<unknown[]>().default([]),
  fishboneJson: jsonb("fishbone_json")
    .notNull()
    .$type<Record<string, string[]>>()
    .default({}),
  riskTrendDataJson: jsonb("risk_trend_data_json")
    .notNull()
    .$type<unknown[]>()
    .default([]),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsTable = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => usersTable.id),
  type: notificationTypeEnum("type").notNull(),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Agent Trace Logs ─────────────────────────────────────────────────────────
export const agentTraceLogsTable = pgTable("agent_trace_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").references(
    () => conversationsTable.id,
  ),
  agentName: text("agent_name").notNull(),
  inputSummary: text("input_summary").notNull(),
  outputSummary: text("output_summary").notNull(),
  latencyMs: integer("latency_ms").notNull().default(0),
  confidence: numeric("confidence"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Benchmark Questions ──────────────────────────────────────────────────────
export const benchmarkQuestionsTable = pgTable("benchmark_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  question: text("question").notNull(),
  category: text("category").notNull(),
});

// ─── Activity Feed ────────────────────────────────────────────────────────────
export const activityFeedTable = pgTable("activity_feed", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: activityTypeEnum("type").notNull(),
  message: text("message").notNull(),
  assetTag: text("asset_tag"),
  author: text("author"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Insert Schemas ───────────────────────────────────────────────────────────
export const insertAssetSchema = createInsertSchema(assetsTable);
export const insertDocumentSchema = createInsertSchema(documentsTable);
export const insertTribalKnowledgeSchema = createInsertSchema(tribalKnowledgeNotesTable);

export type Asset = typeof assetsTable.$inferSelect;
export type Document = typeof documentsTable.$inferSelect;
export type DocumentEntity = typeof documentEntitiesTable.$inferSelect;
export type GraphNode = typeof graphNodesTable.$inferSelect;
export type GraphEdge = typeof graphEdgesTable.$inferSelect;
export type ComplianceCheck = typeof complianceChecksTable.$inferSelect;
export type ComplianceRegulation = typeof complianceRegulationsTable.$inferSelect;
export type TribalKnowledgeNote = typeof tribalKnowledgeNotesTable.$inferSelect;
export type Conversation = typeof conversationsTable.$inferSelect;
export type ConversationMessage = typeof conversationMessagesTable.$inferSelect;
export type Citation = typeof citationsTable.$inferSelect;
export type RcaReport = typeof rcaReportsTable.$inferSelect;
export type Notification = typeof notificationsTable.$inferSelect;
export type AgentTraceLog = typeof agentTraceLogsTable.$inferSelect;
