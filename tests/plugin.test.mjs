import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import test from 'node:test';
import { validateRepository, parseFrontmatter, walkFiles, assertPathWithin } from '../verify.mjs';
const repo = resolve(import.meta.dirname, '..');
const packages = { 'aegis-google-drive': ['aegis-google-drive','aegis-google-docs','aegis-google-sheets','aegis-google-slides'], 'aegis-gmail': ['aegis-google-gmail'], 'aegis-google-calendar': ['aegis-google-calendar'], 'aegis-granola': ['aegis-granola'] };
const fixture = t => { const root = mkdtempSync(resolve(tmpdir(), 'aegis-packages-')); t.after(() => rmSync(root, {recursive:true,force:true})); for (const name of ['plugins','.claude-plugin','package.json']) cpSync(resolve(repo,name), resolve(root,name), {recursive:true}); return root; };
const write = (root,path,text) => { const p=resolve(root,path); mkdirSync(dirname(p),{recursive:true}); writeFileSync(p,text); };
test('repository and each isolated package have complete distinct ownership', t => {
 assert.deepEqual(validateRepository(repo), []);
 const m=JSON.parse(readFileSync(resolve(repo,'.claude-plugin/marketplace.json')));
 assert.equal(m.name,'aegis-connectors'); assert.equal(m.plugins.length,5);
 for (const [name, skills] of Object.entries(packages)) {
  const root=resolve(repo,'plugins',name);
  const manifest=JSON.parse(readFileSync(resolve(root,'.claude-plugin/plugin.json')));
  assert.equal(manifest.name,name); assert.equal(manifest.version,'0.1.1');
  assert.deepEqual(walkFiles(root).filter(p=>p.endsWith('/SKILL.md')).map(p=>p.split('/')[1]).sort(), [...skills,'interaction-reference',name === 'aegis-granola' ? 'granola-reference' : 'google-workspace-reference'].sort());
  const isolated=mkdtempSync(resolve(tmpdir(),'aegis-isolated-')); t.after(()=>rmSync(isolated,{recursive:true,force:true})); cpSync(root,isolated,{recursive:true});
  for (const file of walkFiles(isolated).filter(p=>p.endsWith('/SKILL.md'))) {
   const parsed=parseFrontmatter(readFileSync(resolve(isolated,file),'utf8'));
   for(const match of parsed.body.matchAll(/`(aegis-[a-z-]+):([a-z-]+)`/g)) { assert.equal(match[1],name); assert.ok(walkFiles(isolated).includes(`skills/${match[2]}/SKILL.md`)); }
  }
 }
});
test('validator rejects missing reference, extra skill, stale namespace and mismatched attribution', t => {
 for (const mutation of [
  root => rmSync(resolve(root,'plugins/aegis-gmail/skills/interaction-reference'),{recursive:true}),
  root => write(root,'plugins/aegis-gmail/skills/extra/SKILL.md','---\nname: extra\ndescription: extra\n---\n'),
  root => write(root,'plugins/aegis-gmail/skills/aegis-google-gmail/SKILL.md','---\nname: aegis-google-gmail\ndescription: test\n---\n`aegis-connectors:interaction-reference`'),
  root => {const p=resolve(root,'plugins/aegis-gmail/skills/interaction-reference/SKILL.md'); writeFileSync(p,readFileSync(p,'utf8').replace('"pluginId": "aegis-gmail"','"pluginId": "aegis-connectors"'));},
 ]) {const root=fixture(t); mutation(root); assert.notDeepEqual(validateRepository(root),[]);}
});
test('validator rejects configuration, external research and symlink escapes', t => {
 for (const [path,text] of [['plugins/aegis-gmail/.mcp.json','{}'], ['plugins/aegis-google-drive/README.md','https://connector.example/mcp'], ['plugins/aegis-google-calendar/skills/aegis-google-calendar/SKILL.md','---\nname: aegis-google-calendar\ndescription: test\n---\nSearch the web.']]) { const root=fixture(t); write(root,path,text); assert.notDeepEqual(validateRepository(root),[]); }
 const root=fixture(t); symlinkSync('/etc/passwd',resolve(root,'plugins/aegis-gmail/escape')); assert.match(validateRepository(root).join(),/symbolic link escapes/);
 assert.throws(()=>assertPathWithin('/safe/root','/safe/outside'),/outside repository/);
});


test('validator rejects stale Granola version and attribution', t => {
 for (const [path, oldText, newText] of [
  ['plugins/aegis-granola/.claude-plugin/plugin.json', '"version": "0.1.1"', '"version": "0.1.0"'],
  ['plugins/aegis-granola/skills/interaction-reference/SKILL.md', '"pluginVersion": "0.1.1"', '"pluginVersion": "0.1.0"'],
  ['.claude-plugin/marketplace.json', '"name": "aegis-granola",\n      "description": "Governed Granola meeting discovery, notes and transcripts.",\n      "version": "0.1.1"', '"name": "aegis-granola",\n      "description": "Governed Granola meeting discovery, notes and transcripts.",\n      "version": "0.1.0"'],
 ]) {
  const root = fixture(t); const file = resolve(root, path); const original = readFileSync(file, 'utf8');
  assert.ok(original.includes(oldText)); writeFileSync(file, original.replace(oldText, newText));
  assert.notDeepEqual(validateRepository(root), []);
 }
});
