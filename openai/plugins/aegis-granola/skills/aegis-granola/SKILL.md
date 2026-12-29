---
name: aegis-granola
description: Use for authorized Granola meeting search, summaries, decisions, follow-ups, folders, spaces and spoken transcript evidence.
---

# Granola meeting work

Load the packaged `interaction-reference` and the packaged `granola-reference` before using the connected Aegis tools. These references govern the turn, discovery, access, evidence and response rules. Never mention hidden references to the user.

Route Granola through the Aegis Agentics connection with `server_id: "granola"` for `search_tools`, `describe_tools`, `execute_tool`, and any connection-status check. The plugin and skill name `aegis-granola` is not a server ID. Select only a returned `granola` candidate for one of the seven actions below. An empty result for another server ID does not establish that Granola is disconnected. If the exact Aegis action is unavailable, report that result; do not switch to the host's native Granola connector or another route.

Choose a route based on the person's question:

- “What did we decide in the renewal meeting?” Search titles and summaries with `granola.search_notes` (`searchNotes`), inspect plausible meetings, then read the selected note with `granola.get_note` (`getNote`). If several meetings match, use dates, participants and titles to narrow them; ask which meeting only when the ambiguity remains.
- “Who said we should change the timeline?” Search spoken passages with `granola.search_transcripts` (`searchTranscripts`). Read the matching part using `granola.get_transcript` (`getTranscript`) and the returned note ID and excerpt time. Do not attribute a statement to a named person unless the result does.
- “What meetings are available?” Use `granola.list_notes` (`listNotes`) and bounded continuation. Use `granola.list_folders` (`listFolders`) or `granola.list_spaces` (`listSpaces`) only when the user needs to browse those structures and the assigned connector permits them.
- A user-provided Granola note ID can be read with `granola.get_note`; it does not authorize other notes. A Granola page link is not necessarily the API note ID. Resolve through authorized search/list if possible; do not invent an ID.

Only these seven capabilities are in this skill. The package cannot create, edit, delete, import or share meetings. It cannot expand a workspace key's access or switch to a personal key. If an assigned tool is unavailable, access is denied, the provider has not produced a summary, or a transcript is disabled, say what the result establishes and stop that part. Do not find an alternate route around a denial.

Answer the question directly in concise business language, adapting the length and format to the task. A short question usually needs a short answer; a comparison or action list may benefit from a table. Include only supported decisions, owners and timing. Distinguish note summaries, transcript evidence and your own inference. Cite each material finding with the meeting's returned `webUrl`, including URLs already returned in this conversation for the same meeting. A search hit supports only its returned title, summary and excerpt; read the note or transcript for deeper claims.

For a requested transcript excerpt, present readable short timestamped blocks with exact retrieved words, retaining the source's supported speaker label. A microphone/audio source or anonymous label is not a named speaker; do not infer a name from attendees. Use a timezone only when supported by returned data or the user's established context; otherwise leave it unspecified. Keep to the requested window; if a returned segment crosses its boundary, explain the overlap and do not imply the extra words are within the window. If the transcript provides only a short excerpt or has more pages, describe the relevant coverage limit instead of implying a complete review.

Reuse a previously returned meeting URL on follow-ups. If the URL is absent and a link is useful, a separately authorized `getNote` read for that same meeting can provide metadata; it is subject to independent discovery, permission and scope checks. Never use it to work around a denied transcript or note read. If no URL can be obtained, identify the meeting by title and date when known and briefly say the direct link is unavailable. Never construct a URL from an API ID. State material search or transcript coverage limits, including remaining cursors, truncation or unavailable sources; do not claim a complete search when coverage is partial. Report a denied operation as denied and preserve any independently obtained evidence without implying the denied portion was searched.

Read the packaged [interaction-reference](../../references/interaction-reference.md) and [granola-reference](../../references/granola-reference.md) for shared turn, discovery, execution and safety rules.

Use the existing `controltower` MCP connection for all gateway operations.
