import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseColor, composite, contrastRatio, themeVars, textPairs, checkTokenTable } from './contrast.mjs';

test('parseColor handles hex and rgb forms', () => {
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor('#0067d6'), { r: 0, g: 103, b: 214, a: 1 });
  assert.deepEqual(parseColor('rgba(255, 255, 255, 0.88)'), { r: 255, g: 255, b: 255, a: 0.88 });
  assert.throws(() => parseColor('banana'));
});

test('composite blends alpha over an opaque background', () => {
  const out = composite({ r: 255, g: 255, b: 255, a: 0.5 }, { r: 0, g: 0, b: 0, a: 1 });
  assert.deepEqual(out, { r: 127.5, g: 127.5, b: 127.5, a: 1 });
});

test('contrastRatio is 21 for black on white and 1 for identical colors', () => {
  const black = parseColor('#000000');
  const white = parseColor('#ffffff');
  assert.ok(Math.abs(contrastRatio(black, white) - 21) < 0.01);
  assert.ok(Math.abs(contrastRatio(white, white) - 1) < 0.01);
});

test('themeVars reads light and dark custom properties', () => {
  const css = `
    :root { --a: #111111; --b: #222222; }
    @media (prefers-color-scheme: dark) {
      :root:not([data-theme="light"]) { --a: #eeeeee; }
    }
    :root[data-theme="dark"] { --b: #dddddd; }
  `;
  const { light, dark } = themeVars(css);
  assert.equal(light['--a'], '#111111');
  assert.equal(dark['--a'], '#eeeeee');
  assert.equal(dark['--b'], '#dddddd');
  assert.equal(light['--b'], '#222222');
});

test('textPairs returns the seven glass text pairs', () => {
  const vars = {
    '--canvas': '#f2f3f7',
    '--surface': '#ffffff',
    '--glass-bg-solid': '#f5f6f8',
    '--text-primary': '#111827',
    '--text-secondary': '#374151',
    '--text-muted': '#4b5563',
    '--accent-fill': '#0067d6',
    '--accent-text': '#0067d6',
  };
  const pairs = textPairs(vars);
  assert.equal(pairs.length, 7);
  for (const pair of pairs) {
    assert.ok(contrastRatio(pair.fg, pair.bg) >= 4.5, `${pair.name} must reach 4.5:1`);
  }
});

test('checkTokenTable flags a mismatch and passes a match', () => {
  const css = `:root { --x: #111111; } @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --x: #eeeeee; } }`;
  const good = '| `--x` | `#111111` | `#eeeeee` | Skill suggestion | 2026-12-13 | note |';
  const bad = '| `--x` | `#111112` | `#eeeeee` | Skill suggestion | 2026-12-13 | note |';
  assert.deepEqual(checkTokenTable(good, css).problems, []);
  assert.equal(checkTokenTable(bad, css).problems.length, 1);
  assert.equal(checkTokenTable('no table here', css).problems.length, 1);
});
