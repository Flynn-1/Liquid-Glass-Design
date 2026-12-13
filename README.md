# Liquid Glass Design

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Skill Version](https://img.shields.io/badge/skill-v4.3.0-blue.svg)](SKILL.md)

An AI agent skill for designing, building, reviewing, and auditing **Liquid Glass** interfaces — Apple's translucent glass material — on native Apple platforms, on the web, and in cross-platform frameworks.

Use it whenever you want an Apple-like frosted-glass UI: glass navigation bars, floating toolbars, capsules, segmented controls, search pills, glass sheets and dialogs — without putting glass on everything.

## About

Liquid Glass is a dynamic material that combines the optical properties of glass with fluidity. Its job is to establish hierarchy, create harmony, and keep interfaces consistent across devices. It belongs on the **functional layer** of an interface (navigation, toolbars, controls, sheets), not as decoration on content.

This repository packages that guidance as a portable agent skill (`SKILL.md` + reference docs) that works with Copilot, Claude Code, and other SKILL.md-compatible agents:

- **Native Apple** (SwiftUI / UIKit / AppKit) — true Liquid Glass via `glassEffect`, `GlassEffectContainer`, `.glass` / `.glassProminent` button styles, and system components that adopt the material automatically.
- **Web** (HTML / CSS / React / Tailwind) — a performance-first `backdrop-filter` approximation with strict budgets, opaque fallbacks, and accessibility overrides. The web version is honest about fidelity: CSS cannot reproduce native refraction, specular rim light, or adaptive tinting.

The skill enforces layer separation, concentric geometry, restrained color, performance budgets, and mandatory accessibility (Reduce Transparency, Increase Contrast, Reduce Motion, dark mode) on every surface it produces.

## What it does

- Routes each request to the right reference: native Apple or web (or both).
- Applies shared principles: glass only on the functional layer, never glass-on-glass, one tinted primary action, concentric corners (`inner = outer − padding`).
- Treats glass as five separable effects — **frost, tint, refraction scale, bevel depth, aberration** — with ranges, defaults, and budgets for each (`references/effects.md`). Frost and tint work in plain CSS; scale, bevel, and aberration need a refraction component, and the skill says so instead of faking them.
- On the web, enforces a hard performance budget: at most 2 visible `backdrop-filter` elements, under 20% of the viewport blurred, no blur on scrolling content, no animating blur/background/shadow.
- On native, prefers standard system toolbars/tab bars/sheets over custom rebuilds, and removes custom backgrounds that fight the system material.
- Runs a verification checklist (contrast, keyboard focus, 44px hit targets, safe areas, OS accessibility toggles) before calling work done.
- Reviews and audits existing glass UI and source code through five lenses (accessibility and legibility, layer discipline, craft, interaction and performance, writing), with severity-tagged findings and cited fixes.
- Ships a checked web stylesheet (`assets/liquid-glass.css`) and example screen, plus scripts that verify contrast ratios and internal references.

## Repository structure

```text
Liquid-Glass-Design/
├── SKILL.md                  # The skill: stance, principles, lenses, report format, modes
├── AGENTS.md                 # Operating manual for agents and contributors
├── NOTICE.md                 # Origin, independence note, items not verified
├── README.md                 # This file
├── LICENSE                   # MIT License
├── .cursorrules              # Cursor entry point
├── GEMINI.md                 # Antigravity entry point
├── .claude-plugin/           # Claude Code marketplace
├── plugin/                   # Claude Code and Codex plugin: manifests, icon, skill in Markdown only
├── assets/
│   ├── liquid-glass.css      # Web tokens and components, light and dark
│   └── example.html          # Self-contained example screen
├── scripts/
│   ├── contrast.mjs          # WCAG contrast checks and token table check
│   ├── check-refs.mjs        # Path and citation checks
│   └── sync-plugin.mjs       # Copies the skill into plugin/ as Markdown
├── evals/                    # Evaluation prompts with expected and forbidden behaviors
└── references/
    ├── liquid-glass.md       # The material: layers, rules, variants, checklist, translation
    ├── native-apple.md       # SwiftUI / UIKit / AppKit guidance + checklist
    ├── web.md                # Web budget, geometry, controls + verification
    ├── web-build.md          # Build track for new HTML and CSS screens
    ├── cross-platform.md     # Apple's names in Flutter, React Native, Tauri, Electron terms
    ├── code-audit.md         # Glass misuse patterns in code, with replacements
    ├── effects.md            # Frost, tint, scale, bevel depth, aberration: ranges and tracks
    └── tokens.md             # Every value with its source class and check date
```

## Installation

This is an [Agent Skills](https://agentskills.io) skill: a folder containing `SKILL.md` plus reference docs. There is no build step or package to install — you copy the folder into the skills directory your IDE/agent reads, and the agent loads it on demand.

**Pick your IDE/agent below** — each one has a ready-to-paste command. Paths are shown for macOS/Linux; on Windows replace `~/` with `%USERPROFILE%\` (for example `~/.claude/skills` → `C:\Users\<you>\.claude\skills`).

### Prerequisites

- `git` (to clone this repository), **or** GitHub CLI `gh` v2.90.0+ for the one-command install.
- Your IDE/agent from the list below.

### Option A: One-command install with GitHub CLI (easiest, all IDEs)

[`gh skill install`](https://cli.github.com/manual/gh_skill_install) (public preview, `gh` 2.90.0+) installs this skill into the correct folder for 50+ agents — Copilot, Claude Code, Cursor, Codex, Antigravity, Cline, Roo Code, Kilo Code, Devin, OpenCode, Gemini CLI, and more. Preview first, then install:

```bash
# Preview the skill contents (nothing is installed yet)
gh skill preview Flynn-1/Liquid-Glass-Design liquid-glass-design

# Install for your agent — user scope = available in every project
gh skill install Flynn-1/Liquid-Glass-Design liquid-glass-design --agent <agent> --scope user

# …or project scope = only inside the current repository (the default)
gh skill install Flynn-1/Liquid-Glass-Design liquid-glass-design --agent <agent>
```

Replace `<agent>` with your tool:

| Agent / IDE | `--agent` value |
|---|---|
| VS Code + GitHub Copilot, Copilot CLI, Copilot app | `github-copilot` |
| Claude Code (terminal, desktop, VS Code/JetBrains extensions) | `claude-code` |
| Cursor | `cursor` |
| OpenAI Codex (CLI, IDE extension, ChatGPT desktop app) | `codex` |
| Google Antigravity (App, IDE, CLI) | `antigravity` |
| Cline (VS Code extension) | `cline` |
| Roo Code (VS Code extension) | `roo` |
| Kilo Code (VS Code / JetBrains / CLI) | `kilo` |
| Devin Desktop / Devin CLI (formerly Windsurf) | `devin` |
| OpenCode (terminal / IDE) | `opencode` |
| Gemini CLI | `gemini-cli` |
| JetBrains IDEs via Junie / AI Assistant | `junie` |
| Continue, Augment, Zencoder, Warp, Goose, Amp, and others | see `gh skill install --help` for the full list |

Update later with `gh skill update liquid-glass-design`.

### Option B: Manual install — pick your IDE

Clone once, then copy the folder into your agent's skills directory:

```bash
git clone https://github.com/Flynn-1/Liquid-Glass-Design.git
cd Liquid-Glass-Design
```

#### VS Code + GitHub Copilot (also Copilot CLI & Copilot app)

```bash
# User level — every project
mkdir -p ~/.copilot/skills
cp -R . ~/.copilot/skills/liquid-glass-design

# Project level — only this repository (run inside your project instead)
mkdir -p .github/skills
cp -R /path/to/Liquid-Glass-Design .github/skills/liquid-glass-design
```

Then open **Chat: Open Customizations** → **Skills**, or type `/` in Copilot Chat and select `liquid-glass-design`. You can also install from the Customization Marketplace: open the Agent Customizations editor → **Browse** → **GitHub Feed** → search `liquid-glass-design` → **Install**.

#### Claude Code

```bash
# User level — every project
mkdir -p ~/.claude/skills
cp -R . ~/.claude/skills/liquid-glass-design

# Project level — only this repository
mkdir -p .claude/skills
cp -R /path/to/Liquid-Glass-Design .claude/skills/liquid-glass-design
```

Invoke it by typing `/liquid-glass-design` in Claude Code, or just describe a glass UI task and Claude loads it automatically.

#### Google Antigravity (App, IDE & CLI)

```bash
# Global — every workspace
mkdir -p ~/.gemini/config/skills
cp -R . ~/.gemini/config/skills/liquid-glass-design

# Workspace — only this project (Antigravity also reads the legacy .agent/skills)
mkdir -p .agents/skills
cp -R /path/to/Liquid-Glass-Design .agents/skills/liquid-glass-design
```

Invoke it with `/liquid-glass-design` in Antigravity, or upload it under **Customizations → Skills** for remote/cloud conversations.

#### OpenAI Codex (CLI, IDE extension & ChatGPT desktop app)

```bash
# User level — every repository
mkdir -p ~/.agents/skills
cp -R . ~/.agents/skills/liquid-glass-design

# Repo level — only this repository
mkdir -p .agents/skills
cp -R /path/to/Liquid-Glass-Design .agents/skills/liquid-glass-design
```

Invoke it with `$liquid-glass-design` or `/skills` in Codex. Codex also discovers `.github/skills/` and `.claude/skills/` in VS Code via its experimental integration.

#### Cursor

```bash
# User level — every project (read by both the Agents Window and Terminal UI)
mkdir -p ~/.agents/skills
cp -R . ~/.agents/skills/liquid-glass-design

# Project level — only this repository
mkdir -p .agents/skills
cp -R /path/to/Liquid-Glass-Design .agents/skills/liquid-glass-design
# Cursor also reads .cursor/skills/ — either folder works
```

Type `/` in Cursor Agent chat and search for `liquid-glass-design`.

#### Cline (VS Code extension)

```bash
# Global — every project
mkdir -p ~/.cline/skills
cp -R . ~/.cline/skills/liquid-glass-design

# Workspace — only this project
mkdir -p .cline/skills
cp -R /path/to/Liquid-Glass-Design .cline/skills/liquid-glass-design
```

Open the Skills menu (scale icon at the bottom of the Cline panel → **Skills** tab), or type `/liquid-glass-design` in chat.

#### Roo Code (VS Code extension)

```bash
# Global — every project
mkdir -p ~/.roo/skills
cp -R . ~/.roo/skills/liquid-glass-design

# Project — only this workspace
mkdir -p .roo/skills
cp -R /path/to/Liquid-Glass-Design .roo/skills/liquid-glass-design
```

Roo also reads the shared `~/.agents/skills/` and `.agents/skills/` folders, so the Codex/Antigravity install above works for Roo too.

#### Kilo Code (VS Code, JetBrains & CLI)

```bash
# Global — every project
mkdir -p ~/.kilo/skills
cp -R . ~/.kilo/skills/liquid-glass-design

# Project — only this workspace
mkdir -p .kilo/skills
cp -R /path/to/Liquid-Glass-Design .kilo/skills/liquid-glass-design
```

Kilo also loads `~/.agents/skills/` by default. Run `/reload` in the CLI, or start a new session, to pick up the skill.

#### Devin Desktop / Devin CLI (formerly Windsurf)

```bash
# Global — every workspace
mkdir -p ~/.config/devin/skills
cp -R . ~/.config/devin/skills/liquid-glass-design

# Workspace — only this project (legacy .windsurf/skills/ is also read)
mkdir -p .devin/skills
cp -R /path/to/Liquid-Glass-Design .devin/skills/liquid-glass-design
```

Check the **Customize → Skills** tab in Devin Desktop, or invoke it with `/liquid-glass-design`.

#### OpenCode (terminal & IDE)

```bash
# Global — every project
mkdir -p ~/.config/opencode/skills
cp -R . ~/.config/opencode/skills/liquid-glass-design

# Project — only this repository
mkdir -p .opencode/skills
cp -R /path/to/Liquid-Glass-Design .opencode/skills/liquid-glass-design
```

OpenCode also reads `~/.claude/skills/`, `~/.agents/skills/`, `.claude/skills/`, and `.agents/skills/`, so a Claude Code or Codex install works here too. Mention `@liquid-glass-design` in a prompt to load it explicitly.

#### JetBrains IDEs (IntelliJ IDEA, WebStorm, PyCharm, …)

JetBrains AI Assistant (Claude Agent / Codex) and Junie read skills from local directories and external registries:

1. Clone this repo somewhere stable, e.g. `~/skills/Liquid-Glass-Design`.
2. Go to **Settings | Tools | AI Assistant | Skills** → **Manage Skill Directories** → add `~/skills/Liquid-Glass-Design` as a **Global** directory (all projects) or **Project** directory (this project only).
3. Or add this repository as an **External Registry** (**Manage External Registries** → URL `https://github.com/Flynn-1/Liquid-Glass-Design`), then install `liquid-glass-design` from the Skills page at IDE, Project, Codex, or Claude Agent level.
4. Invoke it in AI Chat with `$liquid-glass-design`, or click **Try in chat** on the Skills page.

Installing into `~/.claude/skills/` or `~/.agents/skills/` (above) also works — JetBrains detects existing Claude Code/Codex skills and offers to import them.

#### Any other Agent Skills-compatible tool

If your agent follows the [Agent Skills open standard](https://agentskills.io), copy this folder into whatever skills directory it documents — the layout is always `<skills-dir>/liquid-glass-design/SKILL.md` with `references/` beside it. The shared cross-agent folders `~/.agents/skills/` (user) and `.agents/skills/` (project) are read by most tools (Codex, Antigravity, Cursor, Roo, Kilo, OpenCode, Copilot CLI, Devin), so installing there once usually covers everything:

```bash
mkdir -p ~/.agents/skills
cp -R . ~/.agents/skills/liquid-glass-design
```

> **Note:** After copying, make sure the destination contains `SKILL.md` directly (i.e. `<skills-dir>/liquid-glass-design/SKILL.md`). If your copy created a nested folder (for example `liquid-glass-design/Liquid-Glass-Design/SKILL.md`), move the contents up one level. The folder name must match the skill `name` in `SKILL.md` (`liquid-glass-design`), or some agents will silently skip it.

### Option C: Symlink (best if you want updates)

Clone once to a stable location and symlink it into each agent's skills folder, so `git pull` updates every IDE at once:

```bash
git clone https://github.com/Flynn-1/Liquid-Glass-Design.git ~/skills/Liquid-Glass-Design

# Example: VS Code / Copilot + Claude Code + shared .agents folder
mkdir -p ~/.copilot/skills ~/.claude/skills ~/.agents/skills
ln -s ~/skills/Liquid-Glass-Design ~/.copilot/skills/liquid-glass-design
ln -s ~/skills/Liquid-Glass-Design ~/.claude/skills/liquid-glass-design
ln -s ~/skills/Liquid-Glass-Design ~/.agents/skills/liquid-glass-design
```

Then update anytime with:

```bash
cd ~/skills/Liquid-Glass-Design && git pull
```

### Verify the installation

1. Restart your agent / reload your IDE window so it picks up new skills (Claude Code, Codex, and Kilo detect changes automatically; Copilot CLI uses `/skills reload`).
2. Confirm the folder exists, for example:

   ```bash
   ls ~/.copilot/skills/liquid-glass-design/SKILL.md   # VS Code / Copilot
   ls ~/.claude/skills/liquid-glass-design/SKILL.md    # Claude Code
   ls ~/.agents/skills/liquid-glass-design/SKILL.md    # Codex / Antigravity / Cursor / Roo / Kilo / OpenCode
   ls ~/.gemini/config/skills/liquid-glass-design/SKILL.md  # Antigravity global
   ```

3. Invoke the skill directly (type `/liquid-glass-design` in Claude Code, Antigravity, Cursor, Cline, or Devin; `$liquid-glass-design` in Codex or JetBrains; `/` in VS Code Copilot Chat) **or** just ask your agent something like *"Build a floating glass toolbar"* — it should apply the Liquid Glass rules (functional layer only, opaque fallback, accessibility overrides) instead of blurring every card.

## Usage

Once installed, you don't invoke the skill manually — just describe what you want. The skill triggers on mentions of Liquid Glass, glassmorphism, frosted glass, iOS 26 / macOS 26 style, glass navigation bars, floating toolbars, capsules, glass sheets/dialogs, or `glassEffect`.

### Example prompts

```text
Build a floating glass navigation bar for my SwiftUI app.
```

```text
Add a frosted-glass toolbar to this React header — keep it performant on mobile.
```

```text
Convert this settings screen to iOS 26 Liquid Glass style.
```

```text
Make a glass sheet/dialog for confirming an action, with Reduce Transparency support.
```

```text
Review this screen: I put glass behind every card. What is wrong?
```

```text
Audit this CSS for glass problems: backdrop-filter on every list row.
```

```text
Review my LiquidGlass hero pill: frost 1, tint 0.6, scale 80, bevelDepth 40, aberration 16. Ship it?
```

### How it works

1. **Pick the target** — native Apple (`references/native-apple.md`), web (`references/web.md`), or both. If unclear, the agent asks one short question.
2. **Apply shared principles** — layer separation, no glass-on-glass, restrained color (tint only the primary action), concentric geometry, standard iconography, legibility over effect.
3. **Deliver + verify** — code/files plus the budget and accessibility rules applied, and the reference checklist run before the work is called done.

### Quick examples

Native (SwiftUI, iOS 26 / macOS Tahoe SDK):

```swift
Button("Continue") { }
    .buttonStyle(.glassProminent)
    .tint(.blue)
```

Web (opaque first, blur as enhancement only) — start from [`assets/liquid-glass.css`](assets/liquid-glass.css):

```css
.glass {
  background: var(--glass-bg-solid); /* opaque fallback */
}

@supports (backdrop-filter: blur(1px)) {
  .glass {
    background: var(--glass-bg);
    backdrop-filter: blur(16px) saturate(150%);
  }
}
```

See [`references/liquid-glass.md`](references/liquid-glass.md) for the material rules, [`references/native-apple.md`](references/native-apple.md) and [`references/web.md`](references/web.md) for platform guidance, and [`references/tokens.md`](references/tokens.md) for every value with its source.

## Accessibility & performance

- **Accessibility is mandatory:** surfaces must become solid and legible under Reduce Transparency, Increase Contrast, and Reduce Motion, in both light and dark mode.
- **Web budget:** ≤ 2 visible blurred elements, < 20% of the viewport blurred, blur ≤ 16px on bars (≤ 20px on a single open sheet), `saturate()` ≤ 150%, 44×44px minimum hit targets.
- **Native:** prefer system components; group sibling glass elements in one `GlassEffectContainer`; never nest glass inside glass.

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

You may use, copy, modify, merge, publish, and distribute this skill freely, including commercially, provided the copyright and permission notice are included. The software is provided "as is", without warranty of any kind.

---

Made for building calm, legible, Apple-like glass interfaces — on native platforms with true Liquid Glass, and on the web with an honest, performant approximation.
