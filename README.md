jira-mcp-server/
 ├── src/
 │    ├── index.ts      # The "Brain": Starts the server and routes requests
 │    ├── jira.ts       # The "Messenger": Handles the Axios calls to Jira
 │    └── tools.ts      # The "Toolbox": Defines the logic for each Jira action
 ├── .env               # Your Secrets (API Keys)
 ├── package.json       # Project dependencies
 └── tsconfig.json      # TypeScript configuration