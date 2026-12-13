# Liquid Glass for Web: Performance-First

## Contents
0. Reality check
1. Adoption workflow
2. Performance budget
3. Layer separation
4. Tokens and surfaces
5. Geometry
6. Typography and content
7. Controls, dialogs, hit areas
8. Verification
9. Anti-patterns
10. References

## 0. Reality check

CSS `backdrop-filter` is a frosted-glass approximation. It cannot reproduce native refraction, specular rim light, or adaptive tinting, and it does not use the optimized OS compositor path. Never claim pixel-authentic native Liquid Glass on the web. Design for a cheap, legible approximation.

## 1. Adoption workflow

Do not reinvent the interface. Follow this order:

1. Inventory existing components; classify each as functional layer or content layer.
2. Replace custom controls with native/standard elements where possible (`<button>`, `<dialog>`, `popover`, native inputs).
3. Apply tokens, geometry, and typography from sections 4–6.
4. Apply glass only to functional-layer surfaces within the budget in section 2.
5. Verify with section 8. Fix failures before adding more glass.

## 2. Performance budget (hard rules)

`backdrop-filter` re-rasterizes everything painted underneath on every frame. Cost scales with glass area × blur radius, and is worst on iOS Safari.

| Surface | Max blur | Max area | Notes |
|---|---|---|---|
| Small capsule / pill / segmented control | 12px | Small, fixed | Preferred glass surface |
| Floating toolbar / header bar | 16px | Height ≤ 64px | One blurred bar per viewport edge |
| Sheet / dialog / popover | 20px | One at a time, only while open | Remove blur when closed |
| Full-height sidebar | Avoid glass | n/a | Use solid/translucent background; glass only on the active pill |

- Total blurred area **< 20% of the viewport**. At most **2** visible `backdrop-filter` elements at once.
- Never apply `backdrop-filter` to a scrolling container, list, table, card, or any element whose backdrop moves except the page scroll under a fixed bar.
- Never stack glass on glass. Never put glass on every row/cell/card.
- Never animate `filter`, `backdrop-filter`, `background-color`, or `box-shadow` on glass. Animate only `transform` and `opacity`, briefly, on interaction.
- No permanent `will-change` on glass elements.
- `saturate()` ≤ 150%.
- Prefer opaque or near-opaque surfaces (alpha ≥ 0.85) so blur is a subtle enhancement, not a legibility requirement.

## 3. Layer separation

- Glass only on the functional layer: floating nav, toolbars, grouped action capsules, segmented controls, search pills, primary actions, sheets, popovers, toasts.
- Content layer stays clean: grouped lists, hairline dividers, tabular numbers, generous padding. No glass, no heavy shadows.
- Avoid gratuitous KPI card grids, rainbow gradient avatars, and pulsing badges unless data density genuinely requires them. Prefer one typographic telemetry line and clickable rows.

## 4. Tokens and surfaces

Declare the scheme early and on `:root`/`html` (not `body`):

```html
<meta name="color-scheme" content="light dark">
```

```css
:root {
  color-scheme: light dark;
  --canvas: #f2f3f7;
  --glass-bg: rgba(255, 255, 255, 0.88);
  --glass-bg-solid: #f5f6f8;
  --glass-border: rgba(15, 23, 42, 0.09);
  --glass-highlight: rgba(255, 255, 255, 0.9);
  --glass-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
  --scroll-edge: rgba(242, 243, 247, 0.96);
  --text-primary: #111827;
  --text-secondary: #374151;
  --text-muted: #4b5563;
  --accent: #0071e3;
}

@media (prefers-color-scheme: dark) {
  :root {
    --canvas: #0b0d12;
    --glass-bg: rgba(22, 26, 36, 0.85);
    --glass-bg-solid: #161a24;
    --glass-border: rgba(255, 255, 255, 0.11);
    --glass-highlight: rgba(255, 255, 255, 0.14);
    --glass-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
    --scroll-edge: rgba(11, 13, 18, 0.96);
    --text-primary: #f5f5f7;
    --text-secondary: #d1d5db;
    --text-muted: #98989d;
    --accent: #0a84ff;
  }
}
```

Every surface token must have light and dark values, including scroll-edge and ambient canvas. No light-only hardcoded colors.

Base surface is opaque first; blur is an enhancement only where supported:

```css
.glass {
  background: var(--glass-bg-solid);
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-highlight), var(--glass-shadow);
}

@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px))) {
  .glass {
    background: var(--glass-bg);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
    backdrop-filter: blur(16px) saturate(150%);
  }
}

.glass-capsule {
  border-radius: 999px;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.glass-capsule:active { transform: scale(0.97); }

/* Prominent action: opaque gradient, no backdrop blur needed */
.glass-prominent {
  background: linear-gradient(180deg, #0a84ff, #0071e3);
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 4px 14px rgba(0, 113, 227, 0.32);
}
```

