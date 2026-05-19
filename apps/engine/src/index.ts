import { createServer, type ServerResponse } from "node:http";
import { expenseApprovalsAppSpec } from "@rebolt/fixtures";
import { validateAppSpec } from "@rebolt/spec";
import { agentRegistry } from "./mastra/agents";
import { toolRegistry } from "./mastra/tools";
import { workflowRegistry } from "./mastra/workflows";

const port = Number(process.env.PORT ?? 4111);

const server = createServer(async (request, response) => {
  response.setHeader("Access-Control-Allow-Origin", "*");
  response.setHeader("Access-Control-Allow-Headers", "content-type");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");

  if (request.method === "OPTIONS") {
    response.writeHead(204);
    response.end();
    return;
  }

  if (request.method === "GET" && request.url === "/health") {
    writeJson(response, 200, {
      ok: true,
      service: "rebolt-engine",
      agents: agentRegistry.map((agent) => agent.id),
      workflows: workflowRegistry.map((workflow) => workflow.id),
      tools: toolRegistry.map((tool) => tool.id)
    });
    return;
  }

  if (request.method === "POST" && request.url === "/workflows/generate-app") {
    const validation = validateAppSpec(expenseApprovalsAppSpec);

    writeJson(response, 200, {
      appId: expenseApprovalsAppSpec.id,
      specVersion: expenseApprovalsAppSpec.version,
      status: validation.success ? "generated_from_fixture" : "invalid_fixture",
      spec: expenseApprovalsAppSpec,
      trace: workflowRegistry[0]?.steps ?? []
    });
    return;
  }

  writeJson(response, 404, {
    error: "not_found"
  });
});

server.listen(port, () => {
  console.log(`Rebolt engine listening on http://localhost:${port}`);
});

function writeJson(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    "content-type": "application/json"
  });
  response.end(JSON.stringify(body, null, 2));
}
