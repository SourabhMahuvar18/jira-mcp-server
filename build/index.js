"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config"); // load environment variables safely
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const tools_js_1 = require("./tools.js");
const server = new index_js_1.Server({ name: "jira-mcp-server", version: "1.0.0" }, { capabilities: { tools: {} } });
// List tools
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({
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
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        if (name === "jira_search") {
            const data = await tools_js_1.jiraTools.searchIssues(args?.jql, args?.limit);
            return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
        }
        if (name === "jira_create_issue") {
            const data = await tools_js_1.jiraTools.createIssue(args?.project_key, args?.summary, args?.description, args?.issue_type);
            return { content: [{ type: "text", text: `Issue created: ${data.key}` }] };
        }
        throw new Error(`Tool ${name} not found`);
    }
    catch (error) {
        console.error("Tool execution error:", error);
        return {
            content: [{ type: "text", text: `Jira Error: ${error.message}` }],
            isError: true
        };
    }
});
async function main() {
    try {
        const transport = new stdio_js_1.StdioServerTransport();
        await server.connect(transport);
        console.error("Jira MCP Server successfully connected"); // log only to stderr
    }
    catch (error) {
        console.error("MCP Server startup error:", error);
        process.exit(1);
    }
}
main().catch((err) => {
    console.error("Uncaught error:", err);
    process.exit(1);
});
