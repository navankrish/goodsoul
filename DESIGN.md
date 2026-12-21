# Good Soul — Design Lock 🔒

**The appearance of Good Soul is FROZEN to the prototype — DARK by default,
always.** The owner (Navan) confirmed on 21 Dec 2026, with a screenshot of
the dark prototype, that this dark appearance must be on the live site
(https://goodsoul.vercel.app) through every future push, regardless of the
visitor's device light/dark setting. Later the same day the owner asked for
one addition: a **dark/light theme toggle directly below the footer tagline**
("Good Soul — free for everyone, always. Made to spread love."). The site
**opens in dark**; light is reachable **only** through that toggle, uses the
prototype light tokens below, and the visitor's choice persists in
`localStorage` (`gs_theme`). Do not change how it looks beyond this. New
features are welcome — restyling is not.

Before every push, run:

```bash
node check-design.js
```

If it fails, appearance has drifted: revert the visual change, do not edit the
check to make it pass. Only the owner can approve a design change, explicitly.

## Frozen design tokens (styles.css — dark `:root` default, light via toggle)

These are the prototype's values
(`ts-spaces/good-soul/client/src/theme.css`). The **dark** set is the
`:root` default with `color-scheme: dark`; the **light** set lives under
`:root[data-theme="light"]` with `color-scheme: light` and applies only
when the footer toggle is switched on. No `prefers-color-scheme` switching
anywhere — the device setting is always ignored. `index.html` defaults to
`<html data-theme="dark">` with `<meta name="color-scheme" content="dark">`
and `<meta name="theme-color" content="#1d1216">`; a small inline script in
the head applies a saved `gs_theme` choice before paint (no flash), and
`app.js` updates the meta tags when the toggle is used (light:
`theme-color #fff6f2`).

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

Text on mint leaf fills is `--on-leaf` (`#14241a` dark green-black in dark
theme, `#fff` in light) — e.g. selected "All" cause pill and the Follow
pill. In the default dark theme there are no white cards and no light
backgrounds; white (`#fff`) is only for monogram letters on coloured tiles,
the photo-remove button on its dark overlay, and `--on-accent`/`--on-leaf`
in light theme. Card/nav/dialog shadows are `--shadow-card`/`--shadow-nav`/
`--shadow-dialog` tokens (softer in light).

### Light tokens (`:root[data-theme="light"]` — toggle only)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#fff6f2` | blush page background |
| `--surface` | `#ffffff` | white cards, search/select pills |
| `--surface-warm` | `#fdf0e7` | warm card tint |
| `--text` | `#2e1a22` | dark plum primary text/headings |
| `--dim` | `#8a6b74` | muted secondary text |
| `--border` | `#f0ddd3` | thin warm borders/dividers |
| `--accent` | `#9d2c4a` | burgundy — logo circle, primary buttons, active nav |
| `--accent-soft` | `#fbe9ee` | soft pink tint — sign-in pill, pills, reactions |
| `--on-accent` | `#fff` | white text/heart on burgundy |
| `--marigold` | `#e9a13b` | prompt eyebrow, highlights |
| `--marigold-soft` | `#fdf3e0` | soft marigold tint |
| `--leaf` | `#3e7c4f` | leaf green — selected cause pill, Follow, events/giving |
| `--leaf-soft` | `#e7f2e9` | soft green tint — Events & giving card, cause chips |
| `--on-leaf` | `#fff` | white text on leaf fills |
| `--radius` | `18px` | card corner radius (same both themes) |

## Frozen typography

- Headings/display: **DM Serif Display** (`--font-serif`, `.font-display`)
- Body/UI: **DM Sans** (`--font-sans`)
- Loaded from Google Fonts in `index.html`. No other fonts, ever.

## Frozen layout & components (prototype; dark default, light via toggle)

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
- **NGOs:** large white serif heading, dark search pill, state + city filters
  as dark surface pill selects with mint pin + dark "Clear filters" pill
  (state first, city options narrow to the chosen state), cause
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
- **Theme toggle:** pill button (`#themeToggle`, `role="switch"`) directly
  below the footer tagline "Good Soul — free for everyone, always. Made to
  spread love." Sun icon + "Light mode" + switch track (off) in dark;
  moon icon + "Dark mode" + switch on (leaf) in light. This is the **only**
  way to reach light theme; dark is always the opening default.
- **Shell:** max-width 42rem centred; bottom nav max-width 32rem.
- NGO monogram tile colours are the prototype's set; verified badge is mint
  leaf.

## Rules for future changes

1. **No visual changes.** Colours, fonts, spacing, radii, header, hero, nav
   and component styles stay as they are. Dark stays the opening default:
   never make light the default, never add `prefers-color-scheme` switching,
   and never move/remove the footer theme toggle — light exists only through
   it, with the frozen light tokens above.
2. **New features reuse existing tokens/components only** (`.card`, `.pill`,
   `.btn`, `.badge`, `.chip`, token variables). Example: the NGO state/city
   filters are dark surface pill selects with mint pin and leaf focus — that
   is the pattern.
3. **Never hard-code new colours** in CSS/JS. Use `var(--…)` tokens. The only
   permitted literal colours are the frozen dark + light token definitions,
   `#fff` on monograms/photo overlay, shadow rgba(…), the two `theme-color`
   values (`#1d1216` dark / `#fff6f2` light) in `index.html`/`app.js`, and
   the prototype NGO monogram palette.
4. **Do not touch** `hero.webp`, the Google Fonts link, the `:root` /
   `[data-theme="light"]` token blocks, the inline pre-paint theme script, or
   the dark-default `color-scheme`/`theme-color` meta tags.
5. Run `node check-design.js` and `node --check app.js` before every push;
   both must pass.
6. If a feature genuinely cannot be built without a visual change, stop and
   ask the owner first. Silence is not approval.

Locked: 21 Dec 2026, at the owner's request. Updated the same day when the
owner clarified with a screenshot that the frozen appearance is the **dark**
prototype, always — the live site was switched from device-dependent
light/dark to forced dark, with all functionality (101 Tamil Nadu NGOs,
location filter, auth, posts, events) unchanged. Updated again the same day
at the owner's request: dark remains the opening default, with a dark/light
toggle below the footer tagline switching to the prototype light theme;
choice persists per visitor. NGO directory later grew to all-India
(361 verified NGOs, every state/UT) with a state filter above the city
filter — same pill-select pattern, appearance unchanged.
