# Rebolt Mini Runtime Technical Plan

## Goal

Build a full-stack prototype that proves the backend "engine room" behind AI-generated internal tools:

- Accept messy spreadsheet data.
- Convert a plain-English business process into a typed app spec.
- Validate, version, and run the app spec.
- Generate a usable internal app UI.
- Expose workflow actions through REST APIs.
- Show traceability for every agent, validation, workflow, connector, and audit event.

## Core Positioning

This should not feel like a chatbot wrapped around a spreadsheet. It should feel like a small, typed app-generation runtime.

The strongest signal to Rebolt is:

- Mastra handles the AI backend: agents, workflows, tools, structured output, streaming, observability, and human review.
- Next.js handles the product surface.
- CopilotKit handles the agentic UI layer.
- Neon Postgres stores the durable runtime state.
- shadcn/ui makes the demo feel polished and credible quickly.

## Non-Goals

- Do not generate arbitrary executable application code from the LLM.
- Do not use Vercel AI SDK as a core app dependency.
- Do not build real third-party connector auth in the MVP.
- Do not build full multi-tenant enterprise auth in the MVP.
- Do not over-index on visual polish at the expense of runtime clarity.

## Stack

- Frontend: Next.js App Router, TypeScript, React.
- UI system: Tailwind, shadcn/ui, lucide-react, TanStack Table.
- Agentic UI: CopilotKit with AG-UI for sidebar chat, shared state, generative UI, and human-in-the-loop interactions.
- AI backend: Mastra for agents, tools, workflows, structured outputs, streaming, observability, traces, and model routing.
- LLM provider: OpenAI through Mastra model routing, configured with `OPENAI_API_KEY`.
- Validation: Zod schemas for `AppSpec`, workflow transitions, permissions, and every structured agent output.
- Database: Neon Postgres as the primary database.
- ORM: Drizzle ORM with Drizzle Kit migrations.
- Forms: React Hook Form plus Zod resolver, or TanStack Form if we want stronger dynamic form primitives.
- CSV parsing: Papa Parse on upload, with server-side validation before persistence.
- Testing: Vitest for runtime logic, Playwright for the Loom-critical browser path.
- Deployment: Vercel for the Next.js app; Mastra can run as a standalone service or be deployed with a Mastra-compatible target.

## Repo Shape

Use a small monorepo so the demo reads like real infrastructure while staying fast to build.

```txt
rebolt-mini-runtime/
  apps/
    web/
      src/app/
      src/components/
      src/features/builder/
      src/features/generated-app/
      src/features/engine-room/
    engine/
      src/mastra/
        agents/
        workflows/
        tools/
        index.ts
  packages/
    spec/
      src/app-spec.ts
      src/workflow.ts
      src/permissions.ts
    db/
      src/schema.ts
      src/client.ts
      drizzle.config.ts
    fixtures/
      expense-approvals.csv
      generated-app-spec.fixture.json
```

For a two-day sprint, this can still be one repository with two dev servers:

- `apps/web`: Next.js on `localhost:3000`.
- `apps/engine`: Mastra on `localhost:4111`.

## Architecture

```mermaid
flowchart LR
  User["User uploads CSV + prompt"] --> Web["Next.js + shadcn UI"]
  Web --> UploadAPI["Dataset API"]
  UploadAPI --> Neon["Neon Postgres"]
  Web --> Engine["Mastra Engine"]
  Engine --> Ingest["CSV Profiler Tool"]
  Engine --> Workflow["Generate App Workflow"]
  Workflow --> SchemaAgent["Schema Agent"]
  Workflow --> FlowAgent["Workflow Agent"]
  Workflow --> PolicyAgent["Policy Agent"]
  Workflow --> ConnectorAgent["Connector Agent"]
  Workflow --> QAAgent["QA Agent"]
  SchemaAgent --> Spec["Validated AppSpec"]
  FlowAgent --> Spec
  PolicyAgent --> Spec
  ConnectorAgent --> Spec
  QAAgent --> Spec
  Spec --> Runtime["Deterministic Runtime"]
  Runtime --> Neon
  Runtime --> AppUI["Generated Internal App"]
  Runtime --> TraceUI["Engine Room Debugger"]
  Copilot["CopilotKit Sidebar"] <--> Web
  Copilot <--> Engine
```

## Core Design Decision

