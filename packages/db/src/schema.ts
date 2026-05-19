import {
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid
} from "drizzle-orm/pg-core";

export const appSpecStatus = pgEnum("app_spec_status", [
  "draft",
  "active",
  "archived"
]);

export const connectorRunStatus = pgEnum("connector_run_status", [
  "queued",
  "sent",
  "failed"
]);

export const datasets = pgTable("datasets", {
  id: uuid("id").primaryKey().defaultRandom(),
  sourceName: text("source_name").notNull(),
  rowCount: integer("row_count").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const datasetRows = pgTable("dataset_rows", {
  id: uuid("id").primaryKey().defaultRandom(),
  datasetId: uuid("dataset_id")
    .notNull()
    .references(() => datasets.id),
  rowIndex: integer("row_index").notNull(),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const datasetProfiles = pgTable("dataset_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  datasetId: uuid("dataset_id")
    .notNull()
    .references(() => datasets.id),
  profile: jsonb("profile").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const appSpecs = pgTable("app_specs", {
  id: uuid("id").primaryKey().defaultRandom(),
  appId: text("app_id").notNull(),
  version: integer("version").notNull(),
  status: appSpecStatus("status").notNull().default("draft"),
  sourceDatasetId: uuid("source_dataset_id")
    .notNull()
    .references(() => datasets.id),
  spec: jsonb("spec").notNull(),
  qualityScore: integer("quality_score").notNull(),
  createdBy: text("created_by").notNull().default("system"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const generatedRecords = pgTable("generated_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  appSpecId: uuid("app_spec_id")
    .notNull()
    .references(() => appSpecs.id),
  payload: jsonb("payload").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const workflowInstances = pgTable("workflow_instances", {
  id: uuid("id").primaryKey().defaultRandom(),
  appSpecId: uuid("app_spec_id")
    .notNull()
    .references(() => appSpecs.id),
  recordId: uuid("record_id")
    .notNull()
    .references(() => generatedRecords.id),
  workflowId: text("workflow_id").notNull(),
  currentState: text("current_state").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const workflowEvents = pgTable("workflow_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  workflowInstanceId: uuid("workflow_instance_id")
    .notNull()
    .references(() => workflowInstances.id),
  transitionId: text("transition_id").notNull(),
  actorId: text("actor_id").notNull(),
  actorRole: text("actor_role").notNull(),
  fromState: text("from_state").notNull(),
  toState: text("to_state").notNull(),
  guardResult: jsonb("guard_result"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  appSpecId: uuid("app_spec_id").references(() => appSpecs.id),
  recordId: uuid("record_id").references(() => generatedRecords.id),
  eventType: text("event_type").notNull(),
  actorId: text("actor_id").notNull().default("system"),
  summary: text("summary").notNull(),
  metadata: jsonb("metadata").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const connectorRuns = pgTable("connector_runs", {
  id: uuid("id").primaryKey().defaultRandom(),
  workflowEventId: uuid("workflow_event_id").references(() => workflowEvents.id),
  connectorId: text("connector_id").notNull(),
  connectorType: text("connector_type").notNull(),
  status: connectorRunStatus("status").notNull().default("queued"),
  retryCount: integer("retry_count").notNull().default(0),
  payload: jsonb("payload").notNull(),
  deliveryLog: jsonb("delivery_log").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const agentTraces = pgTable("agent_traces", {
  id: uuid("id").primaryKey().defaultRandom(),
  appSpecId: uuid("app_spec_id").references(() => appSpecs.id),
  mastraRunId: text("mastra_run_id").notNull(),
  stepId: text("step_id").notNull(),
  agentId: text("agent_id").notNull(),
  promptHash: text("prompt_hash").notNull(),
  model: text("model").notNull(),
  outputSummary: text("output_summary").notNull(),
  validationStatus: text("validation_status").notNull(),
  latencyMs: integer("latency_ms").notNull(),
  tokenUsage: jsonb("token_usage").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});
