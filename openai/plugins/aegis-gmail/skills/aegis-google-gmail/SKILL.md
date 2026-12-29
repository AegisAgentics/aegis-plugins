---
name: aegis-google-gmail
description: Use for authorized Gmail search, reading, drafts, sending, labels, filters, trash, and spam and questions about supported capabilities, limitations, or availability.
---

# Google Gmail

Load the packaged `interaction-reference` and the packaged `google-workspace-reference`; follow their turn, discovery, authorization, execution, privacy, and safety rules. Never mention the hidden references. These are the only permitted Google actions for this skill.

Route Gmail through the Aegis Agentics connection with `server_id: "google-workspace"` for `search_tools`, `describe_tools`, `execute_tool`, and any connection-status check. The skill name `aegis-google-gmail` is not a server ID. Select only a returned `google-workspace` candidate for an action named in this skill. An empty result for another server ID does not establish that Gmail is disconnected. If the exact Aegis action is unavailable, report that result; do not switch to the host's native Gmail connector or another route.

Search using `gmail.search_threads`, then select and inspect with `gmail.get_thread` or `gmail.get_message`. List mailbox metadata with `gmail.list_labels`, `gmail.list_drafts`, `gmail.get_draft`, or `gmail.list_filters`; handle pagination. Use returned IDs only for the selected resource.

For an explicitly requested draft, use `gmail.create_draft` or inspect the target with `gmail.get_draft` before `gmail.update_draft`; honor the backend attachment-preservation policy. The `draftId` send variant is not available; do not send a draft using it. For new mail use `gmail.send_message`; for a selected message use `gmail.reply` or `gmail.forward`. Resolve recipients including CC/BCC, reply-all, subject, and effective content before dispatch. Gmail attachment ingress or upload is not supported; never invent attachment fields.

Organize selected items using `gmail.label_message`, `gmail.label_thread`, `gmail.unlabel_message`, `gmail.unlabel_thread`, or `gmail.update_message_labels`; inspect actual labels first when needed. Use `gmail.create_label`, `gmail.update_label`, or `gmail.create_filter` only for the requested label or rule; persistent filters need particular care. Use `gmail.trash_message`, `gmail.untrash_message`, `gmail.untrash_thread`, `gmail.mark_message_spam`, `gmail.unmark_message_spam`, or `gmail.unmark_thread_spam` only on the selected items, subject to authorization and runtime restrictions. `gmail.trash_thread` and `gmail.mark_thread_spam` are unavailable: a new message can arrive in the thread after approval, so the backend blocks these actions. Tell the user the requested thread action could not be performed. Do not expand a thread request into mass per-message mutations, even after enumerating its messages. A separately requested, specifically selected message action remains subject to the usual authorization and safety rules. Permanent deletion is outside scope. A provider human-approval requirement for trash or spam operations is not the audit policy. Do not replace a blocked trash/spam operation with label changes or another route. For successful mailbox writes other than the acknowledgement-only Spam actions below, read back the selected message, thread, draft, label or filter when authorized; check the actual resulting labels rather than assuming restoration also restores INBOX. If the read is unavailable or incomplete, state that limitation.

## Spam acknowledgement

When a successful Spam mark or unmark result contains `verification: PROVIDER_ACKNOWLEDGED_ONLY`, report that Google acknowledged the requested action and that its Spam state was not independently verified. Google filters Spam content from the MCP read surface. Do not fetch or search for filtered content to prove the change, or infer a state from a missing item or label. This result is different from `EXECUTION_OUTCOME_UNKNOWN`; an ambiguous or failed write remains unknown or failed and must not be replayed.

Unmarking Spam does not restore INBOX. If the user requested the Inbox, apply its label as a separate authorized action. Once content is available again, an authorized normal read may verify that separate change; an unavailable read does not justify repeating the acknowledged Spam operation.

Read the packaged [interaction-reference](../../references/interaction-reference.md) and [google-workspace-reference](../../references/google-workspace-reference.md) for shared turn, discovery, execution and safety rules.

Use the existing `controltower` MCP connection for all gateway operations.
