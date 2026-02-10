import 'dotenv/config';
import axios from 'axios';

const JIRA_URL = process.env.JIRA_URL;
const EMAIL = process.env.JIRA_EMAIL;
const TOKEN = process.env.JIRA_API_TOKEN;

if (!JIRA_URL || !EMAIL || !TOKEN) {
    console.error("Error: Missing Jira environment variables in .env");
}


const auth = Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64');

export const jiraClient = axios.create({
    baseURL: `${JIRA_URL}/rest/api/3`,
    headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    }
});