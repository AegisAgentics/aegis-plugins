import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
const read = (p) => readFileSync(resolve(import.meta.dirname, '../plugins', p, 'skills/interaction-reference/SKILL.md'), 'utf8');
test('Google turns omit prompts and never consume knowledge welcome', () => {
 const s = read('aegis-google-drive');
 assert.match(s, /omitting `userIntent` entirely/);
 assert.match(s, /Google-only requests never call `welcome_user` or any context hub operation/);
 assert.match(s, /do not mark a knowledge welcome as completed/);
 assert.match(read('aegis-agentics'), /first eligible knowledge request still follows this bootstrap/);
});
test('mixed requests isolate Google inputs and share only the current turn', () => {
 const s = read('aegis-google-drive');
 assert.match(s, /only the narrow Google subtask in discovery queries and tool arguments/);
 assert.match(s, /Never send the full mixed prompt, knowledge material, knowledge results, or private context to Google/);
 assert.match(s, /current `turnToken` for the Google subtask; do not call `begin_turn` again/);
 assert.match(s, /If the Google portion cannot be isolated/);
 assert.match(s, /across connected gateway plugins/);
});
test('gateway failures stop without fallback and tokens stay scoped', () => {
 const s = read('aegis-google-drive');
 assert.match(s, /On explicit error or failed call, stop without retry/);
 assert.match(s, /retry exactly once/);
 assert.match(s, /`turnToken` and `turnCorrelationId` only for the current request/);
 assert.match(s, /fail closed/);
});


test('bidirectional FMCap handoff preserves trusted turn fields', () => {
 const s = read('aegis-google-drive');
 // FMCap starts the request: the Google route accepts its current session and token.
 assert.match(s, /FMCap or another installed provider package has already started a valid turn[\s\S]*?returned `sessionId` and current `turnToken`[\s\S]*?returned `turnCorrelationId` unchanged/);
 // Google starts the request: the receiving FMCap route gets every field it needs.
 assert.match(s, /Read `sessionId`, `turnToken`, and `turnCorrelationId` from that parsed `begin_turn` object/);
 assert.match(s, /pass the actual returned `sessionId`, `turnToken`, and `turnCorrelationId` unchanged/);
 assert.match(s, /do not invent it or hand off an incomplete turn/);
 assert.match(s, /the receiving package must start its own turn under its own attribution/);
 assert.match(s, /Never mix a token with another session/);
});
