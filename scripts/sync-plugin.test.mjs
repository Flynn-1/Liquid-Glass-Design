import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pluginDir = path.join(root, 'plugin');
const skillDir = path.join(pluginDir, 'skills', 'liquid-glass-design');

async function walk(dir, base = dir) {
  const out = [];
  for (const name of await readdir(dir)) {
    const full = path.join(dir, name);
    const rel = path.relative(base, full).split(path.sep).join('/');
    const info = await stat(full);
    if (info.isDirectory()) out.push(...(await walk(full, base)));
    else out.push(rel);
  }
  return out;
}

test('plugin holds only Markdown, text, JSON, YAML, and one SVG icon', async () => {
  const allowed = /\.(md|txt|json|ya?ml|svg)$/i;
  const files = await walk(pluginDir);
  assert.ok(files.length > 0, 'plugin must not be empty');
  for (const rel of files) {
    assert.match(rel, allowed, `plugin file type not allowed: ${rel}`);
    const segments = rel.split('/');
    assert.ok(!segments.some((s) => s.startsWith('.') && s !== '.claude-plugin' && s !== '.codex-plugin'), `hidden file in plugin: ${rel}`);
  }
  const svgs = files.filter((f) => f.endsWith('.svg'));
  assert.deepEqual(svgs, ['assets/icon.svg']);
});

test('plugin skill copy mirrors the root skill files', async () => {
  const expected = [
    'SKILL.md',
    'references/liquid-glass.md',
    'references/native-apple.md',
    'references/web.md',
    'references/web-build.md',
    'references/cross-platform.md',
    'references/code-audit.md',
    'references/effects.md',
    'references/tokens.md',
    'assets/liquid-glass.css.md',
    'assets/example.html.md',
  ];
  for (const rel of expected) {
    const info = await stat(path.join(skillDir, rel)).catch(() => null);
    assert.ok(info?.isFile(), `missing plugin copy file: ${rel}`);
  }
  const actual = (await walk(skillDir)).sort();
  assert.deepEqual(actual, [...expected].sort());
});

test('plugin copy leaves out repository-only blocks and scripts', async () => {
  const skill = await readFile(path.join(skillDir, 'SKILL.md'), 'utf8');
  assert.ok(!skill.includes('repository-only'), 'plugin SKILL.md must not carry repository-only markers');
  assert.ok(!skill.includes('scripts/contrast.mjs'), 'plugin SKILL.md must not name a script it does not ship');
  const webBuild = await readFile(path.join(skillDir, 'references', 'web-build.md'), 'utf8');
  assert.ok(!webBuild.includes('node scripts/'), 'plugin web-build must not carry script commands');
});

test('Claude and Codex manifests agree on name, author, and display name', async () => {
  const claude = JSON.parse(await readFile(path.join(pluginDir, '.claude-plugin', 'plugin.json'), 'utf8'));
  const codex = JSON.parse(await readFile(path.join(pluginDir, '.codex-plugin', 'plugin.json'), 'utf8'));
  assert.equal(claude.name, codex.name);
  assert.equal(claude.author.name, codex.author.name);
  assert.equal(claude.displayName, codex.interface.displayName);
  assert.equal(codex.interface.developerName, claude.author.name);
  assert.match(claude.displayName, /Flynn-1/, 'display name must carry the maker');
  assert.equal(claude.icon, './assets/icon.svg');
  assert.equal(codex.interface.logo, './assets/icon.svg');
});

test('icon SVG only draws: no script, style, animation, or links', async () => {
  const svg = await readFile(path.join(pluginDir, 'assets', 'icon.svg'), 'utf8');
  assert.ok(!/<script/i.test(svg), 'icon must not contain a script');
  assert.ok(!/<style/i.test(svg), 'icon must not contain a style element');
  assert.ok(!/<animate/i.test(svg), 'icon must not animate');
  assert.ok(!/<a[\s>]/i.test(svg), 'icon must not contain links');
  assert.ok(!/xlink:href/i.test(svg), 'icon must not reference external content');
  assert.ok(!/<!--/.test(svg), 'icon must not contain comments');
});
