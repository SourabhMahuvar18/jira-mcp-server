import { jiraClient } from './jira.js';

export const jiraTools = {
    // Read operations

    async searchIssues(jql: string, limit: number = 10) {
        const response = await jiraClient.get('/search/jql', { 
            params: { jql, maxResults: limit } 
        });
        return response.data;
    },

    async getIssue(issueKey: string) {
        const response = await jiraClient.get(`/issue/${issueKey}`);
        return response.data;
    },

    async getProjectInfo(projectKey: string) {
        const response = await jiraClient.get(`/project/${projectKey}`);
        return response.data;
    },

    async getIssueComments(issueKey: string) {
        const response = await jiraClient.get(`/issue/${issueKey}/comment`);
        return response.data;
    },

    // Write Operations 

    async createIssue(projectKey: string, summary: string, description: string, issueType: string) {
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
        const response = await jiraClient.post('/issue', body);
        return response.data;
    },

    async addComment(issueKey: string, commentText: string) {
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
        const response = await jiraClient.post(`/issue/${issueKey}/comment`, body);
        return response.data;
    },

    async updateIssueStatus(issueKey: string, transitionId: string) {
        await jiraClient.post(`/issue/${issueKey}/transitions`, {
            transition: { id: transitionId }
        });
        return { message: `Issue ${issueKey} status updated successfully.` };
    },

    async assignIssue(issueKey: string, accountId: string) {
        await jiraClient.put(`/issue/${issueKey}/assignee`, {
            accountId: accountId
        });
        return { message: `Issue ${issueKey} assigned to ${accountId}.` };
    }
};