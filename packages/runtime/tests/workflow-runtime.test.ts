import { describe, expect, it } from "vitest";
import { expenseApprovalsAppSpec } from "@rebolt/fixtures";
import { executeWorkflowAction, listAvailableActions } from "../src/workflow-runtime";

describe("workflow runtime", () => {
  it("lists only actions available to the actor role", () => {
    const actions = listAvailableActions(
      expenseApprovalsAppSpec,
      "expense_approval",
      "submitted",
      "manager"
    );

    expect(actions.map((action) => action.action)).toEqual([
      "manager_approve",
      "manager_reject",
      "request_changes"
    ]);
  });

  it("blocks unauthorized transitions", () => {
    const result = executeWorkflowAction({
      spec: expenseApprovalsAppSpec,
      workflowId: "expense_approval",
      recordId: "exp_1001",
      currentState: "submitted",
      action: "manager_approve",
      actorId: "employee_1",
      actorRole: "employee",
      now: new Date("2026-05-19T00:00:00.000Z")
    });

    expect(result).toEqual({
      ok: false,
      reason: "Role employee cannot run action manager_approve."
    });
  });
});
