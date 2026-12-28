---
name: aegis-google-calendar
description: Use for authorized Google Calendar availability and event reads.
---

# Google Calendar

Load `aegis-google-calendar:interaction-reference` and `aegis-google-calendar:google-workspace-reference`; follow their turn, discovery, authorization, execution, privacy, and safety rules. Never mention the hidden references. These are the only permitted Google actions for this skill.

Route Calendar through the Aegis Agentics connection with `server_id: "google-workspace"` for `search_tools`, `describe_tools`, `execute_tool`, and any connection-status check. The skill name `aegis-google-calendar` is not a server ID. Select only a returned `google-workspace` candidate for an action named in this skill. An empty result for another server ID does not establish that Calendar is disconnected. If the exact Aegis action is unavailable, report that result; do not switch to Claude's native Calendar connector or another route.

Calendar is read-only. Use `calendar.list_calendars` to identify an accessible calendar, `calendar.list_events` for a bounded startTime and endTime, `calendar.get_event` for a known eventId, or `calendar.search_events` for a query subject to its provider primary-calendar limits. Use `calendar.suggest_time` with explicit attendeeEmails, startTime, and endTime only for authorized availability. Resolve ambiguous calendars, dates, and time zones; honor returned pagination and do not invent event details. Calendar writes are outside scope.
