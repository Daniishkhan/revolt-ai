export type AgentDefinition = {
  id: string;
  purpose: string;
  outputContract: string;
};

export const agentRegistry: AgentDefinition[] = [
  {
    id: "schema_designer",
    purpose: "Infer entities, fields, types, and relationships from a CSV profile.",
    outputContract: "EntitySpec[]"
  },
  {
    id: "workflow_designer",
    purpose: "Turn a business process prompt into workflow states, transitions, guards, and actors.",
    outputContract: "WorkflowSpec[]"
  },
  {
    id: "policy_designer",
    purpose: "Draft roles, permissions, field visibility, and allowed workflow actions.",
    outputContract: "RoleSpec[]"
  },
  {
    id: "connector_planner",
    purpose: "Plan allowlisted Slack/Gmail mock connector runs for workflow transitions.",
    outputContract: "ConnectorSpec[]"
  },
  {
    id: "qa_reviewer",
    purpose: "Review the full app spec for missing states, permission gaps, and risky assumptions.",
    outputContract: "QualityReport"
  }
];
