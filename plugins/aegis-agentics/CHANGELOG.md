# 0.5.0 — 2026-12-13

- Marketplace import: clarify independent knowledge welcome and mixed-source isolation; qualify internal skill references.

- Move Google Workspace skills to Aegis Connectors in `AegisAgentics/aegis-connectors-claude-plugin`. Install that plugin and use its `aegis-connectors` namespace for those workflows.
- Retain knowledge search and status with their shared interaction guidance.

# 0.4.3 — 2026-12-13

- Correct Sheets formatting examples to use reviewed leaf masks and stop affected writes when the live descriptor conflicts. Approval cannot bypass a schema mismatch.
- Explain blocked Gmail whole-thread trash and spam operations and prevent per-message or label workarounds.
- Apply shared receipt and readback rules across Google writes, including acknowledgement-only and unknown outcomes.
- Load app-specific restrictions for capability questions and give concise analyst answers with source ranges and verified artifact links.
- Add pinned contract fixtures and focused regressions for nested requests, runtime restrictions, receipt evidence and skill selection.

# 0.4.0

Clarifies native Google confirmation handling and final-result verification. The host owns approval continuation; skills retain governed discovery and execution and do not create approval state.

# 0.4.0

- Guide Slides authoring through source and layout inspection, template preservation, scoped edits, structural readback and rendered review. Preserve revision and unknown-outcome safeguards.

# 0.3.1

- Clarify Google audit logging, gateway confirmation and native provider approval as separate outcomes.
- Follow the current Sheets optional revision guard, bounded reads and typed formatting/chart contracts; preserve explicit concurrency guards.
- Verify formulas, structure and copied content through separate reads, and treat Drive read-scoped edit metadata as contextual.

# 0.3.0

- Add governed Google Workspace skills for Gmail, Drive, Docs, Sheets, Slides, and read-only Calendar through the existing connector. Availability depends on deployed capabilities and grants.
- Preserve knowledge collection boundaries and provider approval requirements.

# Changelog

## 0.2.5 — 2026-09-23

- Read `execute_tool` capability data directly from the parsed JSON result while preserving the structured `welcome_user` MCP App response.

## 0.2.4 — 2026-09-23

- Read `begin_turn` and `execute_tool` envelopes from their JSON text content while preserving the structured `welcome_user` MCP App response.
- Retained one bounded retry for malformed or incomplete successful `begin_turn` content without waiting or rediscovering tools.

## 0.2.3 — 2026-09-23

- Separated consecutive citation links with commas so their numeric labels cannot merge in Claude Desktop.
- Preserved exact viewer destinations and omission of references without usable destinations.

## 0.2.2 — 2026-09-23

- Added one bounded `begin_turn` retry when a successful result genuinely lacks a usable session or turn value.
- Prevented the normal Claude Desktop success summary from triggering retries, waits, or tool rediscovery.

## 0.2.1 — 2026-09-22

- Fixed successful `begin_turn` calls being mistaken for missing responses when Claude Desktop renders only the generic success summary.

## 0.2.0 — 2026-09-22

- Renamed the visible commands to `aegis-knowledge-search` and `aegis-status`.
- Replaced the packaged Artifact renderer with the connector-owned `welcome_user` MCP App.
- Added strict structured `begin_turn` handling and exact reuse of authorized collection IDs.
- Omit citations when evidence has no usable viewer destination.

## 0.1.0 — 2026-09-22

- Added the visible `knowledge-search` and `status` skills.
- Added hidden shared interaction and one-time welcome support.
- Added single-collection grounding, evidence citations, safe failure behavior, and read-only boundaries.
- Added a static validated welcome renderer and repository verification suite.
