---
name: aegis-granola
description: Use for authorized Granola meeting search, summaries, decisions, follow-ups, folders, spaces and spoken transcript evidence.
---

# Granola meeting work

Load `aegis-granola:interaction-reference` and `aegis-granola:granola-reference` before using the connected Aegis tools. These references govern the turn, discovery, access, evidence and response rules. Never mention hidden references to the user.

Choose a route based on the person's question:

- “What did we decide in the renewal meeting?” Search titles and summaries with `granola.search_notes` (`searchNotes`), inspect plausible meetings, then read the selected note with `granola.get_note` (`getNote`). If several meetings match, use dates, participants and titles to narrow them; ask which meeting only when the ambiguity remains.
- “Who said we should change the timeline?” Search spoken passages with `granola.search_transcripts` (`searchTranscripts`). Read the matching part using `granola.get_transcript` (`getTranscript`) and the returned note ID and excerpt time. Do not attribute a statement to a named person unless the result does.
- “What meetings are available?” Use `granola.list_notes` (`listNotes`) and bounded continuation. Use `granola.list_folders` (`listFolders`) or `granola.list_spaces` (`listSpaces`) only when the user needs to browse those structures and the assigned connector permits them.
- A user-provided Granola note ID can be read with `granola.get_note`; it does not authorize other notes. A Granola page link is not necessarily the API note ID. Resolve through authorized search/list if possible; do not invent an ID.

Only these seven capabilities are in this skill. The package cannot create, edit, delete, import or share meetings. It cannot expand a workspace key's access or switch to a personal key. If an assigned tool is unavailable, access is denied, the provider has not produced a summary, or a transcript is disabled, say what the result establishes and stop that part. Do not find an alternate route around a denial.

Answer in business language. Summarize decisions and action items only from the returned note or transcript, identifying owner and timing only when present. Cite each material finding with the `webUrl` returned for that meeting when present. A search hit alone supports only its returned title, summary and excerpt; read the note or transcript for deeper claims. If no URL is returned, identify the meeting by title and date and say a direct link is unavailable; never construct a URL from an API ID. Keep title/summary findings distinct from things actually heard in a transcript. If only a short excerpt was read, say the conclusion is based on that excerpt. Never fill in missing sections or silently claim a complete search when a cursor remains.
