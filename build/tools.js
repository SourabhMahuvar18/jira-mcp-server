"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jiraTools = void 0;
const jira_js_1 = require("./jira.js");
exports.jiraTools = {
    // Search for issues using JQL
    async searchIssues(jql, limit = 10) {
        const response = await jira_js_1.jiraClient.get('/search/jql', {
            params: { jql, maxResults: limit }
        });
        return response.data;
    },
    // Create a new issue
    async createIssue(projectKey, summary, description, issueType) {
        const body = {
            fields: {
                project: { key: projectKey },
                summary,
                description: {
                    type: "doc",
                    version: 1,
                    content: [{
                            type: "paragraph",
                            content: [{ type: "text", text: description }]
                        }]
                },
                issuetype: { name: issueType }
            }
        };
        const response = await jira_js_1.jiraClient.post('/issue', body);
        return response.data;
    },
    // Add a comment
    async addComment(issueKey, commentText) {
        const body = {
            body: {
                type: "doc",
                version: 1,
                content: [{
                        type: "paragraph",
                        content: [{ type: "text", text: commentText }]
                    }]
            }
        };
        const response = await jira_js_1.jiraClient.post(`/issue/${issueKey}/comment`, body);
        return response.data;
    }
};
