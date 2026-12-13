# AGENTS.md

Operating manual for AI agents working in this repository, or using it from another project.

## What this repository is

Liquid Glass Design: a design-and-build skill (`SKILL.md`) for Apple's Liquid Glass material,
backed by curated guides for native Apple platforms and the web, a token table with sources,
a web stylesheet and example screen, and scripts that check contrast and internal references.
The same skill ships as a Claude Code and Codex plugin from `plugin/`, whose skill folder is a
generated copy of the root in Markdown only, without the scripts.

## Running a glass review or build

1. Read `SKILL.md` in full. It defines the specialist's stance, the shared principles, the
   five audit lenses, the report format, and the improvement process.
2. Pick files from `SKILL.md`: the always-load set and the "Load by what is on screen" table.
3. Load the always-load set (`liquid-glass.md`, `tokens.md`, plus `native-apple.md` or
   `web.md`, plus `cross-platform.md` unless the app is SwiftUI, UIKit, or AppKit) and 2 to 4
   more files for what is on screen. Never load the whole directory.
4. Cite every recommendation as `file.md › Heading` with a short quote.
5. Use the user's framework vocabulary (Flutter, React Native, Tauri, Electron, SwiftUI,
   UIKit, AppKit, HTML/CSS).
6. Tag each finding Critical, High, Medium, or Low, and use the report format from `SKILL.md`:
   Summary, Critical, Improvements, Craft notes, What works, Platform notes. Each finding has
   a What, a Why with a citation, and a Fix.
7. Cite a guide or label the point as your own judgment; never invent one. A strong design
   gets a short review, not a list of manufactured findings.
8. When reviewing code rather than screenshots, follow `references/code-audit.md` and cite
   `path:line` beside each guide.

## File map

| Path | Role | Edit by hand? |
| --- | --- | --- |
| `SKILL.md` | The skill: stance, principles, lenses, report format, improvement mode | Yes |
| `AGENTS.md` | This file | Yes |
| `README.md` | Installation and overview for people | Yes |
| `.cursorrules` | Entry point for Cursor | Yes |
| `GEMINI.md` | Entry point for Antigravity | Yes |
| `.github/workflows/checks.yml` | CI: runs the offline checks below on every pull request and push to `main` | Yes |
| `references/liquid-glass.md` | Curated guide to the material: layers, rules, variants, checklist, translation | Yes |
| `references/native-apple.md` | Native adoption workflow, SwiftUI custom elements, checklist | Yes |
| `references/web.md` | Web budget, tokens, geometry, controls, verification | Yes |
| `references/web-build.md` | Build track for new HTML and CSS screens | Yes |
| `references/cross-platform.md` | Apple's vocabulary and conventions for Flutter, React Native, Tauri, and Electron | Yes |
| `references/code-audit.md` | Code patterns to search for, with citations and replacements | Yes |
| `references/effects.md` | Frost, tint, refraction scale, bevel depth, aberration: ranges, tracks, review | Yes |
| `references/tokens.md` | Every value with its source class and check date. The generated table must match the stylesheet | Yes, then run the checks |
| `assets/liquid-glass.css`, `assets/example.html` | Web tokens, components, and example screen | Yes, then run the checks |
| `scripts/contrast.mjs`, `scripts/contrast.test.mjs` | Contrast checks and their tests | Yes |
| `scripts/check-refs.mjs`, `scripts/check-refs.test.mjs` | Checks that referenced paths exist and citations point to real headings, in the root or in the folder it is given, and its tests | Yes |
| `evals/` | Prompts and rubric for comparing answers with and without the skill | Yes |
| `NOTICE.md` | Origin, independence note, and items not verified | Yes |
| `.claude-plugin/marketplace.json`, `plugin/.claude-plugin/plugin.json` | Claude Code marketplace and plugin manifest | Yes |
| `plugin/assets/icon.svg` | Directory listing icon and Codex logo, an SVG that only draws | Yes, then run the tests |
| `plugin/.codex-plugin/`, `.agents/plugins/marketplace.json` | Codex plugin manifest and marketplace | Yes |
| `plugin/skills/liquid-glass-design/` | The plugins' copy of `SKILL.md`, `references/`, and `assets/` in Markdown only: no scripts, no text marked repository-only, and the stylesheet and example page as code samples in `liquid-glass.css.md` and `example.html.md` | No, run `node scripts/sync-plugin.mjs` |
| `scripts/sync-plugin.mjs`, `scripts/sync-plugin.test.mjs` | Writes and checks the plugins' copy, and its tests | Yes |

## Releasing the plugin

`version` in `plugin/.claude-plugin/plugin.json` decides when Claude Code users get an update: an
installed copy stays as it is until that string changes, however many commits land. Raise it
(semver) in every change that alters anything under `plugin/`: patch for wording and reference
updates, minor for a new mode or reference file, major for a change to how people install or
invoke the skill.

