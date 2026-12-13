import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

// These are static contract checks, not backend execution or model acceptance tests.
const fixture = JSON.parse(readFileSync(resolve(import.meta.dirname, 'fixtures/google-workspace-contracts.json')));
const skill = name => readFileSync(resolve(import.meta.dirname, '../plugins', name === 'aegis-google-gmail' ? 'aegis-gmail' : 'aegis-google-drive', 'skills', name, 'SKILL.md'), 'utf8');
const requests = fixture.sheetsRequests.items.oneOf;
const repeat = requests.find(x => x.properties.repeatCell).properties.repeatCell;

const bold = 'userEnteredFormat.textFormat.bold';
test('schema encodes exact leaf masks, and skill preserves neighboring cells and formatting', () => {
 const fields = repeat.properties.fields;
 const acceptsMask = v => new RegExp(fields.pattern).test(v) && fields.allOf.every(x => !new RegExp(x.not.pattern).test(v));
 assert.ok(acceptsMask(bold));
 for (const mask of ['userEnteredFormat', 'userEnteredFormat.textFormat', '*', `${bold},${bold}`]) assert.equal(acceptsMask(mask), false, mask);
 const condition = repeat.allOf.find(x => new RegExp(x.if.properties.fields.pattern).test(bold));
 assert.ok(condition);
 const requiredBold = condition.then.properties.cell.properties.userEnteredFormat.properties.textFormat;
 assert.deepEqual(requiredBold.required, ['bold']);
 assert.deepEqual(condition.else.not, condition.then);
 const format = repeat.properties.cell.properties.userEnteredFormat.properties;
 assert.ok(format.numberFormat.required.includes('type'));
 const text = skill('aegis-google-sheets');
 for (const p of [/userEnteredFormat\.textFormat\.bold/, /exactly matching all supplied nonempty format leaves/i, /unrelated formatting on the same cells is preserved/i, /tightly bounded range to preserve adjacent cells/i, /required number-format type/i]) assert.match(text, p);
});
test('merge is unavailable while unmerge and the other supported batches remain available', () => {
 assert.deepEqual(requests.map(x => Object.keys(x.properties)[0]), ['addSheet','updateSheetProperties','repeatCell','unmergeCells','updateDimensionProperties','addChart']);
 assert.match(fixture.backendExcerpts[1], /if "mergeCells" in request:[\s\S]*?raise Blocked\("GOOGLE_INPUT_REJECTED"\)/);
 assert.match(skill('aegis-google-sheets'), /Merging cells is unavailable; do not submit `mergeCells`/);
});
test('blocked Gmail thread mutations and supported neighboring actions are distinguished', () => {
 assert.match(fixture.backendExcerpts[0], /a in \{"trash_thread", "mark_thread_spam"\}:[\s\S]*?raise Blocked\("GOOGLE_THREAD_SCOPE_UNAVAILABLE"\)/);
 const text = skill('aegis-google-gmail');
 assert.match(text, /`gmail\.trash_thread` and `gmail\.mark_thread_spam` are unavailable/);
 assert.match(text, /Do not expand a thread request into mass per-message mutations/i);
 assert.match(text, /Do not replace a blocked trash\/spam operation with label changes or another route/i);
 for (const n of ['trash_message','untrash_message','untrash_thread','mark_message_spam','unmark_message_spam','unmark_thread_spam']) assert.match(text, new RegExp('`gmail\\.' + n + '`'));
});
test('all marker-bearing receipts and unmarked Sheets receipts follow the evidence rule', () => {
 const outputs = fixture.outputs;
 const markers = Object.entries(outputs).filter(([,s]) => s.verification);
 assert.equal(markers.length, 19);
 for (const [name,s] of markers) {
  const v = s.verification;
  assert.ok(v.const === 'PROVIDER_ACKNOWLEDGED_ONLY' || v.enum?.includes('PROVIDER_ACKNOWLEDGED_ONLY'), name);
  assert.match(JSON.stringify(s), /acknowledg/i, name);
 }
 for (const name of ['sheets.update_values','sheets.update_formulas']) {
  assert.equal(outputs[name].verification, null);
  assert.match(outputs[name].content.description, /schema alone does not verify requested cell effects/);
  assert.ok(outputs[name].content.anyOf.length > 0);
 }
 const text = skill('google-workspace-reference');
 for (const p of [/including `verification: PROVIDER_ACKNOWLEDGED_ONLY`/i, /unmarked receipt is not automatically verified/i, /authorized independent observation/i, /Never automatically replay an uncertain mutation/i, /readback is partial/i]) assert.match(text, p);
});

test('analyst answers cite returned source and output URLs with precise scope', () => {
 const text = skill('google-workspace-reference');
 for (const p of [/actual inline Markdown links to the returned source URLs/i, /exact workbook, tab and cell or range/i, /one link per changed artifact/i, /only URLs returned by the governed tools or authorized readback/i, /Do not manufacture a URL from an ID/i, /link establishes neither the content nor the success/i]) assert.match(text, p);
});

test('conflicting live formatting descriptors stop the affected write', () => {
 const text = skill('aegis-google-sheets');
 assert.match(text, /examples describe the reviewed leaf-mask binding/i);
 assert.match(text, /report the version mismatch and stop the affected write/i);
 assert.match(text, /Do not substitute a broad replacement mask/i);
});

test('capability questions load app restrictions before interpreting catalogue entries', () => {
 const shared = skill('interaction-reference');
 assert.match(shared, /including questions about what Aegis can do/i);
 assert.match(shared, /load each relevant Google app skill/i);
 for (const name of ['gmail','sheets']) assert.match(skill('aegis-google-' + name), /questions about supported capabilities, limitations, or availability/i);
});
