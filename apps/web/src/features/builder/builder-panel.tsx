import { FileSpreadsheet, ListChecks, UploadCloud } from "lucide-react";

const pipelineSteps = [
  ["profile_dataset", "Profile CSV", "done"],
  ["design_schema", "Draft schema", "done"],
  ["design_workflow", "Draft workflow", "done"],
  ["design_policies", "Draft policies", "done"],
  ["plan_connectors", "Plan connectors", "ready"],
  ["review_spec", "QA review", "ready"]
];

export function BuilderPanel() {
  return (
    <section className="panel">
      <div className="panel-header">
        <span className="panel-title">
          <FileSpreadsheet size={17} />
          Builder
        </span>
        <span className="badge green">seed loaded</span>
      </div>
      <div className="panel-body stack">
        <div className="field">
          <label htmlFor="csv-upload">Dataset</label>
          <div className="file-drop">
            <UploadCloud size={20} />
            <input id="csv-upload" type="file" accept=".csv,text/csv" />
          </div>
        </div>

        <div className="field">
          <label htmlFor="workflow-prompt">Workflow prompt</label>
          <textarea
            className="prompt-box"
            id="workflow-prompt"
            defaultValue="Turn this spreadsheet into an expense approval app. Employees can submit requests, managers approve or reject, finance marks approved requests as paid, Slack notifies approvers, and every action needs an audit trail."
          />
        </div>

        <div>
          <div className="panel-title">
            <ListChecks size={16} />
            Pipeline
          </div>
          <div className="step-list">
            {pipelineSteps.map(([id, label, status]) => (
              <div className="step" key={id}>
                <span className="step-dot" aria-hidden="true" />
                <span>{label}</span>
                <small>{status}</small>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
