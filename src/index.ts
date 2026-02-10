import 'dotenv/config';
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { jiraTools } from "./tools.js";

const server = new Server(
    { name: "jira-mcp-server", version: "1.0.0" },
    { capabilities: { tools: {} } }
);

// Register all tools
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [
        {
            name: "jira_search",
            description: "Search issues using JQL",
            inputSchema: {
                type: "object",
                properties: { jql: { type: "string" }, limit: { type: "number" } },
                required: ["jql"]
            }
        },
        {
            name: "jira_get_issue",
            description: "Get full details of a specific issue",
            inputSchema: {
                type: "object",
                properties: { issue_key: { type: "string" } },
                required: ["issue_key"]
            }
        },
        {
            name: "jira_get_project_info",
            description: "Get details about a specific Jira project",
            inputSchema: {
                type: "object",
                properties: { project_key: { type: "string" } },
                required: ["project_key"]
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
        },
        {
            name: "jira_add_comment",
            description: "Add a comment to an existing issue",
            inputSchema: {
                type: "object",
                properties: {
                    issue_key: { type: "string" },
                    comment_text: { type: "string" }
                },
                required: ["issue_key", "comment_text"]
            }
        },
        {
            name: "jira_update_status",
            description: "Change the status of an issue using a Transition ID",
            inputSchema: {
                type: "object",
                properties: {
                    issue_key: { type: "string" },
                    transition_id: { type: "string" }
                },
                required: ["issue_key", "transition_id"]
            }
        },
        {
            name: "jira_assign_issue",
            description: "Assign an issue to a specific user account ID",
            inputSchema: {
                type: "object",
                properties: {
                    issue_key: { type: "string" },
                    account_id: { type: "string" }
                },
                required: ["issue_key", "account_id"]
            }
        }
    ]
}));

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
        switch (name) {
            case "jira_search":
                const searchRes = await jiraTools.searchIssues(args?.jql as string, args?.limit as number);
                return { content: [{ type: "text", text: JSON.stringify(searchRes, null, 2) }] };

            case "jira_get_issue":
                const issueRes = await jiraTools.getIssue(args?.issue_key as string);
                return { content: [{ type: "text", text: JSON.stringify(issueRes, null, 2) }] };

            case "jira_get_project_info":
                const projRes = await jiraTools.getProjectInfo(args?.project_key as string);
                return { content: [{ type: "text", text: JSON.stringify(projRes, null, 2) }] };

            case "jira_create_issue":
                const createRes = await jiraTools.createIssue(
                    args?.project_key as string,
                    args?.summary as string,
                    args?.description as string,
                    args?.issue_type as string
                ) as { key: string };
                return { content: [{ type: "text", text: `Issue Created Successfully: ${createRes.key}` }] };

            case "jira_add_comment":
                const commentRes = await jiraTools.addComment(args?.issue_key as string, args?.comment_text as string);
                return { content: [{ type: "text", text: `Comment added to ${args?.issue_key}` }] };

            case "jira_update_status":
                const statusRes = await jiraTools.updateIssueStatus(args?.issue_key as string, args?.transition_id as string);
                return { content: [{ type: "text", text: statusRes.message }] };

            case "jira_assign_issue":
                const assignRes = await jiraTools.assignIssue(args?.issue_key as string, args?.account_id as string);
                return { content: [{ type: "text", text: assignRes.message }] };

            default:
                throw new Error(`Unknown Tool: ${name}`);
        }
    } catch (error: any) {
        console.error("Tool Execution Error:", error.response?.data || error.message);
        return {
            content: [{ type: "text", text: `Jira API Error: ${JSON.stringify(error.response?.data || error.message)}` }],
            isError: true
        };
    }
});

async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Jira MCP Server online via Stdio");
}

main().catch((err) => {
    console.error("Fatal Server Error:", err);
    process.exit(1);
});