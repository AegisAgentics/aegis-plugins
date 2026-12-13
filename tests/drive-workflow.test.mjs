import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

const skill = (name) => readFileSync(resolve(import.meta.dirname, `../plugins/aegis-google-drive/skills/aegis-google-${name}/SKILL.md`), 'utf8');
const drive = skill('drive');

test('Drive routes discovery and direct native targets to content specialists', () => {
  const routing = drive.split('## Discovery and content routing')[1].split('## Native creation and completion')[0];
  assert.match(routing, /lookup-only[\s\S]*file-level[\s\S]*use Drive/i);
  assert.match(routing, /known native Doc, Sheet or Slides link or ID[\s\S]*directly/i);
  for (const name of ['docs', 'sheets', 'slides']) assert.ok(routing.includes(`aegis-google-${name}`));
  assert.match(routing, /unidentified target requires Drive discovery and metadata/i);
  assert.match(routing, /clarification if multiple plausible files remain/i);
  assert.match(routing, /continue from discovery to the matching specialist in the same request/i);
  assert.match(routing, /actual content before analysis or changes/i);
  assert.match(routing, /denied read or write stops/i);
});

test('native creation targets a validated result, authors content, and reads it back without duplicate retries', () => {
  const creation = drive.split('## Native creation and completion')[1];
  for (const type of ['document', 'spreadsheet', 'presentation']) assert.ok(creation.includes(`application/vnd.google-apps.${type}`));
  assert.match(creation, /validated title and destination `parentId`/);
  assert.match(creation, /destination folder through authorized discovery and metadata/i);
  assert.match(creation, /`drive\.create_file` once[\s\S]*nonempty returned file ID[\s\S]*Read back metadata[\s\S]*matching specialist[\s\S]*reads the new target[\s\S]*revision[\s\S]*scoped changes[\s\S]*reads back the requested content/i);
  assert.match(creation, /PROVIDER_ACKNOWLEDGED_ONLY[\s\S]*not independent proof/i);
  assert.match(creation, /ID is missing or invalid[\s\S]*stop without creating another file/i);
  assert.match(creation, /Never repeat creation or replay an unknown write/i);
});

test('each specialist accepts the identified target and completes its own authoring and readback', () => {
  for (const [name, read] of [['docs', 'docs.read_doc'], ['sheets', 'sheets.get_spreadsheet'], ['slides', 'slides.read_presentation']]) {
    const text = skill(name);
    assert.match(text, /known native .* link or ID[\s\S]*specialist directly/i);
    assert.match(text, /Drive skill to discover and confirm[\s\S]*same request and gateway turn/i);
    assert.ok(text.includes(read));
    assert.match(text, /validate the returned file ID and metadata[\s\S]*before any content write[\s\S]*read it back/i);
    assert.match(text, /partial or uncertain result without creating another file or replaying an unknown write/i);
  }
  assert.match(skill('docs'), /fresh Docs `revisionId`[\s\S]*`writeControl\.requiredRevisionId`/);
  assert.match(skill('slides'), /fresh Slides `revisionId`[\s\S]*`writeControl\.requiredRevisionId`/);
  assert.match(skill('sheets'), /If a requested guard cannot be satisfied, stop/i);
});