### Accessibility overrides (mandatory)

```css
@media (prefers-reduced-transparency: reduce) {
  .glass, .glass-capsule {
    background: var(--glass-bg-solid);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

@media (prefers-contrast: more) {
  .glass, .glass-capsule {
    background: var(--glass-bg-solid);
    border-width: 2px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .glass-capsule { transition: none; }
  .glass-capsule:active { transform: none; }
}

.glass-capsule:focus-visible,
.glass:focus-visible {
  outline: 2px solid var(--text-primary);
  outline-offset: 2px;
}
```

### Scroll edge: no second blur pass

Do not stack a blurred mask under a blurred toolbar. Pick one cheap technique:

```css
/* Option A (preferred): fade the scroller with a mask */
.glass-scroll {
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, black 28px);
  mask-image: linear-gradient(to bottom, transparent 0, black 28px);
}

/* Option B: gradient overlay, no filter, token-driven for both modes */
.scroll-edge {
  background: linear-gradient(to bottom, var(--scroll-edge), transparent);
  pointer-events: none;
}
```

### Ambient canvas (cheap, static)

```css
.ambient-canvas {
  background-color: var(--canvas);
  background-image: radial-gradient(at 15% 10%, rgba(0, 113, 227, 0.06), transparent 50%);
}
```

Static gradients only. Never animate them.

## 5. Geometry

Concentric corners: innerRadius = outerRadius − padding, clamped at 0.

| Outer radius | Padding | Inner radius |
|---|---|---|
| 28px | 12px | 16px |
| 20px | 8px | 12px |
| 16px | 8px | 8px |

- Spacing scale: 4, 8, 12, 16, 20, 24px. Pills use `border-radius: 999px`.
- Group related actions in one capsule; separate distinct groups with spacing; the primary CTA gets its own prominent pill at the trailing edge. Do not mix icon-only and text buttons in one shared glass background.
- Inset sheets float from viewport edges with safe-area padding: `inset: max(16px, env(safe-area-inset-top))` etc. per edge.
- Edge-to-edge content: let content extend under floating bars; add `scroll-padding` so nothing is obscured.
- Adaptability: test narrow and wide widths. Sidebars collapse to top/bottom bars; inset sheets become full-screen on small viewports. Use container queries where component width varies independently of viewport.

## 6. Typography and content

- System stack: `-apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, sans-serif`; headings `letter-spacing: -0.025em`.
- Section headers in Title Case, never ALL CAPS.
- `font-variant-numeric: tabular-nums` on metrics, counts, quotas, timestamps.
- Text on glass must meet WCAG AA over the worst-case busy backdrop. If it can't be guaranteed, raise surface opacity.

## 7. Controls, dialogs, and hit areas

- Minimum hit target 44×44px for every interactive glass control (pad the hit area, not the visual).
- Icon-only controls require `aria-label`.
- Modals: native `<dialog>` with `showModal()`; style `::backdrop`; `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`. No `role="dialog"`, `aria-modal`, manual focus trap, or Esc handler. Scope display rules with `dialog[open]`.
- Non-modal panels/menus/toasts: use the `popover` attribute, not `<dialog>`.
- Style native `<option>` elements for both modes. Use `accent-color` for native checkboxes/radios/sliders.

## 8. Verification (required before shipping)

1. Count visible `backdrop-filter` elements: ≤ 2, total area < 20% of viewport.
2. Scroll with fixed glass visible on a real iOS Safari device and a mid-tier Android: no jank (desktop FPS meter is a secondary signal only).
3. Toggle Reduce Transparency, Reduce Motion, Increased Contrast, dark mode: surfaces become solid and legible.
4. Check light and dark contrast over the busiest background.
5. Keyboard-only pass: every glass control reachable with a visible focus ring.
6. Narrow/wide viewport pass; safe-area insets respected.
7. Confirm no animation touches `filter`, `backdrop-filter`, or `background-color` on glass.

## 9. Anti-patterns

- Glass sidebar + glass toolbar + glass cards simultaneously.
- `blur(24px) saturate(190%)` on large surfaces.
- Blurred scroll-edge mask stacked under a blurred toolbar.
- Glass on rows, cells, list items, or scrolling containers.
- Animating blur, background, or shadow on glass.
- Light-only tokens, or muted text below AA contrast on translucent surfaces.
- Sub-44px hit targets, missing focus rings, missing safe-area insets.
- Claiming native refraction fidelity from CSS filters.

## 10. References

- Apple Human Interface Guidelines — Liquid Glass and Materials
- Apple Technology Overviews — Liquid Glass; Adopting Liquid Glass
- WWDC25 sessions 219, 284, 310, 323, 356
