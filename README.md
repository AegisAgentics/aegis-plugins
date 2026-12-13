# Aegis Connectors Claude plugin

Aegis Connectors provides governed Google Workspace workflows through an existing authorized Control Tower connector. The plugin ships six commands:

- `/aegis-connectors:aegis-google-gmail` — mail and drafts.
- `/aegis-connectors:aegis-google-drive` — find, read, create, copy and organize files.
- `/aegis-connectors:aegis-google-docs` — read and edit documents.
- `/aegis-connectors:aegis-google-sheets` — read and edit spreadsheets.
- `/aegis-connectors:aegis-google-slides` — read and edit presentations.
- `/aegis-connectors:aegis-google-calendar` — read events and availability.

The hidden interaction and Google Workspace references govern turns, discovery, authorization, approvals, evidence and privacy. They are not commands. Google actions depend on deployed capability, current grants and provider readiness. Writes require the requested action and applicable approval; provider approval remains blocked if the host cannot bridge it. Calendar is read-only. Binary upload and mail attachment ingress are unavailable. Download delivery requires an authorized backend artifact.

## Prerequisites and installation

Use Node.js 22 or newer for local checks, Claude Desktop or Claude Code with plugin support, and the Control Tower connector already added and authenticated through Claude's connector settings. Installation does not authenticate a user or grant access. The package contains no MCP server, endpoint settings, credentials, or hooks.

From this repository:

```bash
npm test
npm run verify
claude plugin validate .
claude plugin validate ./plugins/aegis-connectors
claude plugin marketplace add .
claude plugin install aegis-connectors@aegis-connectors --scope user
```

For a temporary session, use `claude --plugin-dir ./plugins/aegis-connectors`. Update with `claude plugin update aegis-connectors@aegis-connectors` and remove with `claude plugin uninstall aegis-connectors@aegis-connectors --scope user`, followed by `claude plugin marketplace remove aegis-connectors`. Connector access is managed separately.

These Google skills moved from Aegis Agentics. Install this package to use their new namespace; knowledge search and status remain in Aegis Agentics. Share only sanitized errors when requesting support; omit credentials, identifiers, source content and connector configuration.
