import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const pluginsRoot = resolve(root, 'openai/plugins');
const PACKAGES = {
  'aegis-google-drive': ['aegis-google-docs', 'aegis-google-drive', 'aegis-google-sheets', 'aegis-google-slides'],
  'aegis-gmail': ['aegis-google-gmail'],
  'aegis-google-calendar': ['aegis-google-calendar'],
  'aegis-granola': ['aegis-granola'],
};
const SECOND_REF = (pkg) => (pkg === 'aegis-granola' ? 'granola-reference' : 'google-workspace-reference');
const APP = { apps: { controltower: { id: 'asdk_app_6b33fc0200b48191a1659e4d1c6924fe', required: true } } };
const marketplace = JSON.parse(readFileSync(resolve(root, '.agents/plugins/marketplace.json'), 'utf8'));

for (const [pkg, skills] of Object.entries(PACKAGES)) {
  const dir = resolve(pluginsRoot, pkg);

  test(`${pkg} has a ChatGPT manifest bound to the controltower app`, () => {
    const manifest = JSON.parse(readFileSync(resolve(dir, 'plugin.json'), 'utf8'));
    assert.equal(manifest.name, pkg);
    assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
    assert.equal(manifest.extensions['com.openai'].apps, './.app.json');
    assert.ok(manifest.extensions['com.openai'].interface.displayName);
    const app = JSON.parse(readFileSync(resolve(dir, '.app.json'), 'utf8'));
    assert.deepEqual(app, APP, 'every package must bind the published SI Controltower app');
    assert.ok(!existsSync(resolve(dir, '.mcp.json')), 'skills-only package must not add an MCP server');
    assert.ok(!existsSync(resolve(dir, 'hooks')), 'skills-only package must not add hooks');
  });

  test(`${pkg} is listed in the marketplace`, () => {
    const entry = marketplace.plugins.find((p) => p.name === pkg);
    assert.ok(entry, `${pkg} missing from marketplace`);
    assert.equal(entry.source.path, `./openai/plugins/${pkg}`);
  });

  test(`${pkg} skills and references are ported for ChatGPT`, () => {
    assert.deepEqual(readdirSync(resolve(dir, 'skills')).sort(), [...skills].sort());
    const files = [
      resolve(dir, 'references/interaction-reference.md'),
      resolve(dir, `references/${SECOND_REF(pkg)}.md`),
      ...skills.map((s) => resolve(dir, 'skills', s, 'SKILL.md')),
    ];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      assert.doesNotMatch(text, /claude/i, `${file}: Claude wording left`);
      assert.doesNotMatch(text, /aegis-[a-z-]+:(interaction|google-workspace|granola)-reference/, `${file}: stale skill-style reference name`);
    }
    for (const s of skills) {
      const skill = readFileSync(resolve(dir, 'skills', s, 'SKILL.md'), 'utf8');
      assert.match(skill, new RegExp(`^---\\nname: ${s}\\n`), `${s}: frontmatter name`);
      assert.match(skill, /\(\.\.\/\.\.\/references\/interaction-reference\.md\)/);
      assert.ok(skill.includes(`(../../references/${SECOND_REF(pkg)}.md)`), `${s}: second reference link`);
      assert.match(skill, /existing `controltower` MCP connection/);
      const server = pkg === 'aegis-granola' ? 'granola' : 'google-workspace';
      assert.ok(skill.includes(`server_id: "${server}"`), `${s}: must route through ${server}`);
      const yaml = readFileSync(resolve(dir, 'skills', s, 'agents/openai.yaml'), 'utf8');
      assert.match(yaml, /value: "controltower"/);
    }
    const ref = readFileSync(resolve(dir, 'references/interaction-reference.md'), 'utf8');
    assert.match(ref, new RegExp(`"clientName": "fmcap_openai_plugin", "pluginId": "${pkg}"`));
  });
}
