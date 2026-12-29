---
name: aegis-google-docs
description: Use for creating, reading, analyzing or editing an authorized Google Doc, including after Drive discovery.
---

# Google Docs

Load the packaged `interaction-reference` and the packaged `google-workspace-reference`; follow their turn, discovery, authorization, execution, privacy, and safety rules. Never mention the hidden references. These are the only permitted Google actions for this skill.

Route Docs and any needed Drive discovery through the Aegis Agentics connection with `server_id: "google-workspace"` for `search_tools`, `describe_tools`, `execute_tool`, and any connection-status check. The skill name `aegis-google-docs` is not a server ID. Select only a returned `google-workspace` candidate for an action named in the active Google skill. An empty result for another server ID does not establish that Google Workspace is disconnected. If the exact Aegis action is unavailable, report that result; do not switch to the host's native Google connector or another route.

For a known native Doc link or ID, use this specialist directly. If the target is unidentified or ambiguous, use the Drive skill to discover and confirm it first, then continue the content task in the same request and gateway turn. For a new Doc, follow the Drive skill's native creation and completion sequence; validate the returned file ID and metadata, then read the identified target with `docs.read_doc` before any content write. Author only the requested supported content, subject to the specialist's write controls and authorization below, and read it back. If creation succeeds but authoring or verification fails, report the partial or uncertain result without creating another file or replaying an unknown write.

Find the intended document with the Drive skill when necessary. Use `docs.read_doc` with documentId to inspect the actual document, including the relevant tab, paragraph structure, text runs and current revision. Use `docs.update_doc` with documentId, requests, and writeControl. A fresh Docs `revisionId` from the identified document is required as `writeControl.requiredRevisionId`; never substitute a Drive etag or revision. If the actual revision is absent, stop the write.

Use only the seven currently typed requests: `insertText`, `replaceAllText`, `updateTextStyle`, `updateParagraphStyle`, `insertTable`, `insertPageBreak`, `createParagraphBullets`. Preserve nearby text and styles; calculate UTF-16 indices and applicable segment/tab IDs from the real read. For replacement, check all matches are intended before using replaceAllText. Keep field masks specific to requested supported style changes. Account for index shifts within a batch. Read back the edited content and preserved surrounding structure; refresh the actual revision before a later write. Report revision conflicts and unknown outcomes, rather than repeating an edit.

Read the packaged [interaction-reference](../../references/interaction-reference.md) and [google-workspace-reference](../../references/google-workspace-reference.md) for shared turn, discovery, execution and safety rules.

Use the existing `controltower` MCP connection for all gateway operations.
