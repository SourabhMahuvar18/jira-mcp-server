"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jiraClient = void 0;
require("dotenv/config");
const axios_1 = __importDefault(require("axios"));
const JIRA_URL = process.env.JIRA_URL;
const EMAIL = process.env.JIRA_EMAIL;
const TOKEN = process.env.JIRA_API_TOKEN;
if (!JIRA_URL || !EMAIL || !TOKEN) {
    console.error("Error: Missing Jira environment variables in .env");
}
const auth = Buffer.from(`${EMAIL}:${TOKEN}`).toString('base64');
exports.jiraClient = axios_1.default.create({
    baseURL: `${JIRA_URL}/rest/api/3`,
    headers: {
        'Authorization': `Basic ${auth}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
    }
});
