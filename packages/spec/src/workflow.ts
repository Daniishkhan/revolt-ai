import type { AppSpec, WorkflowSpec, WorkflowTransition } from "./app-spec";

export function getWorkflow(spec: AppSpec, workflowId: string): WorkflowSpec | undefined {
  return spec.workflows.find((workflow) => workflow.id === workflowId);
}

export function getTransition(
  spec: AppSpec,
  workflowId: string,
  action: string,
  currentState: string
): WorkflowTransition | undefined {
  const workflow = getWorkflow(spec, workflowId);

  return workflow?.transitions.find(
    (transition) => transition.action === action && transition.from === currentState
  );
}

export function getTransitionsFromState(
  spec: AppSpec,
  workflowId: string,
  currentState: string
): WorkflowTransition[] {
  const workflow = getWorkflow(spec, workflowId);

  return workflow?.transitions.filter((transition) => transition.from === currentState) ?? [];
}