The LLM generates a declarative `AppSpec`, not application code. The backend validates the spec and executes it through a deterministic runtime.

This creates the main interview talking point:

- AI is used for ambiguity resolution and design generation.
- Mastra workflows provide predictable multi-step orchestration.
- TypeScript, Zod, SQL, and Drizzle provide correctness.
- Neon Postgres gives durable event history and JSONB flexibility.
- Observability and traces make the system debuggable.
- The runtime can evolve without regenerating app code.

## AppSpec Shape

```ts
export type AppSpec = {
  id: string;
  name: string;
  version: number;
  sourceDatasetId: string;
  entities: EntitySpec[];
  views: ViewSpec[];
  roles: RoleSpec[];
  workflows: WorkflowSpec[];
  connectors: ConnectorSpec[];
  qualityReport: QualityReport;
};
```

Key child specs:

- `EntitySpec`: table name, fields, inferred types, required fields, unique constraints, relationships.
- `ViewSpec`: table views, form views, detail pages, filters, visible fields.
- `RoleSpec`: role name, field-level visibility, allowed workflow actions.
- `WorkflowSpec`: states, transitions, guards, actors, notifications.
- `ConnectorSpec`: mock Slack/Gmail actions triggered by workflow transitions.
- `QualityReport`: validation results, unresolved ambiguity, confidence, suggested human review.

## Mastra Engine

Mastra owns the AI runtime:

- Agents for open-ended reasoning.
- Workflows for fixed, auditable generation steps.
- Tools for deterministic helpers.
- Structured output with Zod schemas.
- Streaming progress back to the UI.
- Observability for traces, logs, token usage, latency, and workflow debugging.
- Human approval for sensitive actions such as spec patches or connector changes.

### Agents

- `schemaDesignerAgent`
  - Turns a CSV profile into entities, fields, inferred data types, and relationships.

- `workflowDesignerAgent`
  - Turns the business prompt into workflow states, transitions, guards, and actors.

- `policyDesignerAgent`
  - Produces roles, field visibility, and allowed actions.

- `connectorPlannerAgent`
  - Produces mock Slack/Gmail notification plans for workflow transitions.

- `qaReviewerAgent`
  - Reviews the full spec for missing states, invalid transitions, risky assumptions, and permission gaps.

### Tools

- `profileDataset`
  - Deterministically computes columns, sample values, null rates, likely types, and suspicious fields.

- `validateAppSpec`
  - Runs Zod validation plus custom graph checks.

- `commitSpecVersion`
  - Writes the validated spec to Neon Postgres and creates a new version.

- `executeWorkflowAction`
  - Applies runtime transition rules, writes workflow events, writes audit logs, and queues mock connector runs.

- `proposeSpecPatch`
  - Validates a human-requested change before committing it.

### Workflow

Use a Mastra workflow for the app-generation pipeline:

1. `profileDataset`
   - Input: uploaded CSV rows.
   - Output: column profile and data quality summary.

2. `designSchema`
   - Calls `schemaDesignerAgent`.
   - Output: entity and field draft.

3. `designWorkflow`
   - Calls `workflowDesignerAgent`.
   - Output: workflow states and transitions.

4. `designPolicies`
   - Calls `policyDesignerAgent`.
   - Output: roles and permissions.

5. `planConnectors`
   - Calls `connectorPlannerAgent`.
   - Output: allowlisted mock connector plan.

6. `reviewSpec`
   - Calls `qaReviewerAgent`.
   - Output: quality report and final pass/fail.

7. `commitSpec`
   - Deterministic step.
   - Validates with Zod, writes spec version, creates records/workflow instances, and writes audit events.

## Neon Postgres Data Model

Neon Postgres is the primary database for the MVP. Use JSONB where the generated app is intentionally dynamic, and typed relational columns where the runtime needs reliable querying.

Core tables:

- `datasets`
  - Uploaded file metadata, source name, row count, created timestamp.

- `dataset_rows`
  - Raw normalized rows stored as JSONB.

- `dataset_profiles`
  - Column profile, inferred types, null rates, sample values, warnings.

- `app_specs`
  - Versioned validated `AppSpec` JSONB, status, quality score, created by.

- `generated_records`
  - Runtime records created from the current app spec, stored as JSONB payloads.

- `workflow_instances`
  - Current workflow state per generated record.

