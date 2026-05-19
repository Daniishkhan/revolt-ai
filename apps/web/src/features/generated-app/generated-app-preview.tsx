import { CheckCircle2, CircleDollarSign, UserRoundCheck, XCircle } from "lucide-react";
import { expenseApprovalsAppSpec } from "@rebolt/fixtures";
import { listAvailableActions } from "@rebolt/runtime";

const rows: Array<[string, string, string, string, string, string]> = [
  ["EXP-1001", "Ava Patel", "Operations", "Notion", "$248.00", "draft"],
  ["EXP-1002", "Jon Bell", "Sales", "United Airlines", "$1,320.45", "submitted"],
  ["EXP-1003", "Sam Rivera", "Engineering", "AWS", "$4,718.92", "manager_approved"],
  ["EXP-1004", "Nora Chen", "Finance", "Staples", "$86.12", "finance_approved"]
];

const managerActions = listAvailableActions(
  expenseApprovalsAppSpec,
  "expense_approval",
  "submitted",
  "manager"
);

export function GeneratedAppPreview() {
  return (
    <section className="panel">
      <div className="panel-header">
        <span className="panel-title">
          <UserRoundCheck size={17} />
          Generated App
        </span>
        <select className="select" aria-label="Role preview" defaultValue="manager">
          <option value="employee">Employee</option>
          <option value="manager">Manager</option>
          <option value="finance">Finance</option>
        </select>
      </div>
      <div className="panel-body stack">
        <div className="metric-grid">
          <div className="metric">
            <span className="metric-label">Records</span>
            <span className="metric-value">5</span>
          </div>
          <div className="metric">
            <span className="metric-label">Roles</span>
            <span className="metric-value">3</span>
          </div>
          <div className="metric">
            <span className="metric-label">Quality</span>
            <span className="metric-value">94%</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Request</th>
                <th>Employee</th>
                <th>Department</th>
                <th>Vendor</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([request, employee, department, vendor, amount, status]) => (
                <tr key={request}>
                  <td>{request}</td>
                  <td>{employee}</td>
                  <td>{department}</td>
                  <td>{vendor}</td>
                  <td>{amount}</td>
                  <td>
                    <StatusBadge status={status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="record-actions" aria-label="Available workflow actions">
          {managerActions.map((action) => (
            <button className="secondary-button" key={action.id} type="button">
              {action.action.includes("approve") ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
              {action.label}
            </button>
          ))}
          <button className="secondary-button" type="button">
            <CircleDollarSign size={16} />
            Mark paid
          </button>
        </div>
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: string }) {
  const color =
    status === "draft"
      ? "amber"
      : status === "rejected"
        ? "red"
        : status.includes("approved")
          ? "blue"
          : "green";

  return <span className={`badge ${color}`}>{status.replaceAll("_", " ")}</span>;
}
