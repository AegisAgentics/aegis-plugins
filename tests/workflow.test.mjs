import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';

test('plugin PR checks stay bounded, pinned, and credential-free', () => {
  const path = resolve(import.meta.dirname, '../.github/workflows/plugin-ci.yml');
  assert.ok(existsSync(path), 'plugin PR validation workflow must exist');
  const workflow = readFileSync(path, 'utf8');
  assert.match(workflow, /^on:\n  pull_request:\n    branches: \[main\]/m);
  assert.match(workflow, /^permissions:\n  contents: read\n/m);
  assert.match(workflow, /timeout-minutes: 5/);
  assert.match(workflow, /actions\/checkout@11bd71901bbe5b1630ceea73d27597364c9af683/);
  assert.match(workflow, /persist-credentials: false/);
  assert.match(workflow, /actions\/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020/);
  assert.match(workflow, /node-version: '22\.23\.2'/);
  assert.equal([...workflow.matchAll(/\buses:/g)].length, 2);
  assert.match(workflow, /NODE_OPTIONS: --max-old-space-size=2048/);
  assert.match(workflow, /node --test --test-concurrency=1 --test-timeout=120000/);
  for (const name of ['plugin', 'content', 'welcome', 'google-workspace', 'google-contracts', 'granola', 'workflow']) {
    assert.ok(workflow.includes(`tests/${name}.test.mjs`), `${name} contract must run`);
  }
  assert.match(workflow, /run: node verify\.mjs/);
  // Every job runs on the private runner pool, and fork PRs never reach it.
  assert.deepEqual([...workflow.matchAll(/^\s+runs-on:\s*(.+)$/gm)].map((match) => match[1].trim()), ['ct-ci-arm64']);
  assert.doesNotMatch(workflow, /ubuntu-|macos-|windows-/);
  assert.match(workflow, /^    if: \$\{\{ github\.event\.pull_request\.head\.repo\.full_name == github\.repository \}\}$/m);
  assert.doesNotMatch(workflow, /pull_request_target|secrets\.|id-token|write-all|contents: write|npm (?:ci|install)|\bnpx\b|\bclaude\b|\bcurl\b|\bwget\b|upload-artifact/i);
});