- `workflow_events`
  - State transitions, actor, timestamp, guard result, before/after state.

- `audit_logs`
  - Every generation, validation, spec patch, workflow action, connector run, and role-sensitive event.

- `connector_runs`
  - Mock outbound Slack/Gmail payloads, status, retry count, delivery log.

- `agent_traces`
  - Mastra run id, step id, agent id, prompt hash, model, output summary, validation status, latency, token usage.

MVP shortcut:

- Store dynamic generated app data in `generated_records.payload`.
- Keep the validated `AppSpec` as the contract that tells the UI/runtime how to render and validate those records.
- Use relational tables for events and audit logs because that is where debugging and reliability matter most.

## API Surface

Next.js and Mastra can share responsibility:

- Next.js route handlers handle product-facing CRUD and file upload.
- Mastra exposes agent/workflow endpoints for generation, copilot interaction, and traceable AI execution.

Endpoints:

- `POST /api/datasets`
  - Upload CSV and create dataset profile in Neon Postgres.

- `POST /api/apps/generate`
  - Starts the Mastra app-generation workflow.
  - Input: dataset id and natural-language workflow prompt.
  - Output: app id, spec version, generation status.

- `GET /api/apps/:appId`
  - Return app spec, views, records, workflow states.

- `POST /api/apps/:appId/records`
  - Create a generated app record.

- `POST /api/apps/:appId/records/:recordId/actions`
  - Execute workflow action after permission and guard validation.

- `GET /api/apps/:appId/traces`
  - Return agent traces, validation reports, connector runs, workflow events, and audit logs.

- `POST /api/apps/:appId/spec-patches`
  - Validate and apply a human-approved spec patch.

## CopilotKit Usage

CopilotKit sits in the product surface, not the runtime core.

Use it for:

- Sidebar assistant that can explain the generated app.
- Shared app context with the active spec, selected record, selected workflow state, validation report, and current user role.
- Generative UI components for schema diff, workflow trace, QA report, and connector run previews.
- Human-in-the-loop edits: "rename this field", "add finance approval", "make managers unable to mark paid".

Suggested frontend tools/components:

- `showSchemaDiff`
- `showWorkflowTrace`
- `showQualityReport`
- `showConnectorOutbox`
- `proposeSpecPatch`
- `explainValidationError`
- `previewRole`

Spec patches must go through Mastra and the same validation path before they are committed to Neon Postgres.

## shadcn/UI Screens

### 1. Builder

Components:

- `Card`, `Textarea`, `Button`, `Progress`, `Badge`, `Table`, `Alert`, `Tabs`.

Flow:

- Upload CSV.
- Preview inferred columns.
- Enter workflow prompt.
- Start Mastra workflow.
- Stream progress through a step timeline.

### 2. Generated App

Components:

- `Data Table`, `Sheet`, `Dialog`, `Select`, `Badge`, `Button`, `Tooltip`, `Dropdown Menu`.

Flow:

- Show generated table view.
- Open record details.
- Execute workflow actions.
- Switch role preview.
- See permission effects immediately.

### 3. Engine Room

Components:

- `Tabs`, `Resizable`, `Scroll Area`, `Code block`, `Timeline`, `Table`, `Badge`, `Accordion`.

Views:

- `AppSpec` JSON/tree.
- Schema diff.
- Workflow graph.
- Agent trace timeline.
- Validation report.
- Audit log.
- Mock connector outbox.

This is the centerpiece of the Loom.

### 4. Copilot Sidebar

Components:

- CopilotKit chat/sidebar.
- Custom rendered cards for traces, schema changes, connector runs, and spec patch previews.

Flow:

- Ask "why did you create these roles?"
- Ask "what happens if finance rejects an expense?"
- Ask "add a second approval for expenses over $5,000."
- System proposes a patch, validates it, then asks for approval before committing.

## Demo Dataset

Use a realistic expense approval CSV:

- `request_id`
- `employee_name`
- `department`
- `manager`
- `vendor`
- `amount`
- `category`
- `receipt_url`
- `submitted_date`
- `status`
- `notes`

Prompt:

> Turn this spreadsheet into an expense approval app. Employees can submit requests, managers approve or reject, finance marks approved requests as paid, Slack notifies approvers, and every action needs an audit trail.

## Security And Reliability

