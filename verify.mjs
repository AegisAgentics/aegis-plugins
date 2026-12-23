import {
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
} from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPOSITORY_ROOT = dirname(fileURLToPath(import.meta.url));
const PACKAGES = {
  'aegis-google-drive': ['aegis-google-drive', 'aegis-google-docs', 'aegis-google-sheets', 'aegis-google-slides'],
  'aegis-gmail': ['aegis-google-gmail'],
  'aegis-google-calendar': ['aegis-google-calendar'],
  'aegis-granola': ['aegis-granola'],
};
const ENDPOINT_FIELDS = /(?:^|[\n{,])\s*(?:["'](?:mcpServers|serverUrl|command|args)["']|(?:mcpServers|serverUrl|command|args))\s*:/im;
const EXTERNAL_RESEARCH_ACTION = /\b(?:use|call|run|perform|conduct|search|browse|look up)\b[^\n]{0,60}\b(?:public[- ]?web|web|internet|online|WebSearch|browser_search|search_web)\b/i;
const EXTERNAL_RESEARCH_NEGATION = /\b(?:do not|don't|never|no|without|must not|cannot|can't)\b[^\n]{0,80}\b(?:public[- ]?web|web|internet|online|WebSearch|browser_search|search_web)\b/i;
const ALLOWED_VIEWER_ORIGIN = 'https://app.aegisagentics.com';
const ALLOWED_VIEWER_ORIGIN_FILE = 'plugins/aegis-agentics/skills/aegis-knowledge-search/SKILL.md';

const toPosix = (path) => path.split(sep).join('/');
const add = (errors, condition, message) => {
  if (!condition) errors.push(message);
};
const containsProhibitedConfigKey = (value) => {
  if (value === null || typeof value !== 'object') return false;
  if (Array.isArray(value)) return value.some(containsProhibitedConfigKey);
  return Object.entries(value).some(([key, nested]) => (
    /^(?:mcpServers|serverUrl|command|args)$/i.test(key) || containsProhibitedConfigKey(nested)
  ));
};
const containsProhibitedUrl = (file, text) => {
  const urls = text.match(/https?:\/\/[^\s)<>{}"'`]+/gi) ?? [];
  return urls.some((url) => !(file === ALLOWED_VIEWER_ORIGIN_FILE && url === ALLOWED_VIEWER_ORIGIN));
};
const containsExternalResearchInstruction = (text) => text
  .replace(/browser\.search/gi, 'browser_search')
  .split(/[\n.!?;]+/)
  .some((clause) => EXTERNAL_RESEARCH_ACTION.test(clause) && !EXTERNAL_RESEARCH_NEGATION.test(clause));

export function parseFrontmatter(text) {
  const normalized = text.replaceAll('\r\n', '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) throw new Error('missing frontmatter');
  const attributes = Object.fromEntries(match[1].split('\n').filter(Boolean).map((line) => {
    const index = line.indexOf(':');
    if (index < 1) throw new Error(`invalid frontmatter line: ${line}`);
    return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
  }));
  return { attributes, body: match[2].replace(/^\n/, '') };
}

export function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    throw new Error(`cannot parse JSON: ${path}`);
  }
}

export function assertPathWithin(root, candidate) {
  const absoluteRoot = resolve(root);
  const absoluteCandidate = resolve(candidate);
  const displacement = relative(absoluteRoot, absoluteCandidate);
  if (displacement === '..' || displacement.startsWith(`..${sep}`) || isAbsolute(displacement)) {
    throw new Error(`path is outside repository: ${absoluteCandidate}`);
  }
  return absoluteCandidate;
}

export function walkFiles(root) {
  const absoluteRoot = resolve(root);
  const files = [];
  const visit = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (entry.name === '.git' || entry.name === '.superpowers') continue;
      const candidate = assertPathWithin(absoluteRoot, resolve(directory, entry.name));
      const relativePath = toPosix(relative(absoluteRoot, candidate));
      const stat = lstatSync(candidate);
      if (stat.isSymbolicLink()) {
        let destination;
        try {
          destination = realpathSync(candidate);
          assertPathWithin(absoluteRoot, destination);
        } catch {
          throw new Error(`symbolic link escapes repository: ${relativePath}`);
        }
        if (lstatSync(destination).isDirectory()) visit(destination);
        else files.push(relativePath);
      } else if (stat.isDirectory()) {
        visit(candidate);
      } else if (stat.isFile()) {
        files.push(relativePath);
      }
    }
  };
  visit(absoluteRoot);
  return files.sort();
}

export function validateRepository(root = REPOSITORY_ROOT) {
  const absoluteRoot = resolve(root);
  const errors = [];
  let files = [];
  try {
    files = walkFiles(absoluteRoot);
  } catch (error) {
    errors.push(error.message);
    return errors;
  }

  for (const required of ['package.json', '.claude-plugin/marketplace.json', ...[...Object.keys(PACKAGES), 'aegis-agentics'].map(name => `plugins/${name}/.claude-plugin/plugin.json`)]) {
    add(errors, files.includes(required), `${required}: missing required file`);
  }
  if (errors.length) return errors;
  let marketplace;
  try { marketplace = readJson(resolve(absoluteRoot, '.claude-plugin/marketplace.json')); }
  catch (error) { return [error.message]; }
  const expectedPackages = [...Object.keys(PACKAGES), 'aegis-agentics'];
  add(errors, marketplace.name === 'aegis-connectors', 'marketplace identifier changed');
  add(errors, JSON.stringify((marketplace.plugins ?? []).map(p => p.name).sort()) === JSON.stringify([...expectedPackages].sort()), 'marketplace: expected exactly five unique packages');
  add(errors, !files.some(f => f.startsWith('plugins/aegis-connectors/')), 'old combined package must be removed');
  for (const name of expectedPackages) {
    const prefix = `plugins/${name}/skills/`;
    let plugin;
    try { plugin = readJson(resolve(absoluteRoot, `plugins/${name}/.claude-plugin/plugin.json`)); }
    catch (error) { errors.push(error.message); continue; }
    const entry = marketplace.plugins?.find(p => p.name === name);
    const version = name === 'aegis-agentics' ? '0.5.0' : name === 'aegis-granola' ? '0.1.0' : '0.1.1';
    add(errors, plugin.name === name && plugin.version === version && plugin.skills === './skills/' && !('displayName' in plugin), `${name}: invalid manifest`);
    add(errors, entry?.source === `./plugins/${name}` && entry?.version === plugin.version, `${name}: marketplace entry mismatch`);
    const expected = name === 'aegis-agentics' ? ['aegis-knowledge-search', 'aegis-status', 'interaction-reference'] : name === 'aegis-granola' ? ['aegis-granola', 'interaction-reference', 'granola-reference'] : [...PACKAGES[name], 'interaction-reference', 'google-workspace-reference'];
    const actual = files.filter(f => f.startsWith(prefix) && f.endsWith('/SKILL.md')).map(f => f.slice(prefix.length, -'/SKILL.md'.length));
    add(errors, JSON.stringify(actual.sort()) === JSON.stringify(expected.sort()), `${name}: skill inventory mismatch`);
    for (const skill of actual) {
      const path = `${prefix}${skill}/SKILL.md`;
      try {
        const parsed = parseFrontmatter(readFileSync(resolve(absoluteRoot, path), 'utf8'));
        const hidden = skill.endsWith('-reference');
        add(errors, parsed.attributes.name === skill && (hidden ? parsed.attributes['user-invocable'] === 'false' : !('user-invocable' in parsed.attributes)), `${path}: invalid frontmatter`);
        if (name !== 'aegis-agentics') {
          for (const match of parsed.body.matchAll(/`(aegis-[a-z-]+):([a-z-]+)`/g)) {
            add(errors, match[1] === name && expected.includes(match[2]), `${path}: unresolved qualified skill ${match[0]}`);
          }
          if (skill === 'interaction-reference') {
            add(errors, parsed.body.includes(`"pluginId": "${name}"`) && parsed.body.includes(`"pluginVersion": "${version}"`), `${path}: attribution mismatch`);
          }
        }
      } catch (error) { errors.push(`${path}: ${error.message}`); }
    }
  }

  for (const file of files.filter((path) => path.startsWith('plugins/'))) {
    if (file.endsWith('/.mcp.json')) {
      errors.push(`${file}: packaged MCP configuration is prohibited`);
      continue;
    }
    const path = resolve(absoluteRoot, file);
    let text;
    try {
      text = readFileSync(path, 'utf8');
    } catch {
      continue;
    }
    let prohibitedJsonConfig = false;
    if (file.endsWith('.json')) {
      try {
        prohibitedJsonConfig = containsProhibitedConfigKey(JSON.parse(text));
      } catch {
        prohibitedJsonConfig = false;
      }
    }
    if (containsProhibitedUrl(file, text) || ENDPOINT_FIELDS.test(text) || prohibitedJsonConfig) {
      errors.push(`${file}: contains prohibited connector configuration`);
    }
    if (file.includes('/skills/') && containsExternalResearchInstruction(text)) {
      errors.push(`${file}: contains external research instruction`);
    }
  }

  return errors;
}

export function runVerification(root = REPOSITORY_ROOT) {
  const errors = validateRepository(root);
  if (errors.length > 0) {
    for (const error of errors) console.error(`ERROR: ${error}`);
    return false;
  }
  console.log('Aegis Connectors plugin verification passed.');
  return true;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  process.exitCode = runVerification() ? 0 : 1;
}
