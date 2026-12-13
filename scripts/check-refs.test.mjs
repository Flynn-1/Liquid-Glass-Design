import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const script = path.join(path.dirname(fileURLToPath(import.meta.url)), 'check-refs.mjs');

async function fixture(files) {
  const dir = await mkdtemp(path.join(tmpdir(), 'lg-check-refs-'));
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(dir, rel);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, content);
  }
  return dir;
}

test('passes when paths exist and citations point at real headings', async () => {
  const dir = await fixture({
    'SKILL.md': '# Skill\n\nSee `references/guide.md` and `guide.md › Color on glass`.\n',
    'references/guide.md': '# Guide\n\n## Color on glass\n\nText.\n',
  });
  try {
    const { stdout } = await run('node', [script, dir]);
    assert.match(stdout, /No failures/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails on a missing path', async () => {
  const dir = await fixture({
    'SKILL.md': '# Skill\n\nSee `references/missing.md`.\n',
  });
  try {
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /missing path/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails on a citation to a missing heading', async () => {
  const dir = await fixture({
    'SKILL.md': '# Skill\n\nSee `guide.md › No such heading`.\n',
    'references/guide.md': '# Guide\n\n## Color on glass\n',
  });
  try {
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stdout, /does not exist/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('fails when the folder has no SKILL.md', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'lg-check-refs-'));
  try {
    await assert.rejects(run('node', [script, dir]), (err) => {
      assert.match(err.stderr, /No SKILL\.md/);
      return true;
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
