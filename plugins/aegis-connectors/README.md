# Aegis Connectors

Aegis Connectors provides six governed Google Workspace skills: Gmail, Drive, Docs, Sheets, Slides and read-only Calendar. Use `/aegis-connectors:aegis-google-gmail`, `/aegis-connectors:aegis-google-drive`, `/aegis-connectors:aegis-google-docs`, `/aegis-connectors:aegis-google-sheets`, `/aegis-connectors:aegis-google-slides`, or `/aegis-connectors:aegis-google-calendar`.

The authenticated Control Tower connector supplies authorization. Installation does not authenticate users or grant access. Discovery, writes and applicable approvals remain subject to the gateway and provider. A provider approval that the host cannot bridge blocks the action. Binary upload and mail attachment ingress are unavailable; downloads need an authorized backend artifact.

From the repository root, install with `claude plugin marketplace add .` and `claude plugin install aegis-connectors@aegis-connectors --scope user`. Update with `claude plugin update aegis-connectors@aegis-connectors`; uninstall with `claude plugin uninstall aegis-connectors@aegis-connectors --scope user`. The package contains no MCP server, endpoint settings, credentials, or hooks.
