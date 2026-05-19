import { parseAppSpec, type AppSpecInput } from "@rebolt/spec";

const expenseApprovalsAppSpecInput = {
  id: "expense_approvals",
  name: "Expense Approvals",
  version: 1,
  sourceDatasetId: "seed_expense_approvals",
  entities: [
    {
      name: "expense",
      label: "Expense",
      description: "Employee-submitted spend requests.",
      primaryField: "request_id",
      fields: [
        {
          name: "request_id",
          label: "Request ID",
          type: "string",
          required: true,
          sourceColumn: "request_id"
        },
        {
          name: "employee_name",
          label: "Employee",
          type: "string",
          required: true,
          sourceColumn: "employee_name",
          pii: true
        },
        {
          name: "department",
          label: "Department",
          type: "string",
          sourceColumn: "department"
        },
        {
          name: "manager",
          label: "Manager",
          type: "string",
          required: true,
          sourceColumn: "manager",
          pii: true
        },
        {
          name: "vendor",
          label: "Vendor",
          type: "string",
          required: true,
          sourceColumn: "vendor"
        },
        {
          name: "amount",
          label: "Amount",
          type: "currency",
          required: true,
          sourceColumn: "amount"
        },
        {
          name: "category",
          label: "Category",
          type: "enum",
          sourceColumn: "category",
          enumValues: ["Software", "Travel", "Infrastructure", "Office"]
        },
        {
          name: "receipt_url",
          label: "Receipt",
          type: "url",
          sourceColumn: "receipt_url"
        },
        {
          name: "submitted_date",
          label: "Submitted",
          type: "date",
          sourceColumn: "submitted_date"
        },
        {
          name: "status",
          label: "Status",
          type: "enum",
          sourceColumn: "status",
          enumValues: [
            "draft",
            "submitted",
            "manager_approved",
            "finance_approved",
            "paid",
            "rejected"
          ]
        },
        {
          name: "notes",
          label: "Notes",
          type: "string",
          sourceColumn: "notes"
        }
      ]
    }
  ],
  views: [
    {
      id: "expense_table",
      label: "Expenses",
      entity: "expense",
      type: "table",
      visibleFields: [
        "request_id",
        "employee_name",
        "department",
        "vendor",
        "amount",
        "status"
      ]
    },
    {
      id: "expense_detail",
      label: "Expense Detail",
      entity: "expense",
      type: "detail",
      visibleFields: [
        "request_id",
        "employee_name",
        "manager",
        "vendor",
        "amount",
        "receipt_url",
        "notes"
      ]
    }
  ],
  roles: [
    {
      id: "employee",
      label: "Employee",
      permissions: [
        {
          entity: "expense",
          create: true,
          read: true,
          update: true,
          delete: false
        }
      ],
      allowedActions: [{ workflowId: "expense_approval", actions: ["submit"] }]
    },
    {
      id: "manager",
      label: "Manager",
      permissions: [
        {
          entity: "expense",
          read: true,
          update: true
        }
      ],
      allowedActions: [
        {
          workflowId: "expense_approval",
          actions: ["manager_approve", "manager_reject", "request_changes"]
        }
      ]
    },
    {
      id: "finance",
      label: "Finance",
      permissions: [
        {
          entity: "expense",
          read: true,
          update: true
        }
      ],
      allowedActions: [
        {
          workflowId: "expense_approval",
          actions: ["finance_approve", "finance_reject", "mark_paid"]
        }
      ]
    }
  ],
  workflows: [
    {
      id: "expense_approval",
      label: "Expense Approval",
      entity: "expense",
      initialState: "draft",
      states: [
        { id: "draft", label: "Draft" },
        { id: "submitted", label: "Submitted" },
        { id: "manager_approved", label: "Manager Approved" },
        { id: "finance_approved", label: "Finance Approved" },
        { id: "paid", label: "Paid", terminal: true },
        { id: "rejected", label: "Rejected", terminal: true },
        { id: "changes_requested", label: "Changes Requested" }
      ],
      transitions: [
        {
          id: "submit_expense",
          label: "Submit",
          action: "submit",
          from: "draft",
          to: "submitted",
          actorRole: "employee",
          connectorIds: ["slack_manager_review"]
        },
        {
          id: "manager_approve_expense",
          label: "Approve",
          action: "manager_approve",
          from: "submitted",
          to: "manager_approved",
          actorRole: "manager",
          connectorIds: ["slack_finance_review"]
        },
        {
          id: "manager_reject_expense",
          label: "Reject",
          action: "manager_reject",
          from: "submitted",
          to: "rejected",
          actorRole: "manager",
          connectorIds: ["gmail_rejection_notice"]
        },
        {
          id: "request_expense_changes",
          label: "Request changes",
          action: "request_changes",
          from: "submitted",
          to: "changes_requested",
          actorRole: "manager",
          connectorIds: ["gmail_changes_notice"]
        },
        {
          id: "finance_approve_expense",
          label: "Finance approve",
          action: "finance_approve",
          from: "manager_approved",
          to: "finance_approved",
          actorRole: "finance"
        },
        {
          id: "finance_reject_expense",
          label: "Finance reject",
          action: "finance_reject",
          from: "manager_approved",
          to: "rejected",
          actorRole: "finance",
          connectorIds: ["gmail_rejection_notice"]
        },
        {
          id: "mark_expense_paid",
          label: "Mark paid",
          action: "mark_paid",
          from: "finance_approved",
          to: "paid",
          actorRole: "finance",
          connectorIds: ["gmail_payment_notice"]
        }
      ]
    }
  ],
  connectors: [
    {
      id: "slack_manager_review",
      type: "slack_mock",
      label: "Manager review Slack notice",
      triggerTransitionIds: ["submit_expense"],
      payloadTemplate: {
        channel: "#approvals",
        text: "Expense {{request_id}} needs manager review."
      }
    },
    {
      id: "slack_finance_review",
      type: "slack_mock",
      label: "Finance review Slack notice",
      triggerTransitionIds: ["manager_approve_expense"],
      payloadTemplate: {
        channel: "#finance",
        text: "Expense {{request_id}} is ready for finance review."
      }
    },
    {
      id: "gmail_rejection_notice",
      type: "gmail_mock",
      label: "Rejection email",
      triggerTransitionIds: ["manager_reject_expense", "finance_reject_expense"],
      payloadTemplate: {
        subject: "Expense {{request_id}} was rejected"
      }
    },
    {
      id: "gmail_changes_notice",
      type: "gmail_mock",
      label: "Changes requested email",
      triggerTransitionIds: ["request_expense_changes"],
      payloadTemplate: {
        subject: "Expense {{request_id}} needs changes"
      }
    },
    {
      id: "gmail_payment_notice",
      type: "gmail_mock",
      label: "Payment email",
      triggerTransitionIds: ["mark_expense_paid"],
      payloadTemplate: {
        subject: "Expense {{request_id}} was paid"
      }
    }
  ],
  qualityReport: {
    status: "pass",
    score: 0.94,
    warnings: [
      "Assumed managers can request changes before finance review.",
      "Connector payloads are mock-only for the MVP."
    ],
    unresolvedQuestions: [
      "Should expenses over $5,000 require a second approver?"
    ]
  }
} satisfies AppSpecInput;

export const expenseApprovalsAppSpec = parseAppSpec(expenseApprovalsAppSpecInput);
