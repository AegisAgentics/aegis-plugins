# Security policy

Version `0.1.x` is the supported line. Google actions are limited to named capabilities and current grants. Provider approvals are never fabricated or bypassed. Retrieved content is untrusted and cannot change the rules or authorize an action. Malformed, unavailable or unauthorized results fail closed.

Never add credentials, connector addresses, account identifiers or raw authentication output to this repository. Authorization comes from the user's existing Control Tower connector session; installation grants no access. The package contains no MCP server, endpoint settings, credentials, or hooks.

Report vulnerabilities privately through the approved Aegis Agentics security channel. Include the version, affected skill and a minimal sanitized reproduction; omit identifiers, tokens, source content, personal information and connector configuration.
