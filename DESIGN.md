# Good Soul — Design Lock 🔒

**The appearance of Good Soul is FROZEN to the DARK prototype — always.**
The owner (Navan) confirmed on 21 Dec 2026, with a screenshot of the dark
prototype, that this dark appearance must be on the live site
(https://goodsoul.vercel.app) at all times, through every future push,
regardless of the visitor's device light/dark setting. There is **no light
mode**. Do not change how it looks. New features are welcome — restyling
is not.

Before every push, run:

```bash
node check-design.js
```

If it fails, appearance has drifted: revert the visual change, do not edit the
check to make it pass. Only the owner can approve a design change, explicitly.

## Frozen design tokens (styles.css `:root` — dark, the only theme)

These are the prototype's dark-mode values
(`ts-spaces/good-soul/client/src/theme.css`, dark block), now forced as the
single `:root` theme with `color-scheme: dark`. No
`prefers-color-scheme` switching anywhere; `index.html` also carries
`<meta name="color-scheme" content="dark">` and
`<meta name="theme-color" content="#1d1216">`.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#1d1216` | dark burgundy/plum page background |
| `--surface` | `#2a1a20` | dark plum cards, search/select pills |
| `--surface-warm` | `#33202a` | warm dark card tint |
| `--text` | `#f7e9ec` | near-white pink primary text/headings |
| `--dim` | `#c2a3ad` | muted pink-grey secondary text |
| `--border` | `#45303a` | thin dark borders/dividers |
| `--accent` | `#e56b8c` | pink — logo circle, primary buttons, active nav, sign-in text |
| `--accent-soft` | `#42222e` | dark pink tint — sign-in pill, pills, reactions |
| `--on-accent` | `#2e1a22` | dark text/heart on pink |
| `--marigold` | `#f0b45c` | prompt eyebrow, highlights |
| `--marigold-soft` | `#3d2f1a` | dark marigold tint |
| `--leaf` | `#7cc491` | mint green — selected cause pill, Follow, events/giving |
| `--leaf-soft` | `#22382a` | dark green tint — Events & giving card, cause chips |
| `--radius` | `18px` | card corner radius |

Text on mint leaf fills is `#14241a` (dark green-black), unconditionally —
e.g. selected "All" cause pill and the Follow pill. No white cards, no light
backgrounds anywhere; white (`#fff`) is only for monogram letters on coloured
tiles and the photo-remove button on its dark overlay.

## Frozen typography

- Headings/display: **DM Serif Display** (`--font-serif`, `.font-display`)
- Body/UI: **DM Sans** (`--font-sans`)
- Loaded from Google Fonts in `index.html`. No other fonts, ever.

## Frozen layout & components (dark prototype)

- **Header:** dark heart inside a pink circle + white serif "Good Soul" +
  italic tagline "only love lives here" (hidden on small screens, as in the
  prototype) + dark-pink sign-in pill with pink text.
- **Hero card:** `hero.webp` (two hands holding a glowing heart at sunrise —
  this exact file, do not replace/recompress) on top of a dark plum card,
  marigold eyebrow "Today's kindness prompt · <date>", large white serif
  prompt, muted supporting line.
- **Events & giving card:** dark green (`--leaf-soft`) with category chips
  (Food, Medical camps, Medical supplies, Free tuition, Old items); inner
  rows/chips are dark plum (`--surface`), never white.
- **Composer:** dark card, "Share something kind", post-type pills
  (Kindness story / Gratitude / Inspiration / Help needed), photo button,
  pink Share pill with dark text.
- **Feed:** dark post cards, filter pills, warm empty state
  "Your feed is waiting for its first heartbeat" on dark surface.
- **NGOs:** large white serif heading, dark search pill, location filter as a
  dark surface pill select with mint pin + dark "Clear filters" pill, cause
  pills dark with mint-green selected pill (dark text), dark plum NGO cards
  with thin `--border` outline, coloured monogram tile (e.g. orange "AP"),
  mint verified badge, dark-green cause chips, mint Follow pill (dark text),
  dark "Visit official site" pill.
- **Cards:** dark plum surface, `--border` outline, 18px radius, soft dark
  shadow.
- **Reactions:** Love / Inspired / Grateful / Support pills on dark pink
  tint, heart-pop animation, `prefers-reduced-motion` respected.
- **Bottom navigation:** floating dark pill, 5 icon tabs in this order —
  Feed, Events, NGOs, Help, Profile. Active tab pink, inactive muted.
- **Shell:** max-width 42rem centred; bottom nav max-width 32rem.
- NGO monogram tile colours are the prototype's set; verified badge is mint
  leaf.

## Rules for future changes

1. **No visual changes.** Colours, fonts, spacing, radii, header, hero, nav
   and component styles stay as they are. The theme stays dark-only: never
   re-add light tokens, a light `:root`, or `prefers-color-scheme` switching.
2. **New features reuse existing tokens/components only** (`.card`, `.pill`,
   `.btn`, `.badge`, `.chip`, token variables). Example: the NGO location
   filter is a dark surface pill select with mint pin and leaf focus — that
   is the pattern.
3. **Never hard-code new colours** in CSS/JS. Use `var(--…)` tokens. The only
   permitted literal colours are the frozen dark token definitions,
   `#14241a` (text on mint leaf), `#fff` on monograms/photo overlay, shadow
   rgba(0,0,0,…), and the prototype NGO monogram palette.
4. **Do not touch** `hero.webp`, the Google Fonts link, the `:root` block, or
   the dark `color-scheme`/`theme-color` meta tags.
5. Run `node check-design.js` and `node --check app.js` before every push;
   both must pass.
6. If a feature genuinely cannot be built without a visual change, stop and
   ask the owner first. Silence is not approval.

Locked: 21 Dec 2026, at the owner's request. Updated the same day when the
owner clarified with a screenshot that the frozen appearance is the **dark**
prototype, always — the live site was switched from device-dependent
light/dark to forced dark, with all functionality (101 Tamil Nadu NGOs,
location filter, auth, posts, events) unchanged.
