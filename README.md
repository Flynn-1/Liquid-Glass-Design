# Liquid Glass Design

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Skill Version](https://img.shields.io/badge/skill-v3.0.0-blue.svg)](SKILL.md)

A reusable AI agent skill for designing and building **Liquid Glass** interfaces — Apple's translucent glass material — on both native Apple platforms and the web.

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
- On the web, enforces a hard performance budget: at most 2 visible `backdrop-filter` elements, under 20% of the viewport blurred, no blur on scrolling content, no animating blur/background/shadow.
- On native, prefers standard system toolbars/tab bars/sheets over custom rebuilds, and removes custom backgrounds that fight the system material.
- Runs a verification checklist (contrast, keyboard focus, 44px hit targets, safe areas, OS accessibility toggles) before calling work done.

## Repository structure

```text
Liquid-Glass-Design/
├── SKILL.md                  # Skill entry point: routing + shared principles
├── README.md                 # This file
├── LICENSE                   # MIT License
└── references/
    ├── native-apple.md       # SwiftUI / UIKit / AppKit guidance + checklist
    └── web.md                # Web tokens, surfaces, budget + checklist
```

## Installation

### Prerequisites

- An AI coding agent that supports skills (for example VS Code with Copilot, Claude Code, or another `SKILL.md`-compatible agent).
- `git` (to clone this repository).

No build step, dependencies, or package install are required — a skill is just Markdown instructions your agent loads on demand.

### Option 1: Clone and install for your user account (recommended)

```bash
# Clone the skill
git clone https://github.com/Flynn-1/Liquid-Glass-Design.git
cd Liquid-Glass-Design

# Install it where your agent looks for user skills.
# Pick the path for your agent (create the folder if needed):

# VS Code / Copilot (user level)
mkdir -p ~/.copilot/skills
cp -R . ~/.copilot/skills/liquid-glass-design

# Claude Code (user level) — use this instead if you use Claude Code
# mkdir -p ~/.claude/skills
# cp -R . ~/.claude/skills/liquid-glass-design
```

> **Note:** If you copy with `cp -R . <dest>`, make sure the destination ends up containing `SKILL.md` directly (i.e. `~/.copilot/skills/liquid-glass-design/SKILL.md`). If your copy creates a nested folder, move the contents up one level.

### Option 2: Install per-project

Copy (or clone) the skill into your project's skills folder so it only applies to that project:

```bash
# Inside your project repository
mkdir -p .github/skills
git clone https://github.com/Flynn-1/Liquid-Glass-Design.git .github/skills/liquid-glass-design
```

For Claude Code projects, use `.claude/skills/liquid-glass-design/` instead of `.github/skills/`.

### Option 3: Symlink (best if you want updates)

```bash
git clone https://github.com/Flynn-1/Liquid-Glass-Design.git ~/skills/Liquid-Glass-Design
mkdir -p ~/.copilot/skills
ln -s ~/skills/Liquid-Glass-Design ~/.copilot/skills/liquid-glass-design
```

Then update anytime with:

```bash
cd ~/skills/Liquid-Glass-Design && git pull
```

### Verify the installation

1. Restart your agent / reload the VS Code window so it picks up new skills.
2. Confirm the folder exists:

   ```bash
   ls ~/.copilot/skills/liquid-glass-design/SKILL.md
   # or, for a project install:
   ls .github/skills/liquid-glass-design/SKILL.md
   ```

3. Ask your agent something like *"Build a floating glass toolbar"* — it should apply the Liquid Glass rules (functional layer only, opaque fallback, accessibility overrides) instead of blurring every card.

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

Web (opaque first, blur as enhancement only):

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

See [`references/native-apple.md`](references/native-apple.md) and [`references/web.md`](references/web.md) for the full guidance, tokens, budgets, and checklists.

## Accessibility & performance

- **Accessibility is mandatory:** surfaces must become solid and legible under Reduce Transparency, Increase Contrast, and Reduce Motion, in both light and dark mode.
- **Web budget:** ≤ 2 visible blurred elements, < 20% of the viewport blurred, blur ≤ 16px on bars (≤ 20px on a single open sheet), `saturate()` ≤ 150%, 44×44px minimum hit targets.
- **Native:** prefer system components; group sibling glass elements in one `GlassEffectContainer`; never nest glass inside glass.

## License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

You may use, copy, modify, merge, publish, and distribute this skill freely, including commercially, provided the copyright and permission notice are included. The software is provided "as is", without warranty of any kind.

---

Made for building calm, legible, Apple-like glass interfaces — on native platforms with true Liquid Glass, and on the web with an honest, performant approximation.
