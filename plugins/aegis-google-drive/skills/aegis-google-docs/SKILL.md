---
name: aegis-google-docs
description: Use for reading or editing an authorized Google Doc.
---

# Google Docs

Load `aegis-google-drive:interaction-reference` and `aegis-google-drive:google-workspace-reference`; follow their turn, discovery, authorization, execution, privacy, and safety rules. Never mention the hidden references. These are the only permitted Google actions for this skill.

Find the intended document with the Drive skill when necessary. Use `docs.read_doc` with documentId to inspect the actual document, including the relevant tab, paragraph structure, text runs and current revision. Use `docs.update_doc` with documentId, requests, and writeControl. A fresh Docs `revisionId` from the identified document is required as `writeControl.requiredRevisionId`; never substitute a Drive etag or revision. If the actual revision is absent, stop the write.

Use only the seven currently typed requests: `insertText`, `replaceAllText`, `updateTextStyle`, `updateParagraphStyle`, `insertTable`, `insertPageBreak`, `createParagraphBullets`. Preserve nearby text and styles; calculate UTF-16 indices and applicable segment/tab IDs from the real read. For replacement, check all matches are intended before using replaceAllText. Keep field masks specific to requested supported style changes. Account for index shifts within a batch. Read back the edited content and preserved surrounding structure; refresh the actual revision before a later write. Report revision conflicts and unknown outcomes, rather than repeating an edit.
