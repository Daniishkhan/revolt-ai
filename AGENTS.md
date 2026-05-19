# AGENTS.md

## Mission

This repo is the Rebolt Mini Runtime: a full-stack demo of a governed internal app-generation engine. The core idea is that the LLM creates a constrained declarative `AppSpec`; the backend validates, versions, persists, and executes that spec through deterministic runtime code.

Treat AI output as untrusted design input. Never add flows that execute model-generated application code.

## Current Scaffold

- `apps/web`: Next.js App Router shell for Builder, Generated App, Engine Room, and CopilotKit UI.
- `apps/engine`: Mastra-oriented service shell for agents, workflows, tools, and traceable generation.
- `packages/spec`: Zod schemas and TypeScript types for the app spec contract.
- `packages/runtime`: deterministic workflow action and permission helpers.
- `packages/db`: Drizzle schema and Neon Postgres client setup.
- `packages/fixtures`: seed CSV and a golden expense approval app spec.

The product and technical intent live in `onepager.md` and `tech.md`. Read both before making architectural changes.

## Commands

Use pnpm from the repository root.

```bash
pnpm install
pnpm dev
pnpm dev:web
pnpm dev:engine
pnpm typecheck
pnpm test
pnpm check
pnpm db:generate
pnpm db:push
```

Local ports:

- Web: `http://localhost:3000`
- Engine: `http://localhost:4111`

## Environment

Copy `.env.example` to `.env` for local development.

Required for full functionality:

- `DATABASE_URL`: Neon Postgres connection string.
- `OPENAI_API_KEY`: used by Mastra model routing.
- `OPENAI_MODEL`: default model identifier.
- `NEXT_PUBLIC_MASTRA_API_URL`: engine service URL for the web app.
- `NEXT_PUBLIC_COPILOTKIT_RUNTIME_URL`: CopilotKit runtime URL.
- `COPILOTKIT_PUBLIC_API_KEY`: CopilotKit key when needed.

Do not commit secrets.

## Engineering Rules

- Keep the LLM boundary declarative: model outputs must be parsed and validated with Zod.
- Keep workflow execution deterministic: permission checks, guards, transitions, audit logs, and connector runs belong in runtime/database code.
- Keep generated app data dynamic but governed: JSONB is fine for records and specs, relational tables are preferred for events, audit logs, traces, and connector runs.
- Use Drizzle for database access and migrations. Do not build SQL with string concatenation.
- Treat uploaded CSV data and user prompts as untrusted.
- Mock Slack/Gmail connector behavior in the MVP. Do not add real third-party auth unless explicitly requested.
- Add audit events for generation, validation, spec commits, spec patches, workflow actions, connector runs, and role-sensitive changes.
- Preserve the focused expense approval demo path unless the task explicitly broadens the scope.

## UI Rules

- The first screen should be the working product surface, not a marketing landing page.
- The Loom-critical flow is: upload/seed dataset, generate app, run an approval action, inspect Engine Room traces.
- Make Engine Room the centerpiece: spec JSON/tree, schema diff, workflow timeline, validation report, audit log, and connector outbox.
- Use shadcn/ui patterns, lucide icons, compact dashboards, and dense but readable operational layouts.
- Keep text functional and concise. Avoid explanatory in-app copy that duplicates obvious controls.

## Testing Expectations

Before handing off meaningful changes, run:

```bash
pnpm check
```

Add or update tests when touching:

- `packages/spec`: schema validation and graph checks.
- `packages/runtime`: permission checks and workflow transitions.
- `packages/db`: schema or persistence behavior.
- `apps/web`: Loom-critical browser path.
- `apps/engine`: agent workflow contracts and deterministic tool outputs.

## Definition Of Done

A change is done when:

- It matches the constraints in `onepager.md` and `tech.md`.
- `pnpm check` passes, or the blocker is documented clearly.
- New generated specs still validate through `packages/spec`.
- Workflow actions leave enough event/audit context for Engine Room debugging.
- The demo path remains easy to run locally.
