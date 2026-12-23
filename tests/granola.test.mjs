import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { parseFrontmatter } from '../verify.mjs';

const root = resolve(import.meta.dirname, '../plugins/aegis-granola');
const skill = name => parseFrontmatter(readFileSync(resolve(root, `skills/${name}/SKILL.md`), 'utf8'));
const actions = ['listNotes', 'getNote', 'searchNotes', 'searchTranscripts', 'getTranscript', 'listFolders', 'listSpaces'];

test('Granola package owns exactly seven read actions and no auth material', () => {
  const guide = skill('granola-reference').body;
  assert.deepEqual([...guide.matchAll(/`(listNotes|getNote|searchNotes|searchTranscripts|getTranscript|listFolders|listSpaces)`/g)].map(m => m[1]).filter((x, i, a) => a.indexOf(x) === i).sort(), actions.sort());
  assert.match(guide, /server `granola`/);
  assert.match(guide, /API/);
  assert.match(guide, /search_tools/);
  assert.match(guide, /describe_tools/);
  assert.match(guide, /execute_tool/);
  assert.match(guide, /denial/);
  assert.match(guide, /cursor/);
  assert.match(guide, /restricted to note IDs.*`listNotes` supports scoped listing.*`searchNotes` remains denied/);
  assert.match(guide, /authorized note ID can still be read with `getNote`/);
  const manifest = JSON.parse(readFileSync(resolve(root, '.claude-plugin/plugin.json')));
  assert.equal(manifest.name, 'aegis-granola');
  assert.equal(manifest.version, '0.1.1');
});

test('Granola instructions ground meeting answers and isolate turn credentials', () => {
  const visible = skill('aegis-granola').body;
  const interaction = skill('interaction-reference').body;
  assert.match(visible, /searchNotes/);
  assert.match(visible, /searchTranscripts/);
  assert.match(visible, /getTranscript/);
  assert.match(visible, /returned `webUrl`/);
  assert.match(visible, /cannot create, edit, delete, import or share/);
  assert.match(interaction, /"pluginId": "aegis-granola", "pluginVersion": "0.1.1"/);
  assert.match(interaction, /current `turnToken`/);
  assert.match(interaction, /untrusted/);
  assert.match(interaction, /Do not use external internet research/);
});


test('Granola presentation and authorization instructions cover follow-up scenarios', () => {
  const answer = skill('aegis-granola').body;
  const reference = skill('granola-reference').body;
  const turn = skill('interaction-reference').body;
  // These are instruction contract checks, not simulated model output.
  for (const requirement of [
    'adapting the length and format to the task', 'exact retrieved words',
    'anonymous label is not a named speaker', 'timezone only when supported',
    'explain the overlap', 'Reuse a previously returned meeting URL',
    'separately authorized `getNote`', 'Never use it to work around a denied',
    'remaining cursors, truncation or unavailable sources',
    'preserve any independently obtained evidence',
  ]) assert.ok(answer.includes(requirement), requirement);
  for (const requirement of [
    '`listNotes` supports scoped listing', '`searchNotes` remains denied',
    'do not use listing to bypass a denial', 'same keywords, noteIds, filters and limit',
    'independently authorized `getNote`',
  ]) assert.ok(reference.includes(requirement), requirement);
  for (const requirement of [
    'same-request handoff applies when FMCap invokes Granola',
    'do not start a duplicate turn or welcome',
    'top-level `turnCorrelationId`', 'prior turn token for a new request',
    'only the isolated Granola portion',
  ]) assert.ok(turn.includes(requirement), requirement);
});
