import assert from 'node:assert/strict';
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, resolve } from 'node:path';
import test from 'node:test';

import * as verification from '../verify.mjs';
import {
  assertPathWithin,
  parseFrontmatter,
  readJson,
  validateRepository,
  walkFiles,
} from '../verify.mjs';

const repositoryRoot = resolve(import.meta.dirname, '..');
const pluginRoot = resolve(repositoryRoot, 'plugins/aegis-connectors');

const write = (root, relativePath, contents) => {
  const path = resolve(root, relativePath);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
};

const makeFixture = (t, mutate = () => {}) => {
  const root = mkdtempSync(resolve(tmpdir(), 'aegis-agentics-plugin-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, 'package.json', JSON.stringify({
    name: 'aegis-connectors-claude-plugin',
    version: '0.4.0',
    private: true,
    license: 'UNLICENSED',
    type: 'module',
    engines: { node: '>=22' },
    scripts: { test: 'node --test', verify: 'node verify.mjs' },
  }));
  write(root, '.claude-plugin/marketplace.json', JSON.stringify({
    name: 'aegis-connectors',
    owner: { name: 'Aegis Agentics' },
    metadata: { description: 'Aegis Agentics local plugins.' },
    plugins: [{
      name: 'aegis-connectors',
      description: 'Evidence-grounded answers from authorized organizational knowledge.',
      version: '0.4.0',
      source: './plugins/aegis-connectors',
      category: 'productivity',
    }, { name: 'aegis-agentics', version: '0.5.0', source: './plugins/aegis-agentics' }],
  }));
  write(root, 'plugins/aegis-agentics/.claude-plugin/plugin.json', JSON.stringify({ name: 'aegis-agentics', version: '0.5.0', skills: './skills/' }));
  for (const name of ['aegis-knowledge-search', 'aegis-status', 'interaction-reference']) {
    const visibility = name === 'interaction-reference' ? 'user-invocable: false\n' : '';
    write(root, `plugins/aegis-agentics/skills/${name}/SKILL.md`, `---\nname: ${name}\ndescription: Test.\n${visibility}---\n`);
  }
  write(root, 'plugins/aegis-connectors/.claude-plugin/plugin.json', JSON.stringify({
    name: 'aegis-connectors',
    version: '0.4.0',
    description: 'Evidence-grounded answers from authorized organizational knowledge.',
    author: { name: 'Aegis Agentics' },
    license: 'UNLICENSED',
    keywords: ['knowledge', 'citations', 'governed-data', 'organizational-intelligence'],
    skills: './skills/',
  }));
  for (const [name, hidden] of [
    ['interaction-reference', true],
    ['google-workspace-reference', true],
    ['aegis-google-calendar', false],
    ['aegis-google-docs', false],
    ['aegis-google-drive', false],
    ['aegis-google-gmail', false],
    ['aegis-google-sheets', false],
    ['aegis-google-slides', false],

  ]) {
    const visibility = hidden ? 'user-invocable: false\n' : '';
    write(root, `plugins/aegis-connectors/skills/${name}/SKILL.md`,
      `---\nname: ${name}\ndescription: Test skill.\n${visibility}---\n\nRead-only collection guidance.\n`);
  }
  mutate(root);
  return root;
};

test('verification exposes only the validator contract', () => {
  assert.deepEqual(Object.keys(verification).sort(), [
    'assertPathWithin',
    'parseFrontmatter',
    'readJson',
    'runVerification',
    'validateRepository',
    'walkFiles',
  ]);
});

test('package and plugin identities are stable', () => {
  const pkg = readJson(resolve(repositoryRoot, 'package.json'));
  const plugin = readJson(resolve(repositoryRoot, 'plugins/aegis-connectors/.claude-plugin/plugin.json'));
  const marketplace = readJson(resolve(repositoryRoot, '.claude-plugin/marketplace.json'));
  assert.equal(pkg.name, 'aegis-connectors-claude-plugin');
  assert.equal(pkg.version, '0.2.0');
  assert.equal(pkg.engines.node, '>=22');
  assert.equal(plugin.name, 'aegis-connectors');
  assert.equal('displayName' in plugin, false);
  assert.equal(plugin.version, pkg.version);
  assert.equal(marketplace.plugins[0].version, pkg.version);
  assert.equal(marketplace.plugins[0].source, './plugins/aegis-connectors');
});

test('marketplace root uses only Claude-supported metadata keys', () => {
  const marketplace = readJson(resolve(repositoryRoot, '.claude-plugin/marketplace.json'));
  assert.deepEqual(Object.keys(marketplace).sort(), ['metadata', 'name', 'owner', 'plugins']);
  assert.equal(marketplace.metadata.description, 'Aegis local plugins for governed workflows.');
});

