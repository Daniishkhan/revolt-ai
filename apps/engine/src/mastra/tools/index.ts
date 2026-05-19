export type ToolDefinition = {
  id: string;
  deterministic: boolean;
  description: string;
};

export const toolRegistry: ToolDefinition[] = [
  {
    id: "profile_dataset",
    deterministic: true,
    description: "Compute column names, sample values, null rates, likely types, and warnings."
  },
  {
    id: "validate_app_spec",
    deterministic: true,
    description: "Run Zod and graph validation over generated AppSpec JSON."
  },
  {
    id: "commit_spec_version",
    deterministic: true,
    description: "Persist a validated spec version and create runtime records and audit logs."
  },
  {
    id: "execute_workflow_action",
    deterministic: true,
    description: "Apply workflow transition rules, audit logs, and mock connector outbox writes."
  },
  {
    id: "propose_spec_patch",
    deterministic: true,
    description: "Validate a human-requested app spec patch before approval and commit."
  }
];
