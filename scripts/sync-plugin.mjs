#!/usr/bin/env node
/**
 * sync-plugin.mjs
 *
 * Writes the plugin copy of the skill into plugin/skills/liquid-glass-design/:
 * SKILL.md, references/, and assets/, as files the Claude plugin directory
 * accepts from a publisher that is not a Verified organization: Markdown,
 * text, JSON, YAML, and images. Any other file, such as the stylesheet,
 * ships as Markdown that holds its code in a fenced block
 * (assets/liquid-glass.css.md), and the Markdown in the copy names that file.
 * The copy leaves out the scripts and text marked repository-only (see
 * REPOSITORY_ONLY). The directory also refuses symlinks, and Codex drops
 * them when it installs a plugin, so the copy holds real files. The
 * repository root stays the source of truth.
 *
 * Usage:
 *   node scripts/sync-plugin.mjs           # rewrite plugin/skills/liquid-glass-design/ from the root
 *   node scripts/sync-plugin.mjs --check   # list differences; exit 1 if there are any
 *
 * Requires Node 18 or newer. No dependencies.
 */

import { lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The plugin's skill folder, relative to the repository root. */
export const SKILL_DIR = 'plugin/skills/liquid-glass-design';

/** Paths copied from the root into SKILL_DIR. A directory is copied with everything in it. */
export const MIRRORED = ['SKILL.md', 'references', 'assets'];

/** The files the plugin directory accepts from a publisher that is not a Verified organization. */
const ACCEPTED = /\.(md|txt|json|ya?ml|png|jpe?g|gif|webp|ico)$/i;
const MARKDOWN = /\.md$/i;
const IMAGE = /\.(png|jpe?g|gif|webp|ico)$/i;

/**
 * Text from a "<!-- repository-only -->" line to a "<!-- /repository-only -->" line serves repository
 * installs only, such as a command that runs a script, and the copy leaves it out with the lines.
 */
const REPOSITORY_ONLY = /^<!-- repository-only -->\r?\n[\s\S]*?^<!-- \/repository-only -->\r?\n(?:\r?\n)?/gm;
/** Any comment line that names repository-only, so a marker written slightly wrong is refused, not shipped. */
const MARKER_LINE = /^[ \t]*<!--[ \t]*\/?[ \t]*repository-only[ \t]*-->[ \t]*\r?$/m;

const UTF8 = new TextDecoder('utf-8', { fatal: true });

/** Finder metadata: never part of the skill, and the plugin directory blocks it. */
const IGNORED = new Set(['.DS_Store']);

const toPosix = (p) => p.split(path.sep).join('/');

/**
 * Regular files and symlinks under base/rel, as posix paths relative to base. Symlinks are
 * listed, never followed. A path that does not exist yields nothing.
 */
async function walk(base, rel) {
  const stats = await lstat(path.join(base, rel)).catch(() => null);
  if (!stats) return { files: [], links: [] };
  if (stats.isSymbolicLink()) return { files: [], links: [toPosix(rel)] };
  if (stats.isFile()) return { files: [toPosix(rel)], links: [] };
  if (!stats.isDirectory()) return { files: [], links: [] };
  const names = (await readdir(path.join(base, rel))).filter((name) => !IGNORED.has(name));
  const parts = await Promise.all(names.map((name) => walk(base, path.join(rel, name))));
  return { files: parts.flatMap((p) => p.files), links: parts.flatMap((p) => p.links) };
}

/** The root files the copy is made from, relative to the root. Throws on a missing path or a symlink. */
async function sourceFiles(root) {
  const parts = await Promise.all(MIRRORED.map((rel) => walk(root, rel)));
  const absent = MIRRORED.filter((_, i) => parts[i].files.length + parts[i].links.length === 0);
  if (absent.length) throw new Error(`Missing from the repository root: ${absent.join(', ')}`);
  const links = parts.flatMap((p) => p.links);
  if (links.length) throw new Error(`The plugin cannot ship symlinks; replace these with files: ${links.join(', ')}`);
  return { files: parts.flatMap((p) => p.files).sort() };
}

/** The text of a file the copy ships, other than an image. Throws unless it is UTF-8 without NUL bytes, as the directory requires. */
function utf8Text(rel, bytes) {
  try {
    const text = UTF8.decode(bytes);
    if (!text.includes('\0')) return text;
  } catch {
    // Not UTF-8: refused below.
  }
  throw new Error(`The plugin can ship only UTF-8 text without NUL bytes, and ${rel} is not. Keep it out of ${MIRRORED.join(', ')}.`);
}

/** A file the plugin directory refuses, as Markdown: a heading, a note, and the code in a fence, in the code's line endings. */
function wrapAsMarkdown(rel, code) {
  const name = path.posix.basename(rel);
  const eol = code.includes('\r\n') ? '\r\n' : '\n';
  const longestRun = Math.max(0, ...(code.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(Math.max(3, longestRun + 1));
  const body = code.endsWith('\n') ? code : `${code}${eol}`;
  return [
    `# ${name}`,
    '',
    `The skill's \`${name}\`. Copy from the code block into the page you build.`,
    '',
    `${fence}${path.posix.extname(name).slice(1)}`,
    body.replace(/\n$/, ''),
    fence,
    '',
  ].join(eol);
}

/** The copy's version of a text file: repository-only blocks removed, and names of wrapped files rewritten. */
function transform(rel, text, wrapped) {
  const markers = text.match(new RegExp(MARKER_LINE.source, 'gm')) ?? [];
  for (const marker of markers) {
    if (!/^<!-- repository-only -->$/.test(marker.trim()) && !/^<!-- \/repository-only -->$/.test(marker.trim())) {
      throw new Error(`${rel}: malformed repository-only marker: ${marker.trim()}`);
    }
  }
  let out = text.replace(REPOSITORY_ONLY, '');
  for (const [from, to] of wrapped) {
    out = out.split(from).join(to);
  }
  return out;
}

/** The files the copy holds, as [relative path, bytes], for every source file. */
async function buildCopy(root) {
  const { files } = await sourceFiles(root);
  const wrapped = new Map();
  const entries = [];
  for (const rel of files) {
    const bytes = await readFile(path.join(root, rel));
    if (IMAGE.test(rel)) {
      entries.push([rel, bytes]);
      continue;
    }
    const text = utf8Text(rel, bytes);
    if (ACCEPTED.test(rel)) {
      entries.push([rel, Buffer.from(text, 'utf8')]);
    } else {
      const asMarkdown = `${rel}.md`;
      wrapped.set(rel, asMarkdown);
      entries.push([asMarkdown, Buffer.from(wrapAsMarkdown(rel, text), 'utf8')]);
    }
  }
  const pairs = [...wrapped.entries()].map(([from, to]) => [`\`${from}\``, `\`${to}\``]);
  const transformed = entries.map(([rel, bytes]) => {
    if (IMAGE.test(rel) || !MARKDOWN.test(rel)) return [rel, bytes];
    const text = bytes.toString('utf8');
    return [rel, Buffer.from(transform(rel, text, pairs), 'utf8')];
  });
  return transformed.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
}

async function existingCopy(dest) {
  const base = path.dirname(dest);
  const relBase = path.relative(base, dest);
  const { files, links } = await walk(base, relBase);
  const stripBase = (rel) => (rel === relBase ? '' : rel.slice(relBase.length + 1));
  const out = [];
  for (const rel of [...files].sort()) {
    out.push([stripBase(rel), await readFile(path.join(base, rel))]);
  }
  for (const rel of [...links].sort()) {
    out.push([stripBase(rel), null]);
  }
  return out;
}

function sameBytes(a, b) {
  return a.length === b.length && a.every((byte, i) => byte === b[i]);
}

async function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const unknown = args.filter((a) => a !== '--check');
  if (unknown.length) {
    console.error('Usage: node scripts/sync-plugin.mjs [--check]');
    process.exit(2);
  }
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dest = path.join(root, SKILL_DIR);
  const expected = await buildCopy(root);

  if (check) {
    const actual = await existingCopy(dest);
    const actualMap = new Map(actual);
    const expectedMap = new Map(expected);
    const problems = [];
    for (const [rel, bytes] of expected) {
      if (!actualMap.has(rel)) problems.push(`missing: ${rel}`);
      else if (actualMap.get(rel) === null) problems.push(`symlink (plugin cannot ship it): ${rel}`);
      else if (!sameBytes(actualMap.get(rel), bytes)) problems.push(`differs: ${rel}`);
    }
    for (const [rel] of actual) {
      if (!expectedMap.has(rel)) problems.push(`extra: ${rel}`);
    }
    if (problems.length) {
      console.log(`Plugin copy is out of date (${problems.length} difference(s)):`);
      for (const p of problems) console.log(`  ${p}`);
      console.log('Run: node scripts/sync-plugin.mjs');
      process.exitCode = 1;
    } else {
      console.log(`Plugin copy matches the root (${expected.length} files).`);
    }
    return;
  }

  await rm(dest, { recursive: true, force: true });
  for (const [rel, bytes] of expected) {
    const full = path.join(dest, rel);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, bytes);
  }
  console.log(`Wrote ${expected.length} files to ${SKILL_DIR}/`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}
