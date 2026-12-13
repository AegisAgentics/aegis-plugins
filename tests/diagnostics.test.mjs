import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const providers = ['aegis-google-drive', 'aegis-gmail', 'aegis-google-calendar'];
const readReference = (provider, name) => readFileSync(new URL(`../plugins/${provider}/skills/${name}/SKILL.md`, import.meta.url), 'utf8');

test('each provider protects diagnostics while explaining observed failures', () => {
  for (const provider of providers) {
    for (const name of ['interaction-reference', 'google-workspace-reference']) {
      const text = readReference(provider, name);
      assert.match(text, /session, turn, request or correlation identifiers, tokens/);
      assert.match(text, /private payloads/);
      assert.match(text, /even (?:when the user asks for diagnostics or why an action failed|for diagnostics)/);
      assert.match(text, /observed condition in plain business language/);
      assert.match(text, /actionable next step supported by that condition/);
      assert.match(text, /cause is unknown, say so without guessing/);
      assert.doesNotMatch(text, /Include internal request IDs, session IDs, tool names, or execution traces/);
    }
  }
});
