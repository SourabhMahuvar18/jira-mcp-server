"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jiraTools = void 0;
const jira_js_1 = require("./jira.js");
exports.jiraTools = {
    // Read operations
    async searchIssues(jql, limit = 10) {
        const response = await jira_js_1.jiraClient.get('/search/jql', {
            params: { jql, maxResults: limit }
        });
        return response.data;
    },
    async getIssue(issueKey) {
        const response = await jira_js_1.jiraClient.get(`/issue/${issueKey}`);
        return response.data;
    },
    async getProjectInfo(projectKey) {
        const response = await jira_js_1.jiraClient.get(`/project/${projectKey}`);
        return response.data;
    },
    async getIssueComments(issueKey) {
        const response = await jira_js_1.jiraClient.get(`/issue/${issueKey}/comment`);
        return response.data;
    },
    // Write Operations 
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
    },
    async updateIssueStatus(issueKey, transitionId) {
        await jira_js_1.jiraClient.post(`/issue/${issueKey}/transitions`, {
            transition: { id: transitionId }
        });
        return { message: `Issue ${issueKey} status updated successfully.` };
    },
    async assignIssue(issueKey, accountId) {
        await jira_js_1.jiraClient.put(`/issue/${issueKey}/assignee`, {
            accountId: accountId
        });
        return { message: `Issue ${issueKey} assigned to ${accountId}.` };
    }
};
