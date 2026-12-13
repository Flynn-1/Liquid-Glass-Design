# Notice

## Origin

This skill was written from scratch for this repository. Its structure — modes, lenses,
severity scale, citation format, token table, code-audit patterns, and checks — follows the
general shape of mature agent-skill repositories, but every sentence of guidance, every
example, and every script here is original work for Liquid Glass. No text was copied from
any other skill repository.

The design rules themselves summarize Apple's published guidance: the Human Interface
Guidelines (Materials, Color, Layout, Accessibility), the Liquid Glass technology overviews,
and WWDC25 sessions 219, 284, 310, 323, and 356. Summaries are in our own words; follow the
links in `references/liquid-glass.md` for Apple's full wording.

## What this repository contains

| Path | What it is |
| --- | --- |
| `SKILL.md` | The skill: stance, principles, lenses, report format, improvement mode |
| `references/liquid-glass.md` | Curated guide to the material, with review checklist and cross-platform translation |
| `references/native-apple.md` | Native adoption workflow and SwiftUI custom elements |
| `references/web.md` | Web performance budget, geometry, controls, and verification |
| `references/web-build.md` | Build track for new HTML and CSS screens |
| `references/cross-platform.md` | Apple's names in Flutter, React Native, Tauri, and Electron terms |
| `references/code-audit.md` | Code patterns for glass misuse, with citations and replacements |
| `references/tokens.md` | Every value the skill gives, with its source class and check date |
| `assets/liquid-glass.css`, `assets/example.html` | Web tokens, components, and example screen |
| `scripts/contrast.mjs`, `scripts/check-refs.mjs`, `scripts/sync-plugin.mjs` | Contrast checks, reference checks, and plugin sync, no dependencies |
| `evals/` | Evaluation prompts with expected and forbidden behaviors |
| `plugin/` | Claude Code and Codex plugin: manifests, listing icon, the skill in Markdown only |

## Apple's guidance

This project is independent and is not affiliated with or endorsed by Apple. Apple, Liquid
Glass, SwiftUI, UIKit, and AppKit are trademarks of Apple Inc. The MIT License in `LICENSE`
covers this repository's own text and code; it does not cover Apple's trademarks or any
Apple-published material, which is summarized here with attribution and never reproduced at
length.

## Not verified here

- Hex and RGB values for Apple's system colors. Apple publishes them as images, so the
  guidance text has none. The palette in `assets/liquid-glass.css` uses values chosen by
  this skill and checked for contrast.
- Real-device scrolling performance of any web glass surface. Test on a real iOS Safari
  device and a mid-tier Android before shipping.
- Exact API symbol names on the newest SDKs. Verify against current Apple documentation
  when precision matters.
- Framework API names in `cross-platform.md`. Check each one against the version of the
  framework you use.

## Checks

Run the checks in `AGENTS.md`, under "Checks before finishing any change".
