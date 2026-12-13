import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
const owner = name => name === 'aegis-google-gmail' ? 'aegis-gmail' : name === 'aegis-google-calendar' ? 'aegis-google-calendar' : 'aegis-google-drive';
const read = (name) => readFileSync(resolve(import.meta.dirname, '../plugins', owner(name), 'skills', name, 'SKILL.md'), 'utf8');
const actions = {
 gmail: 'search_threads get_thread get_message list_labels list_drafts get_draft list_filters create_draft update_draft send_message reply forward label_message label_thread unlabel_message unlabel_thread update_message_labels create_label update_label create_filter trash_message trash_thread untrash_message untrash_thread mark_message_spam mark_thread_spam unmark_message_spam unmark_thread_spam',
 drive: 'search_files get_file_metadata list_recent_files list_shared_drives get_shared_drive_metadata read_file_content download_file_content list_file_revisions create_file copy_file update_file',
 docs: 'read_doc update_doc',
 sheets: 'get_spreadsheet get_values update_values update_formulas append_values insert_dimension batch_clear_values copy_sheet_to_another_spreadsheet update_spreadsheet',
 slides: 'read_presentation read_slide_page read_slide_page_thumbnail update_presentation',
 calendar: 'list_calendars list_events get_event search_events suggest_time',
};
test('six Google skills name exactly the approved canonical actions', () => {
 let count = 0;
 for (const [product, names] of Object.entries(actions)) {
  const found = [...read(`aegis-google-${product}`).matchAll(new RegExp('`' + product + '\\.([a-z_]+)`', 'g'))].map(m => m[1]);
  assert.deepEqual(new Set(found), new Set(names.split(' ')), product); count += new Set(found).size;
 }
 assert.equal(count, 59);
});
test('Google discovery and execution follow current gateway shapes and fail closed', () => {
 const text = read('google-workspace-reference');
 for (const pattern of [/"query":/, /"server_id": "google-workspace"/, /"tools": \[/, /"tool_name":/, /"tool_args":/, /"session_id":/, /"turnToken":/, /result\.content\[\]\.text/, /candidates/, /inputSchema/, /parsed object.s `result`/i, /not.*permission/i, /no arbitrary.*fallback/i, /never.*impersonat/i, /approval.*blocked/is, /unknown outcome/i]) assert.match(text, pattern);
 assert.match(text, /search_tools.*describe_tools/is);
 assert.match(text, /do not (?:send|include).*turnToken.*(?:search_tools|describe_tools)/i);
});
test('Google skills respect provider-specific action and transfer limitations', () => {
 assert.match(read('aegis-google-gmail'), /draftId.*send.*not.*available/is);
 assert.match(read('aegis-google-gmail'), /attachment.*(?:ingress|upload).*not supported/is);
 assert.match(read('aegis-google-drive'), /authorized backend artifact/i);
 assert.match(read('aegis-google-drive'), /sharing.*delet.*comment/is);
 assert.match(read('aegis-google-calendar'), /read.only/i);
 assert.match(read('aegis-google-sheets'), /spreadsheetId.*range.*values/is);
 assert.match(read('aegis-google-docs'), /documentId.*requests.*writeControl/is);
 assert.match(read('aegis-google-slides'), /presentationId.*requests.*writeControl/is);
});

test('documented gateway examples use the installed descriptor keys', () => {
 const text = read('google-workspace-reference');
 const examples = [...text.matchAll(/`(\{ "(?:query|tools|server_id)"[^`]+\})`/g)].map(m => JSON.parse(m[1]));
 assert.equal(examples.length, 3);
 const [search, describe, execute] = examples;
 assert.deepEqual(Object.keys(search).sort(), ['query', 'server_id', 'session_id']);
 assert.deepEqual(Object.keys(describe).sort(), ['session_id', 'tools']);
 assert.deepEqual(Object.keys(describe.tools[0]).sort(), ['server_id', 'tool_name']);
 assert.deepEqual(Object.keys(execute).sort(), ['server_id', 'session_id', 'tool_args', 'tool_name', 'turnToken']);
 assert.equal(search.server_id, 'google-workspace');
 assert.equal(describe.tools[0].server_id, 'google-workspace');
 assert.equal(execute.server_id, 'google-workspace');
});

test('each provider owns its skills and has matching attribution and hidden references', () => {
 for (const [pkg, products] of Object.entries({'aegis-google-drive':['drive','docs','sheets','slides'], 'aegis-gmail':['gmail'], 'aegis-google-calendar':['calendar']})) {
  const local = name => readFileSync(resolve(import.meta.dirname, '../plugins', pkg, 'skills', name, 'SKILL.md'), 'utf8');
  const interaction = local('interaction-reference');
  assert.ok(interaction.includes(`"pluginId": "${pkg}"`));
  assert.ok(interaction.includes('"pluginVersion": "0.1.0"'));
  assert.match(interaction, /FMCap or another installed provider package has already started a valid turn/);
  assert.match(interaction, /same-request handoff to FMCap or another installed provider package/);
  for (const product of products) {
   const text = local(`aegis-google-${product}`);
   assert.ok(text.includes(`\`${pkg}:interaction-reference\``));
   assert.ok(text.includes(`\`${pkg}:google-workspace-reference\``));
  }
  assert.ok(local('google-workspace-reference').includes(`\`${pkg}:interaction-reference\``));
 }
});
