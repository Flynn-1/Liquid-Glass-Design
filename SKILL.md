---
name: liquid-glass-design
description: Design and build Liquid Glass interfaces, Apple's translucent glass material, on both native Apple platforms (SwiftUI, UIKit, AppKit) and the web (HTML/CSS/React/Tailwind with backdrop-filter). Use whenever the user mentions Liquid Glass, glassmorphism, frosted glass, iOS 26 or macOS 26 style, glass navigation bars, floating toolbars, capsules, glass sheets or dialogs, glassEffect, or wants an Apple-like translucent UI, even if they don't say "Liquid Glass". Routes to a native or web reference and enforces layer separation, performance budgets, opaque fallbacks, and accessibility. Do not use for data tables, long lists or content-layer styling, or for brands that are not Apple-like.
version: 3.0.0
---

# Liquid Glass

Liquid Glass is a dynamic material that combines the optical properties of glass with fluidity. Its job is to establish hierarchy, create harmony, and keep interfaces consistent across devices. It is a tool for the **functional layer** of an interface, not a decoration for everything.

## Step 1: Pick the target

| Target | Read |
|---|---|
| SwiftUI, UIKit, AppKit, an Apple platform app | `references/native-apple.md` |
| Website, web app, HTML/CSS, React, Tailwind | `references/web.md` |
| Both (e.g. a marketing site plus an app) | Read both; keep the shared rules below consistent |

If the target is unclear, ask one short question.

## Step 2: Shared principles (both targets)

1. **Layer separation.** Glass belongs on the functional layer: navigation, toolbars, grouped action capsules, segmented controls, search pills, primary actions, sheets, popovers, toasts. The content layer (lists, tables, cards, body text, media) stays clean and uses no glass.
2. **Never glass on glass.** Don't stack glass surfaces or put glass on every row, cell, or card.
3. **Restrained color.** Be judicious with color in controls and navigation so content can show through. Reserve a tint or prominent fill for the single primary action.
4. **Concentric geometry.** Inner radius = outer radius − padding (clamped at 0). Pills and capsules are fully rounded. Group related actions in one capsule; separate distinct groups with space.
5. **Standard iconography and predictable placement.** Icon-only controls need accessible names. Don't mix icon-only and text buttons in one shared glass surface.
6. **Legibility beats effect.** If text can't meet contrast over a busy backdrop, raise opacity rather than shrinking or lightening text.
7. **Accessibility is mandatory.** Respect Reduce Transparency, Increase Contrast, Reduce Motion, and dark mode. Surfaces must become solid and legible under each.
8. **Be honest about fidelity.** Native platforms render true Liquid Glass. Web `backdrop-filter` is only a frosted approximation with no refraction, specular rim light, or adaptive tinting. Never claim native fidelity from CSS.

## Step 3: Deliver

- Show the code or files, state which budget and accessibility rules were applied, and list anything not verifiable here (real-device scrolling performance, OS accessibility toggles).
- Run the checklist at the end of the relevant reference before calling the work done.

## Source basis

Native guidance follows Apple's Liquid Glass technology overview (adoption, design principles, Landmarks sample). Web guidance is a performance-first adaptation. Platform APIs change, so verify symbol names against current Apple documentation when precision matters.