- Treat uploaded data and prompts as untrusted.
- Never execute generated code.
- Validate all model outputs with Zod.
- Use allowlisted connector types in the MVP.
- Use parameterized queries through Drizzle.
- Keep workflow transitions deterministic.
- Use Neon Postgres transactions for spec commits and workflow actions.
- Log prompt hashes and output summaries where possible.
- Require human approval for spec patches that change roles, permissions, workflow guards, or connector behavior.
- Keep connector payloads mock-only for the MVP.

## Test Plan

Unit tests:

- CSV profiler infers field types correctly.
- `AppSpec` validation rejects invalid transitions.
- Permission checks block unauthorized workflow actions.
- Spec patch validation catches destructive changes.
- Connector planner rejects non-allowlisted connectors.

Integration tests:

- Upload dataset, generate profile, start Mastra workflow, commit app spec.
- Create generated records from a spec.
- Execute workflow actions and verify `workflow_events`, `audit_logs`, and `connector_runs`.
- Apply a spec patch and verify a new app spec version.

Browser smoke test:

- Load builder.
- Upload seed CSV.
- Generate app.
- Approve one request.
- Open Engine Room.
- Verify trace timeline, audit log, workflow state, and connector outbox.

## Build Phases

### Phase 1: Runtime Skeleton

- Scaffold monorepo.
- Create `apps/web` with Next.js, Tailwind, shadcn/ui, lucide-react.
- Create `apps/engine` with Mastra.
- Create shared `packages/spec` with Zod schemas.
- Create shared `packages/db` with Drizzle schema and Neon Postgres client.
- Add CSV upload/profile endpoint.
- Add deterministic runtime functions for records, workflows, and audit logs.

### Phase 2: Mastra Generation

- Add Mastra agents.
- Add Mastra workflow for app generation.
- Add structured outputs with Zod schemas.
- Add Mastra tool calls for profiling, validation, spec commit, and workflow execution.
- Store traces and workflow outputs in Neon Postgres.
- Add golden fixture fallback for Loom reliability.

### Phase 3: Product Surface

- Build Builder screen.
- Build Generated App screen.
- Build Engine Room debugger.
- Add CopilotKit sidebar and app context.
- Add spec patch preview and approval flow.

### Phase 4: Demo Hardening

- Add seed dataset.
- Add golden generated app spec.
- Add Vitest coverage for runtime rules.
- Add Playwright smoke test.
- Add deployment env docs.
- Record Loom.

## Environment Variables

```bash
DATABASE_URL=postgresql://... # Neon Postgres
OPENAI_API_KEY=
OPENAI_MODEL=openai/gpt-5.4
NEXT_PUBLIC_MASTRA_API_URL=http://localhost:4111
NEXT_PUBLIC_COPILOTKIT_RUNTIME_URL=http://localhost:4111/chat
COPILOTKIT_PUBLIC_API_KEY=
```

For local development, use Neon Postgres from the start so the demo reflects the deployed architecture. Unit tests can use isolated test schemas or transaction rollbacks.

## Deployment Notes

- Deploy `apps/web` to Vercel.
- Deploy `apps/engine` as a Mastra server or compatible server target.
- Restrict CORS on the Mastra server to the deployed web app domain.
- Use lazy initialization for database and SDK clients so builds do not fail when env vars are unavailable at import time.
- Keep Mastra runtime code server-only.
- Keep CopilotKit frontend components client-only.
- Add a seeded demo mode so the Loom does not depend on a fresh model generation every time.

## Risks

- CopilotKit and Mastra version changes move quickly. Pin package versions before recording.
- Model output can vary. Use a saved golden fixture as a fallback.
- A dynamic app runtime can become too broad. Keep the first demo focused on one approval workflow.
- Too much AI UI can hide the backend strength. Make the Engine Room screen the centerpiece.
- Separate web and engine services add deployment complexity, but they better demonstrate backend ownership.

## Reference Docs

- Mastra model providers: https://mastra.ai/models
- Mastra workflows: https://mastra.ai/docs/workflows/overview
- Mastra structured output: https://mastra.ai/docs/agents/structured-output
- Mastra CopilotKit integration: https://mastra.ai/guides/build-your-ui/copilotkit
- Mastra observability: https://mastra.ai/docs/observability/overview
- shadcn/ui: https://ui.shadcn.com/docs
- shadcn/ui Next.js setup: https://ui.shadcn.com/docs/installation/next
