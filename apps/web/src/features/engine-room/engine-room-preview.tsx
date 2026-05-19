import { Braces, RadioTower, Route, ShieldCheck } from "lucide-react";
import { expenseApprovalsAppSpec } from "@rebolt/fixtures";

const traceItems = [
  ["schema_designer", "11 fields inferred, 2 PII fields marked"],
  ["workflow_designer", "7 states, 7 deterministic transitions"],
  ["policy_designer", "3 roles, action allowlists generated"],
  ["qa_reviewer", "pass, 2 warnings, 1 open question"]
];

const connectorItems = expenseApprovalsAppSpec.connectors.slice(0, 3);

export function EngineRoomPreview() {
  return (
    <section className="panel engine">
      <div className="panel-header">
        <span className="panel-title">
          <ShieldCheck size={17} />
          Engine Room
        </span>
        <span className="badge blue">validated</span>
      </div>
      <div className="panel-body stack">
        <div className="metric-grid">
          <div className="metric">
            <span className="metric-label">Spec</span>
            <span className="metric-value">v1</span>
          </div>
          <div className="metric">
            <span className="metric-label">Audits</span>
            <span className="metric-value">12</span>
          </div>
          <div className="metric">
            <span className="metric-label">Traces</span>
            <span className="metric-value">6</span>
          </div>
        </div>

        <div>
          <div className="panel-title">
            <Route size={16} />
            Trace
          </div>
          <div className="trace-list">
            {traceItems.map(([agent, summary]) => (
              <div className="trace-item" key={agent}>
                <strong>{agent}</strong>
                <p>{summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="panel-title">
            <RadioTower size={16} />
            Connector outbox
          </div>
          <div className="connector-list">
            {connectorItems.map((connector) => (
              <div className="connector-item" key={connector.id}>
                <strong>{connector.label}</strong>
                <p>{connector.type}</p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="panel-title">
            <Braces size={16} />
            AppSpec
          </div>
          <pre className="code-block">
            {JSON.stringify(
              {
                id: expenseApprovalsAppSpec.id,
                version: expenseApprovalsAppSpec.version,
                entities: expenseApprovalsAppSpec.entities.map((entity) => entity.name),
                workflows: expenseApprovalsAppSpec.workflows.map((workflow) => workflow.id),
                connectors: expenseApprovalsAppSpec.connectors.map((connector) => connector.type)
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </section>
  );
}
