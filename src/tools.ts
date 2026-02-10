import { jiraClient } from './jira.js';

export const jiraTools = {
    // Search for issues using JQL
   async searchIssues(jql: string, limit: number = 10) {
    const response = await jiraClient.get('/search/jql', { 
        params: { jql, maxResults: limit } 
    });
    return response.data;
},

    // Create a new issue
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

    // Add a comment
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
    }
};