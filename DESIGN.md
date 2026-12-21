# Good Soul — Design Lock 🔒

**The appearance of Good Soul is FROZEN.** The owner (Navan) has confirmed the
prototype design must stay exactly the same on the live site
(https://goodsoul.vercel.app) through every future push. Do not change how it
looks. New features are welcome — restyling is not.

Before every push, run:

```bash
node check-design.js
```

If it fails, appearance has drifted: revert the visual change, do not edit the
check to make it pass. Only the owner can approve a design change, explicitly.

## Frozen design tokens (styles.css `:root`, light mode)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#fff6f2` | blush page background |
| `--surface` | `#ffffff` | cards |
| `--surface-warm` | `#fdf0e7` | warm card tint |
| `--text` | `#2e1a22` | primary text |
| `--dim` | `#8a6b74` | secondary text |
| `--border` | `#f0ddd3` | borders/dividers |
| `--accent` | `#9d2c4a` | burgundy — logo, primary buttons, active nav |
| `--accent-soft` | `#fbe9ee` | burgundy tint — pills, reactions |
| `--on-accent` | `#ffffff` | text on burgundy |
| `--marigold` | `#e9a13b` | prompt eyebrow, highlights |
| `--marigold-soft` | `#fdf3e0` | marigold tint |
| `--leaf` | `#3e7c4f` | green — events, giving, follow |
| `--leaf-soft` | `#e7f2e9` | leaf tint — Events & giving card |
| `--radius` | `18px` | card corner radius |

Dark-mode values in the `prefers-color-scheme: dark` block are equally frozen.

## Frozen typography

- Headings/display: **DM Serif Display** (`--font-serif`, `.font-display`)
- Body/UI: **DM Sans** (`--font-sans`)
- Loaded from Google Fonts in `index.html`. No other fonts, ever.

## Frozen layout & components

- **Header:** white heart inside a burgundy circle + serif "Good Soul" +
  italic tagline "only love lives here" (hidden on small screens, as in the
  prototype) + soft burgundy sign-in pill.
- **Hero card:** `hero.webp` (two hands holding a glowing heart at sunrise —
  this exact file, do not replace/recompress) on top, marigold eyebrow
  "Today's kindness prompt · <date>", large serif prompt, supporting line.
- **Events & giving card:** pale-green (`--leaf-soft`) with category chips
  (Food, Medical camps, Medical supplies, Free tuition, Old items).
- **Composer:** "Share something kind", post-type pills (Kindness story /
  Gratitude / Inspiration / Help needed), photo button, burgundy Share pill.
- **Feed:** filter pills, warm empty state
  "Your feed is waiting for its first heartbeat".
- **Cards:** white surface, `--border` outline, 18px radius, soft shadow.
- **Reactions:** Love / Inspired / Grateful / Support pills, heart-pop
  animation, `prefers-reduced-motion` respected.
- **Bottom navigation:** floating white pill, 5 icon tabs in this order —
  Feed, Events, NGOs, Help, Profile. Active tab burgundy.
- **Shell:** max-width 42rem centred; bottom nav max-width 32rem.
- NGO monogram tile colours are the prototype's set; verified badge is leaf.

## Rules for future changes

1. **No visual changes.** Colours, fonts, spacing, radii, header, hero, nav
   and component styles stay as they are.
2. **New features reuse existing tokens/components only** (`.card`, `.pill`,
   `.btn`, `.badge`, `.chip`, token variables). Example: the NGO location
   filter uses a surface pill select with leaf focus — that is the pattern.
3. **Never hard-code new colours** in CSS/JS. Use `var(--…)` tokens. The only
   permitted literal colours are the frozen token definitions, the dark-mode
   block, `#14241a` (text on leaf in dark mode), white on leaf/monograms,
   shadow rgba(46,26,34,…), and the prototype NGO monogram palette.
4. **Do not touch** `hero.webp`, the Google Fonts link, or the `:root` blocks.
5. Run `node check-design.js` and `node --check app.js` before every push;
   both must pass.
6. If a feature genuinely cannot be built without a visual change, stop and
   ask the owner first. Silence is not approval.

Locked: 21 Dec 2026, at the owner's request, after the live site was matched
to the prototype and 101 Tamil Nadu NGOs + location filter were added without
changing the appearance.