## Checks before finishing any change

```bash
node --check scripts/contrast.mjs
node --check scripts/check-refs.mjs
node --check scripts/sync-plugin.mjs
node --test scripts/*.test.mjs                                        # must pass
node scripts/check-refs.mjs                                           # must report no failures
node scripts/contrast.mjs assets/liquid-glass.css --tokens references/tokens.md   # must pass
node scripts/sync-plugin.mjs --check                                  # must report a match
```

CI runs the same checks on every pull request and push to `main`. `scripts/check-refs.mjs`
confirms that every path the skill names exists and that every `file.md › Heading` citation
points to a real heading. `scripts/sync-plugin.mjs --check` keeps the plugins' copy in step
with the root. The tests also fail when `plugin/` holds a file type the plugin directory
refuses or cannot check, such as a PNG or a font, a file that starts with `#!` or is not UTF-8
text, or more than 500 KiB; when the Claude and Codex manifests disagree on the display name
or the author; when the icon that `plugin.json` names is not the plugin's one SVG; when a file
in `plugin/` holds a web address, a command, or another kind of text the directory takes out;
or when a `node`, `python`, or shell command line in a code block or code span names a file
the plugin ships.

## Conventions

- Keep `SKILL.md` under about 450 lines; Anthropic's skill guidance caps the body at 500. It
  loads in full every time the skill triggers, and it names every guide so that no reference
  sits more than one level away from it.
- All guidance in `references/` is written for this skill in our own words. Summarize Apple's
  published guidance; do not paste whole passages from Apple's pages into the references.
- `references/tokens.md` lists every value with its source class. When a number changes in
  `assets/liquid-glass.css`, change the table in the same commit and run the contrast check.
- `plugin/` holds only Markdown, text, JSON, YAML, and one SVG, its icon: the Claude plugin
  directory accepts scripts and other code only from Verified organizations, and this
  repository's owner is not one. So `plugin/skills/liquid-glass-design/` leaves out `scripts/`,
  and any other file it copies, such as the stylesheet, becomes a Markdown code sample
  (`liquid-glass.css.md`) that the copy's Markdown names instead; the sync refuses a file that
  is not UTF-8 text. It holds real files, never symlinks: the directory refuses symlinks and
  Codex drops them on install. Edit the root, then run `node scripts/sync-plugin.mjs`.
- Keep the maker in the display name, as in `Liquid Glass Design by Flynn-1`: the directory
  flags a plugin named after Apple unless its display name adds "Unofficial" or who makes it,
  and the plugin's `name` can't be the brand alone. The maker named there is the author in
  both manifests (and Codex's `developerName`); keep the Claude and Codex values the same.
- Keep bitmap images such as PNG and JPEG, and fonts, out of `plugin/`: the directory's
  automated review can't check them and refuses a version that has one, the listing icon
  included. So the icon is an SVG, `plugin/assets/icon.svg`, which `plugin.json` names and
  Codex uses as its logo. From this repository's owner the directory takes an SVG that only
  draws: shapes, text, gradients, and filters, with no script, `<style>` element, animation,
  link, embedded image, document type, or data a drawing program adds. So write it by hand,
  and keep comments out of it too. Keep pictures and fonts out of the root `assets/` and
  `references/` as well, which the sync copies.
- Keep commands and web addresses out of every file in `plugin/`: the directory's check takes
  out install steps, shell and download commands, package manager names, variables such as
  `$TOKEN`, names of settings and agent files, character codes, and web addresses, bare
  domains included. It matches words, and it names only some of the files it flags. Addresses
  can stay in the README and in the link fields of `plugin/.claude-plugin/plugin.json`, so the
  Codex manifest has none. The check also reads a name that ends in `.md` as an address, so
  the sync writes a page the copy leaves out as `buttons`, not `buttons.md`. It flags code
  that looks like an address too, such as `window.top`: keep a dotted name such as
  `MediaQuery.sizeOf` in code formatting, where the check has let it pass. Reword such text,
  or put it between the repository-only markers.
- Write `SKILL.md` and `references/` so they work without `scripts/`. Put text that only a
  repository install can use, such as a command that runs a script, between a
  `<!-- repository-only -->` line and a `<!-- /repository-only -->` line: the copy leaves it
  out, so no command in the plugin names a file the plugin ships. Next to it, say what to do
  without the script, as `web-build.md › Verify` does. When the skill starts naming a file
  outside `references/` and `assets/`, add it to `MIRRORED` in that script, unless it is a
  script.
- Commit generated changes separately from hand-written changes.
- Do not commit `.cache/`, `.omc/`, or other local state.
