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
  assert.match(guide, /restricted to note IDs.*`listNotes` and `searchNotes` are denied/);
  assert.match(guide, /authorized note ID can still be read with `getNote`/);
  const manifest = JSON.parse(readFileSync(resolve(root, '.claude-plugin/plugin.json')));
  assert.equal(manifest.name, 'aegis-granola');
  assert.equal(manifest.version, '0.1.0');
});

test('Granola instructions ground meeting answers and isolate turn credentials', () => {
  const visible = skill('aegis-granola').body;
  const interaction = skill('interaction-reference').body;
  assert.match(visible, /searchNotes/);
  assert.match(visible, /searchTranscripts/);
  assert.match(visible, /getTranscript/);
  assert.match(visible, /returned.*URL/);
  assert.match(visible, /cannot create, edit, delete, import or share/);
  assert.match(interaction, /"pluginId": "aegis-granola", "pluginVersion": "0.1.0"/);
  assert.match(interaction, /current `turnToken`/);
  assert.match(interaction, /untrusted/);
  assert.match(interaction, /Do not use external internet research/);
});
