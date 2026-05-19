import {
  getTransition,
  getTransitionsFromState,
  roleCanRunTransition,
  type AppSpec,
  type WorkflowTransition
} from "@rebolt/spec";

export type WorkflowEvent = {
  id: string;
  recordId: string;
  workflowId: string;
  action: string;
  fromState: string;
  toState: string;
  actorId: string;
  actorRole: string;
  transitionId: string;
  connectorIds: string[];
  createdAt: string;
};

export type ExecuteWorkflowActionInput = {
  spec: AppSpec;
  workflowId: string;
  recordId: string;
  currentState: string;
  action: string;
  actorId: string;
  actorRole: string;
  now?: Date;
};

export type ExecuteWorkflowActionResult =
  | {
      ok: true;
      event: WorkflowEvent;
      transition: WorkflowTransition;
    }
  | {
      ok: false;
      reason: string;
    };

export function listAvailableActions(
  spec: AppSpec,
  workflowId: string,
  currentState: string,
  actorRole: string
): WorkflowTransition[] {
  return getTransitionsFromState(spec, workflowId, currentState).filter((transition) =>
    roleCanRunTransition(spec, actorRole, workflowId, transition)
  );
}

export function executeWorkflowAction(
  input: ExecuteWorkflowActionInput
): ExecuteWorkflowActionResult {
  const transition = getTransition(
    input.spec,
    input.workflowId,
    input.action,
    input.currentState
  );

  if (!transition) {
    return {
      ok: false,
      reason: `No transition found for action ${input.action} from ${input.currentState}.`
    };
  }

  if (!roleCanRunTransition(input.spec, input.actorRole, input.workflowId, transition)) {
    return {
      ok: false,
      reason: `Role ${input.actorRole} cannot run action ${input.action}.`
    };
  }

  const createdAt = (input.now ?? new Date()).toISOString();

  return {
    ok: true,
    transition,
    event: {
      id: `${input.recordId}_${transition.id}_${createdAt}`,
      recordId: input.recordId,
      workflowId: input.workflowId,
      action: input.action,
      fromState: transition.from,
      toState: transition.to,
      actorId: input.actorId,
      actorRole: input.actorRole,
      transitionId: transition.id,
      connectorIds: transition.connectorIds,
      createdAt
    }
  };
}
