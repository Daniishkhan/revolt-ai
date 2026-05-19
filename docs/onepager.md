Rebolt Mini Runtime
One-liner
A full-stack demo that turns a messy spreadsheet plus a plain-English process description into a governed internal app: SQL-backed records, REST APIs, workflow states, role permissions, mock Slack/Gmail actions, audit logs, and an agent trace debugger.

Why this demo
Rebolt is building an AI-powered company OS for teams that want to replace brittle spreadsheets, manual email chains, and one-size-fits-all SaaS with custom internal tools. Their backend role explicitly calls out the "engine room": core services for multi-agent AI workflows, reliable REST APIs, evolving data models, and deployment/debug tools.

This prototype speaks directly to that work. It avoids a generic chatbot demo and instead shows the backend judgment needed to make AI-generated internal software reliable.

Product Story
An ops lead uploads a spreadsheet for expense approvals, vendor onboarding, deal desk, or customer onboarding. They type:

Turn this into an internal approval app with manager review, finance approval, Slack notifications, role permissions, and an audit trail.

The system generates a validated app spec, then runs it through a deterministic runtime. The user can immediately inspect and use the generated app:

Data table and form views
REST API endpoints
Workflow actions like Submit, Approve, Reject, Request changes, and Mark paid
Role-based permissions
Mock connector events for Slack/Gmail
Audit history for every generated and user-triggered action
Trace view showing every agent decision, validation result, retry, and schema version
Core Insight
The LLM should not generate arbitrary production code. It should generate a constrained declarative app spec, validated by the backend, then executed by a reliable runtime.

That is the point of the demo:

{
  "entities": ["Expense", "Employee", "Approval"],
  "roles": ["employee", "manager", "finance"],
  "workflowStates": ["draft", "submitted", "manager_approved", "finance_approved", "paid"],
  "connectors": ["slack_mock", "gmail_mock"],
  "auditRequired": true
}
The impressive part is not that AI can produce JSON. The impressive part is that the system treats AI output like untrusted design input: validate it, version it, explain it, test it, and only then run it.

What The Loom Shows
Upload a messy CSV.
Describe the workflow in plain English.
Watch the agent pipeline create a schema, workflow, roles, connector plan, and QA report.
Open the generated internal app and approve/reject records.
Inspect the trace debugger: agent steps, schema diffs, validation checks, workflow events, audit logs, and rollback target.
Why It Gets Attention
This is founder-readable and engineer-readable:

It maps to Rebolt's spreadsheet-to-app positioning.
It shows product taste by using realistic ops workflows.
It shows backend taste through app specs, validation, event logs, and workflow state.
It shows AI taste by using agents where they help and deterministic code where reliability matters.
It gives the interview something concrete to discuss: data model evolution, connector reliability, debugging, multi-tenant safety, and customer-driven iteration.
Two-Day MVP Scope
Day 1:

Next.js app shell and API routes
CSV upload and data profiling
Declarative app spec schema
Mastra workflow with schema, workflow, policy, connector, and QA agents
SQLite or Postgres persistence
Audit/event log foundation
Day 2:

Generated app preview with table, form, and workflow actions
CopilotKit sidebar for explaining and editing the generated app
Trace/debug page
Mock Slack/Gmail connector events
Golden test fixtures and validation checks
Loom-ready seed datasets
Founder Note Angle
Subject: Built a small Rebolt-style engine room demo

Hi Celia / Javier / Manuel,

I saw Rebolt's backend role and wanted to do something more useful than a normal application, so I built a small prototype inspired by your AI-powered company OS direction.

It takes a messy spreadsheet plus a plain-English workflow and turns it into a governed internal app: SQL schema, REST API, workflow states, mock connectors, audit logs, role permissions, and an agent trace/debug view.

Loom: [link]
Repo: [link]

The part I would most like to discuss is the backend shape: using LLMs to generate a validated app spec instead of arbitrary code, then running it through a reliable workflow/runtime layer. Would love to compare notes on how Rebolt is thinking about app generation, connector reliability, and debugging multi-agent workflows in production.

Research Inputs
Rebolt YC role: https://www.ycombinator.com/companies/rebolt/jobs/f0qBn0A-founding-backend-software-engineer
Rebolt spreadsheet-to-app page: https://www.rebolt.ai/solutions/spreadsheets-to-apps
Rebolt pitch page: https://www.rebolt.ai/pitch-rebolt
Vercel AI SDK agents guide: https://vercel.com/kb/guide/how-to-build-ai-agents-with-vercel-and-the-ai-sdk
CopilotKit docs: https://docs.showcase.copilotkit.ai/
Mastra workflows: https://mastra.ai/ai-workflows
OpenAI structured outputs: https://developers.openai.com/api/docs/guides/structured-outputs