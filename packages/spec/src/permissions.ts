import type { AppSpec, WorkflowTransition } from "./app-spec";

export function roleCanRunAction(
  spec: AppSpec,
  roleId: string,
  workflowId: string,
  action: string
): boolean {
  const role = spec.roles.find((candidate) => candidate.id === roleId);

  if (!role) {
    return false;
  }

  return role.allowedActions.some(
    (permission) =>
      permission.workflowId === workflowId && permission.actions.includes(action)
  );
}

export function roleCanRunTransition(
  spec: AppSpec,
  roleId: string,
  workflowId: string,
  transition: WorkflowTransition
): boolean {
  return (
    transition.actorRole === roleId &&
    roleCanRunAction(spec, roleId, workflowId, transition.action)
  );
}
