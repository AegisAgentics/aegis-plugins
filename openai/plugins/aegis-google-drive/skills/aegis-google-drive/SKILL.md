---
name: aegis-google-drive
description: Use for authorized Google Drive file discovery and file-level work, including native creation; route Google Docs, Sheets, and Slides content work to the matching specialist.
---

# Google Drive

Load the packaged `interaction-reference` and the packaged `google-workspace-reference`; follow their turn, discovery, authorization, execution, privacy, and safety rules. Never mention the hidden references. These are the only permitted Google actions for this skill.

Route Drive through the Aegis Agentics connection with `server_id: "google-workspace"` for `search_tools`, `describe_tools`, `execute_tool`, and any connection-status check. The skill name `aegis-google-drive` is not a server ID. Select only a returned `google-workspace` candidate for an action named in this skill. An empty result for another server ID does not establish that Drive is disconnected. If the exact Aegis action is unavailable, report that result; do not switch to the host's native Google connector or another route.

Find a specific file using `drive.search_files` or `drive.list_recent_files`, and inspect `drive.get_file_metadata`. Explore authorized shared drives with `drive.list_shared_drives` and `drive.get_shared_drive_metadata`; inspect history with `drive.list_file_revisions`. Read supported content using `drive.read_file_content`. For `drive.download_file_content`, deliver only an authorized backend artifact returned by the service; if delivery is unavailable, say so.

For `drive.search_files.query`, use the Google Drive search syntax. Escape an apostrophe inside a quoted search value with a backslash: `title contains 'Team\'s report'`. Do not use SQL-style doubled apostrophes (`title contains 'Team''s report'`). Preserve an already escaped value, and do not broaden the requested search to work around a syntax error.

## Discovery and content routing

For lookup-only or file-level requests, use Drive and return the identified file or metadata supported by the result. For a known native Doc, Sheet or Slides link or ID, route content reading, analysis or editing directly to `aegis-google-docs`, `aegis-google-sheets` or `aegis-google-slides` respectively. A generic Drive link or an unidentified target requires Drive discovery and metadata to establish its identity and native type first. Search by the user's identifying details, inspect candidates, and ask for clarification if multiple plausible files remain; do not guess or modify one. If no accessible match is found, report that rather than inventing a target. Non-native or unsupported content stays within the permitted Drive reads; do not imply conversion or import exists.

For “find the tracker and explain the decline” or “find the document and edit it,” continue from discovery to the matching specialist in the same request, carrying the identified file ID and relevant task scope. Use the same valid gateway turn and source isolation rules from the shared references. Read the actual content before analysis or changes; metadata alone cannot answer content questions. A denied read or write stops that part; do not route around it. Report completed and blocked portions separately.

## Native creation and completion

For a requested new Doc, Sheet or presentation, use `drive.create_file` once for the blank native file with the validated title and destination `parentId`, and the matching `contentMimeType`: `application/vnd.google-apps.document`, `application/vnd.google-apps.spreadsheet`, or `application/vnd.google-apps.presentation`. Resolve and verify the destination folder through authorized discovery and metadata; if the intended destination is ambiguous or unavailable, clarify or stop before creating. Discover and describe the exact write tool, and honor gateway permissions, grants and approval decisions. Creation does not grant permission for subsequent content writes.

Validate the create result against the described schema and require a nonempty returned file ID before targeting further operations. Read back metadata on that ID to check title, native type and parent; use only a returned or read-back destination for a user-facing link. A `PROVIDER_ACKNOWLEDGED_ONLY` receipt remains provider acknowledgement, not independent proof of creation freshness or association with this invocation, even if metadata matches. If content was requested, hand the returned ID and task scope to the matching specialist in the same request. The specialist reads the new target, obtains its actual applicable revision where required, performs only supported scoped changes under its own write authorization, and reads back the requested content. Report the evidence and any remaining verification limits honestly; a blank file alone does not complete a request for authored content.

If creation is denied, stop. If creation is acknowledged but the ID is missing or invalid, the outcome is uncertain, or metadata cannot establish the target, stop without creating another file; report what is known and what remains unverified. If content authorization, revision, authoring or readback fails after creation, report the partial result and the observed destination when available, distinguishing confirmed content from unknown content. Never repeat creation or replay an unknown write to recover. A request for a blank file needs no content write, but still requires the metadata readback and honest receipt status.

Create a blank native file or folder with `drive.create_file` using the schema-required title, contentMimeType and parentId; copy an existing file with `drive.copy_file` using fileId and parentId. Use `drive.update_file` for approved rename or move only; obtain its fileId and exact, unaltered etag from fresh authorized metadata. A move uses the described parentId field. Drive read results may report `capabilities.canEdit: false` because the operation is read-scoped. This is contextual metadata, not a global authorization decision: for an explicitly requested write, discover and describe the exact write tool and let the gateway authorize it. Never override an actual access denial or obtain access through another route. Verify observed file title, type and parent through authorized readback. For a template copy, check the source and destination IDs differ and verify the copied file rather than changing the original. Sharing, deletion, and comments are outside scope. Binary upload and import are not supported.

Read the packaged [interaction-reference](../../references/interaction-reference.md) and [google-workspace-reference](../../references/google-workspace-reference.md) for shared turn, discovery, execution and safety rules.

Use the existing `controltower` MCP connection for all gateway operations.
