# Aegis plugins for Claude

This private marketplace contains two independently installable packages: `aegis-connectors` for governed Google Workspace workflows and `aegis-agentics` for organizational knowledge and status. Install only the packages your team needs. The plugin IDs and marketplace ID `aegis-connectors` remain stable; the neutral repository is `AegisAgentics/aegis-plugins`.

Aegis Connectors supplies `/aegis-connectors:aegis-google-gmail`, `/aegis-connectors:aegis-google-drive`, `/aegis-connectors:aegis-google-docs`, `/aegis-connectors:aegis-google-sheets`, `/aegis-connectors:aegis-google-slides`, and `/aegis-connectors:aegis-google-calendar`. People can also use ordinary prompts. Access and operations depend on the connected service, individual grants and applicable approvals. Calendar is read-only.

## Team setup

A team administrator can register the private repository [AegisAgentics/aegis-plugins](https://github.com/AegisAgentics/aegis-plugins) as a Claude marketplace and assign `aegis-connectors` independently. Assign `aegis-agentics` only where its knowledge features are wanted. Each member must add and authenticate their own authorized Control Tower connector in Claude settings; installation does not authenticate or grant access. The package contains no MCP server, endpoint settings, credentials, or hooks. Users may then ask ordinary questions about their authorized Google data. Do not include secrets in support requests.

For local validation with Node 22 or newer:

```bash
npm test
npm run verify
claude plugin validate .
claude plugin validate ./plugins/aegis-connectors
claude plugin validate ./plugins/aegis-agentics
claude plugin marketplace add .
claude plugin install aegis-connectors@aegis-connectors --scope user
```

The last two commands are optional installation steps. For the generic package use `claude plugin install aegis-agentics@aegis-connectors --scope user`. Update or uninstall either plugin independently using its stable identifier. Connector access is managed separately.

## Source and maintenance

The generic package and its content tests originate from cleaned Aegis Agentics commit `41f6e8e041988ea28104a73fac4a69a5cb37a05e` in `aegis-connectors-split-plan/original`, version 0.5.0, under its `UNLICENSED` terms (see [LICENSE](LICENSE)); namespace and welcome isolation clarifications are recorded in this repository. The Connectors package starts from commit `5102a9d` and is version 0.2.0. Maintain each package's independent version, attribution, changelog and tests when updating it. CI validates both packages from the root.