test('frontmatter parser returns scalar metadata and body', () => {
  const parsed = parseFrontmatter('---\nname: status\ndescription: Status\n---\n\nRead-only.\n');
  assert.deepEqual(parsed.attributes, { name: 'status', description: 'Status' });
  assert.equal(parsed.body, 'Read-only.\n');
});

test('walkFiles returns sorted repository-relative paths', (t) => {
  const root = mkdtempSync(resolve(tmpdir(), 'aegis-walk-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, 'z.txt', 'z');
  write(root, 'a/b.txt', 'b');
  write(root, '.git/config', 'ignored');
  assert.deepEqual(walkFiles(root), ['a/b.txt', 'z.txt']);
});

test('path containment rejects paths outside the repository', () => {
  assert.throws(() => assertPathWithin('/safe/root', '/safe/outside'), /outside repository/i);
});

test('repository validation accepts the complete skill contract', (t) => {
  assert.deepEqual(validateRepository(makeFixture(t)), []);
});

test('repository validation rejects packaged MCP configuration', (t) => {
  const root = makeFixture(t, (fixture) => write(fixture, 'plugins/aegis-connectors/.mcp.json', '{}'));
  assert.ok(validateRepository(root).some((error) => error.includes('.mcp.json')));
});

test('repository validation rejects connector endpoints and settings', (t) => {
  const root = makeFixture(t, (fixture) => write(
    fixture,
    'plugins/aegis-connectors/README.md',
    'Connect at https://connector.example/mcp with {"serverUrl":"hidden"}.',
  ));
  assert.ok(validateRepository(root).some((error) => error.includes('prohibited connector configuration')));
});

test('repository validation allows tool_args payloads and local args variables', (t) => {
  const root = makeFixture(t, (fixture) => {
    write(
      fixture,
      'plugins/aegis-connectors/skills/aegis-google-calendar/SKILL.md',
      '---\nname: aegis-google-calendar\ndescription: Calendar.\n---\n\nUse `{ "tool_args": {} }`.\n',
    );
    write(fixture, 'plugins/aegis-connectors/local.mjs', 'const args = process.argv.slice(2);\n');
  });
  assert.deepEqual(validateRepository(root), []);
});

test('repository validation rejects unquoted connector settings', (t) => {
  const root = makeFixture(t, (fixture) => write(
    fixture,
    'plugins/aegis-connectors/local.mjs',
    "const connector = { serverUrl: 'hidden', args: [] };\n",
  ));
  assert.ok(validateRepository(root).some((error) => error.includes('prohibited connector configuration')));
});

test('repository validation rejects paths appended to the approved viewer origin', (t) => {
  const root = makeFixture(t, (fixture) => write(
    fixture,
    'plugins/aegis-connectors/README.md',
    'Connect through https://app.aegisagentics.com/connector.',
  ));
  assert.ok(validateRepository(root).some((error) => error.includes('prohibited connector configuration')));
});

test('repository validation rejects symlink escapes', (t) => {
  const root = makeFixture(t);
  const outside = resolve(root, '..', `${root.split('/').at(-1)}-outside.txt`);
  writeFileSync(outside, 'outside');
  t.after(() => rmSync(outside, { force: true }));
  symlinkSync(outside, resolve(root, 'plugins/aegis-connectors/escape.txt'));
  assert.ok(validateRepository(root).some((error) => error.includes('symbolic link escapes repository')));
});

test('repository validation rejects additional skill directories', (t) => {
  const root = makeFixture(t, (fixture) => write(
    fixture,
    'plugins/aegis-connectors/skills/extra/SKILL.md',
    '---\nname: extra\ndescription: Extra.\n---\n',
  ));
  assert.ok(validateRepository(root).some((error) => error.includes('skill inventory')));
});

test('repository validation rejects external-research instructions in skills', (t) => {
  for (const phrase of [
    'Use WebSearch',
    'Use public-web research',
    'Search the web',
    'Browse online',
    'Call browser.search',
  ]) {
    const root = makeFixture(t, (fixture) => write(
      fixture,
      'plugins/aegis-connectors/skills/aegis-google-calendar/SKILL.md',
      `---\nname: aegis-google-calendar\ndescription: Calendar.\n---\n\n${phrase}.\n`,
    ));
    assert.ok(
      validateRepository(root).some((error) => error.includes('external research instruction')),
      `expected rejection for: ${phrase}`,
    );
  }
});

test('repository validation allows explicit prohibitions on external research', (t) => {
  const root = makeFixture(t, (fixture) => write(
    fixture,
    'plugins/aegis-connectors/skills/aegis-google-calendar/SKILL.md',
    '---\nname: aegis-google-calendar\ndescription: Calendar.\n---\n\nNever search the web or call WebSearch.\n',
  ));
  assert.deepEqual(validateRepository(root), []);
});

test('installed plugin contains six visible skills and two hidden policy skills', () => {
  const skillFiles = walkFiles(pluginRoot)
    .filter((file) => file.startsWith('skills/') && file.endsWith('/SKILL.md'));
  assert.deepEqual(skillFiles, [
    'skills/aegis-google-calendar/SKILL.md',
    'skills/aegis-google-docs/SKILL.md',
    'skills/aegis-google-drive/SKILL.md',
    'skills/aegis-google-gmail/SKILL.md',
    'skills/aegis-google-sheets/SKILL.md',
    'skills/aegis-google-slides/SKILL.md',
    'skills/google-workspace-reference/SKILL.md',
    'skills/interaction-reference/SKILL.md',
  ]);
  const metadata = Object.fromEntries(skillFiles.map((file) => {
    const parsed = parseFrontmatter(readFileSync(resolve(pluginRoot, file), 'utf8'));
    return [parsed.attributes.name, parsed.attributes['user-invocable']];
  }));
  assert.deepEqual(metadata, {
    'aegis-google-calendar': undefined,
    'aegis-google-docs': undefined,
    'aegis-google-drive': undefined,
    'aegis-google-gmail': undefined,
    'aegis-google-sheets': undefined,
    'aegis-google-slides': undefined,
    'google-workspace-reference': 'false',
    'interaction-reference': 'false',
  });
});

test('public package excludes internal superpowers planning artifacts', () => {
  const internalPlanningFiles = walkFiles(repositoryRoot)
    .filter((file) => file.startsWith('docs/superpowers/'));
  assert.deepEqual(internalPlanningFiles, []);
});

test('documentation describes connector lifecycle and boundaries', () => {
  const combined = readFileSync(resolve(repositoryRoot, 'README.md'), 'utf8') + readFileSync(resolve(pluginRoot, 'README.md'), 'utf8');
  for (const product of ['gmail', 'drive', 'docs', 'sheets', 'slides', 'calendar']) assert.match(combined, new RegExp(`/aegis-connectors:aegis-google-${product}`));
  assert.match(combined, /claude plugin install aegis-connectors@aegis-connectors --scope user/);
  assert.match(combined, /installation does not authenticate/i);
  assert.match(combined, /approval/i);
});

test('package prose states boundaries without secrets, endpoints, raw links, or unfinished markers', () => {
  const prosePaths = [
    'README.md',
    'SECURITY.md',
    'LICENSE',
    'plugins/aegis-connectors/README.md',
    'plugins/aegis-connectors/SECURITY.md',
    'plugins/aegis-connectors/CHANGELOG.md',
  ];
  const prose = prosePaths.map((path) => readFileSync(resolve(repositoryRoot, path), 'utf8')).join('\n');
  assert.doesNotMatch(prose, /\b(?:FMCAP|investor|portfolio|Carta|PitchBook)\b/i);
  assert.doesNotMatch(prose, /\b(?:TODO|FIXME|TBD|XXX)\b/);
  assert.doesNotMatch(prose, /https?:\/\/(?!github\.com\/AegisAgentics\/aegis-plugins)/i);
  assert.doesNotMatch(prose, /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i);
  assert.doesNotMatch(prose, /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|xox[baprs]-[A-Za-z0-9-]{20,})\b/);
  assert.match(prose, /contains no MCP server, endpoint settings, credentials, or hooks/i);
});


test('generic package is independently registered and validated', (t) => {
  const root = makeFixture(t);
  const manifest = resolve(root, 'plugins/aegis-agentics/.claude-plugin/plugin.json');
  const generic = JSON.parse(readFileSync(manifest, 'utf8'));
  generic.version = '9.0.0';
  writeFileSync(manifest, JSON.stringify(generic));
  assert.ok(validateRepository(root).some((error) => error.includes('generic plugin identity')));
});

test('generic package rejects packaged connector configuration', (t) => {
  const root = makeFixture(t, (fixture) => write(fixture, 'plugins/aegis-agentics/.mcp.json', '{}'));
  assert.ok(validateRepository(root).some((error) => error.includes('.mcp.json')));
});
