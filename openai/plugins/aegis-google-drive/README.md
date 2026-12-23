# Aegis Google Drive

Governed Google Drive, Docs, Sheets and Slides workflows. This package is the ChatGPT and Codex port of the Aegis `aegis-google-drive` package 0.1.1 (aegis-plugins commit `8ab2fae`). It adds skills only: it uses the existing Aegis Control Tower connection, has no MCP server, endpoints, credentials or hooks, and grants no access. Existing grants, gateway rules and provider approvals apply.

Install it from the Aegis connectors marketplace:

```sh
codex plugin add aegis-google-drive@aegis-connectors
```

If this package is not installed, its part of a mixed request is unavailable; other authorized parts may still be answered.
