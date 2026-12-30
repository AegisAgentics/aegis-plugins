---
name: aegis-google-slides
description: Use for creating, reading, analyzing or editing an authorized Google Slides presentation, including after Drive discovery.
---

# Google Slides

Load the packaged `interaction-reference` and the packaged `google-workspace-reference`; follow their turn, discovery, authorization, execution, privacy, and safety rules. Never mention the hidden references. These are the only permitted Google actions for this skill.

Route Slides and any needed Drive discovery through the Aegis Agentics connection with `server_id: "google-workspace"` for `search_tools`, `describe_tools`, `execute_tool`, and any connection-status check. The skill name `aegis-google-slides` is not a server ID. Select only a returned `google-workspace` candidate for an action named in the active Google skill. An empty result for another server ID does not establish that Google Workspace is disconnected. If the exact Aegis action is unavailable, report that result; do not switch to the host's native Google connector or another route.

For a known native presentation link or ID, use this specialist directly. If the target is unidentified or ambiguous, use the Drive skill to discover and confirm it first, then continue the content task in the same request and gateway turn. For a new presentation, follow the Drive skill's native creation and completion sequence; validate the returned file ID and metadata, then read the identified target with `slides.read_presentation` before any content write. Author only the requested supported content, subject to the specialist's write controls and authorization below, and read it back. If creation succeeds but authoring or verification fails, report the partial or uncertain result without creating another file or replaying an unknown write.

## Authoring workflow

1. Find the presentation with the Drive skill when needed. Inspect the source and destination with `slides.read_presentation`, `slides.read_slide_page`, or `slides.read_slide_page_thumbnail`. In presentation and page reads, request specific hierarchical fields for the current revision, page size, page/object IDs, layout, text and styles. For template work, identify matching layouts or exemplars and inspect their rendered appearance when available.
2. Preserve the template's typography, colors, hierarchy, geometry and reusable objects unless the requested change requires otherwise. Copy the template only when requested through the authorized Drive skill, then edit the identified copy rather than the source. Edit existing text and shapes in place where possible. For new slides and shapes, follow the inspected layout, use measured page dimensions and explicit supported transforms, and keep text editable, legible and within the page.
3. Use `slides.update_presentation` with presentationId, requests, and writeControl. Follow the described inputSchema and use only the six currently typed requests: `createSlide`, `createShape`, `insertText`, `replaceAllText`, `updateTextStyle`, `updatePageElementTransform`. Scope changes to intended pages, objects and text ranges; inspect all replaceAllText matches. Use returned IDs for existing objects and schema-allowed new IDs for objects created by the batch. Individual slide duplication, deletion, reordering and image upload are not available under this binding. A fresh Slides `revisionId` from the identified presentation is required as `writeControl.requiredRevisionId`; never substitute a Drive etag or revision. If the actual revision is absent, stop the write.
4. Check the receipt and independently read back changed text, styles, geometry and relevant preserved scope. Inspect actual rendered imagery of changed and new slides when available for clipping, overlap, readability and fidelity. A thumbnail URL alone is not a visual review. Fix concrete defects only with supported, authorized changes and a fresh revision. Report structural verification separately from visual review, including any unavailable visual checks. Report conflicts and unknown outcomes; never replay an unknown write, even as a smaller batch.

Read the packaged [interaction-reference](../../references/interaction-reference.md) and [google-workspace-reference](../../references/google-workspace-reference.md) for shared turn, discovery, execution and safety rules.

Use the existing `controltower` MCP connection for all gateway operations.
