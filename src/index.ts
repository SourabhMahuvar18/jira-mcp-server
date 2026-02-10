import 'dotenv/config'; // load environment variables safely
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { jiraTools } from "./tools.js";

const server = new Server(
  { name: "jira-mcp-server", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

// List tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "jira_search",
      description: "Search issues using JQL",
      inputSchema: {
        type: "object",
        properties: {
          jql: { type: "string" },
          limit: { type: "number" }
        },
        required: ["jql"]
      }
    },
    {
      name: "jira_create_issue",
      description: "Create a new Jira issue",
      inputSchema: {
        type: "object",
        properties: {
          project_key: { type: "string" },
          summary: { type: "string" },
          description: { type: "string" },
          issue_type: { type: "string" }
        },
        required: ["project_key", "summary", "issue_type"]
      }
    }
  ]
}));

// Tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "jira_search") {
      const data = await jiraTools.searchIssues(args?.jql as string, args?.limit as number);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }

    if (name === "jira_create_issue") {
      const data = await jiraTools.createIssue(
        args?.project_key as string,
        args?.summary as string,
        args?.description as string,
        args?.issue_type as string
      ) as { key: string };

      return { content: [{ type: "text", text: `Issue created: ${data.key}` }] };
    }

    throw new Error(`Tool ${name} not found`);
  } catch (error: any) {
    console.error("Tool execution error:", error);
    return {
      content: [{ type: "text", text: `Jira Error: ${error.message}` }],
      isError: true
    };
  }
});

async function main() {
  try {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Jira MCP Server successfully connected"); // log only to stderr
  } catch (error) {
    console.error("MCP Server startup error:", error);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Uncaught error:", err);
  process.exit(1);
});
