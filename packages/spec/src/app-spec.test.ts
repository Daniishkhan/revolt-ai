import { describe, expect, it } from "vitest";
import { validateAppSpec } from "./app-spec";

describe("AppSpecSchema", () => {
  it("rejects workflow transitions that point at unknown states", () => {
    const result = validateAppSpec({
      id: "bad_expense_app",
      name: "Bad Expense App",
      version: 1,
      sourceDatasetId: "seed_expenses",
      entities: [
        {
          name: "expense",
          label: "Expense",
          fields: [{ name: "request_id", label: "Request ID", type: "string" }],
          primaryField: "request_id"
        }
      ],
      views: [
        {
          id: "expense_table",
          label: "Expenses",
          entity: "expense",
          type: "table",
          visibleFields: ["request_id"]
        }
      ],
      roles: [
        {
          id: "employee",
          label: "Employee",
          allowedActions: [{ workflowId: "expense_approval", actions: ["submit"] }]
        }
      ],
      workflows: [
        {
          id: "expense_approval",
          label: "Expense Approval",
          entity: "expense",
          initialState: "draft",
          states: [{ id: "draft", label: "Draft" }],
          transitions: [
            {
              id: "submit",
              label: "Submit",
              action: "submit",
              from: "draft",
              to: "submitted",
              actorRole: "employee"
            }
          ]
        }
      ],
      connectors: [],
      qualityReport: {
        status: "needs_review",
        score: 0.5
      }
    });

    expect(result.success).toBe(false);
  });
});
