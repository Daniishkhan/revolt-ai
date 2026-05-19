export type WorkflowStepDefinition = {
  id: string;
  kind: "tool" | "agent" | "deterministic";
  owner: string;
};

export type WorkflowDefinition = {
  id: string;
  description: string;
  steps: WorkflowStepDefinition[];
};

export const workflowRegistry: WorkflowDefinition[] = [
  {
    id: "generate_app_spec",
    description: "Profile uploaded data, draft an app spec, validate it, and commit a version.",
    steps: [
      { id: "profile_dataset", kind: "tool", owner: "profile_dataset" },
      { id: "design_schema", kind: "agent", owner: "schema_designer" },
      { id: "design_workflow", kind: "agent", owner: "workflow_designer" },
      { id: "design_policies", kind: "agent", owner: "policy_designer" },
      { id: "plan_connectors", kind: "agent", owner: "connector_planner" },
      { id: "review_spec", kind: "agent", owner: "qa_reviewer" },
      { id: "commit_spec", kind: "deterministic", owner: "commit_spec_version" }
    ]
  }
];
