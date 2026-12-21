#!/usr/bin/env node
/* Good Soul design lock check — see DESIGN.md.
   Fails (exit 1) if the frozen prototype appearance has drifted:
   DARK must stay the opening default, light only via the footer toggle
   with the frozen light tokens, and no device-theme switching.
   Run before every push:  node check-design.js */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const dir = __dirname;
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
const css = read("styles.css");
const html = read("index.html");
const js = read("app.js");

let failures = 0;
function check(label, ok) {
  console.log((ok ? "  ok  " : "FAIL  ") + label);
  if (!ok) failures++;
}
const has = (text, s) => text.includes(s);

/* 1. Frozen DARK tokens — the opening default, always (owner screenshot,
      21 Dec 2026). These are the prototype dark-mode values as :root. */
const tokens = {
  "--bg": "#1d1216", "--surface": "#2a1a20", "--surface-warm": "#33202a",
  "--text": "#f7e9ec", "--dim": "#c2a3ad", "--border": "#45303a",
  "--accent": "#e56b8c", "--accent-soft": "#42222e", "--on-accent": "#2e1a22",
  "--marigold": "#f0b45c", "--marigold-soft": "#3d2f1a",
  "--leaf": "#7cc491", "--leaf-soft": "#22382a", "--radius": "18px",
};
for (const [name, value] of Object.entries(tokens)) {
  check(`token ${name}: ${value}`,
    new RegExp(name.replace(/-/g, "\\-") + "\\s*:\\s*" + value.replace("#", "\\#"), "i").test(css));
}

/* 1b. Frozen LIGHT tokens — prototype light set, toggle only */
const lightTokens = {
  "--bg": "#fff6f2", "--surface": "#ffffff", "--surface-warm": "#fdf0e7",
  "--text": "#2e1a22", "--dim": "#8a6b74", "--border": "#f0ddd3",
  "--accent": "#9d2c4a", "--accent-soft": "#fbe9ee", "--on-accent": "#fff",
  "--marigold": "#e9a13b", "--marigold-soft": "#fdf3e0",
  "--leaf": "#3e7c4f", "--leaf-soft": "#e7f2e9", "--on-leaf": "#fff",
};
const lightBlock = (css.match(/:root\[data-theme="light"\]\{[^}]*\}/) || [""])[0];
check('light theme block :root[data-theme="light"] present', lightBlock.length > 0);
for (const [name, value] of Object.entries(lightTokens)) {
  check(`light token ${name}: ${value}`,
    new RegExp(name.replace(/-/g, "\\-") + "\\s*:\\s*" + value.replace("#", "\\#") + "(?![0-9a-fA-F])", "i").test(lightBlock));
}
check("light block sets color-scheme: light",
  /color-scheme\s*:\s*light\s*;/.test(lightBlock));

/* 1c. Dark is the opening default; light only via the footer toggle.
      No device-theme switching, ever. */
const rootBlock = (css.match(/:root\{[^}]*\}/) || [""])[0];
check(":root (default) is dark: color-scheme dark + dark --bg",
  /color-scheme\s*:\s*dark\s*;/.test(rootBlock) &&
  /--bg\s*:\s*#1d1216/i.test(rootBlock));
check("no prefers-color-scheme switching in CSS/HTML/JS",
  !/prefers-color-scheme/.test(css + html + js));
check("HTML defaults to dark (data-theme + meta)",
  has(html, '<html lang="en" data-theme="dark">') &&
  has(html, '<meta name="color-scheme" content="dark">') &&
  has(html, '<meta name="theme-color" content="#1d1216">'));
check("pre-paint script: saved gs_theme only, dark otherwise",
  has(html, 'localStorage.getItem("gs_theme")==="light"?"light":"dark"') &&
  html.indexOf("gs_theme") < html.indexOf('rel="stylesheet"'));
check("theme toggle below footer tagline",
  html.indexOf("free for everyone, always") > -1 &&
  html.indexOf('id="themeToggle"') > html.indexOf("free for everyone, always") &&
  has(html, 'id="themeToggleLabel"') && has(html, 'role="switch"'));
check("toggle persists choice + updates meta in app.js",
  has(js, 'localStorage.setItem("gs_theme"') &&
  has(js, '"#fff6f2"') && has(js, '"#1d1216"') &&
  has(js, '$("themeToggle").addEventListener("click"'));

/* 2. Frozen fonts */
check("DM Serif Display in CSS", has(css, '"DM Serif Display"'));
check("DM Sans in CSS", has(css, '"DM Sans"'));
check("Google Fonts DM Serif + DM Sans in HTML",
  has(html, "family=DM+Sans") && has(html, "family=DM+Serif+Display"));
check("no extra font families in CSS",
  (css.match(/font-family:[^;}]+/g) || []).every((d) =>
    /var\(--font-(sans|serif)\)/.test(d)));

/* 3. No non-token colours in CSS (allowlist: frozen dark + light tokens,
      #14241a dark --on-leaf, #fff monograms/photo overlay/light on-*, shadow rgba) */
const allowed = new Set([
  "#1d1216", "#2a1a20", "#33202a", "#f7e9ec", "#c2a3ad", "#45303a", "#e56b8c",
  "#42222e", "#2e1a22", "#f0b45c", "#3d2f1a", "#7cc491", "#22382a",
  "#14241a", "#fff",
  "#fff6f2", "#ffffff", "#fdf0e7", "#8a6b74", "#f0ddd3", "#9d2c4a",
  "#fbe9ee", "#e9a13b", "#fdf3e0", "#3e7c4f", "#e7f2e9",
]);
const cssColours = [...new Set((css.match(/#[0-9a-fA-F]{3,6}\b/g) || [])
  .map((c) => c.toLowerCase()))];
const stray = cssColours.filter((c) => !allowed.has(c));
check("no stray colours in styles.css" + (stray.length ? " (found " + stray.join(", ") + ")" : ""),
  stray.length === 0);
check("old pre-prototype red #e5484d absent everywhere",
  !/#e5484d/i.test(css + html + js));

/* 4. Frozen header / hero / nav markup */
check("brand heart mark", has(html, 'class="brand-mark"'));
check("serif Good Soul wordmark", has(html, 'class="brand-name">Good Soul<'));
check("tagline 'only love lives here'", has(html, "only love lives here"));
check("hero image hero.webp", has(html, 'src="hero.webp"'));
check("kindness prompt eyebrow", has(html, "Today's kindness prompt"));
check("Events & giving strip", has(html, 'id="eventsStrip"'));
check("composer 'Share something kind'", has(html, "Share something kind"));
for (const tab of ["feed", "events", "ngos", "help", "profile"]) {
  check(`bottom nav tab: ${tab}`, has(html, `data-tab="${tab}"`));
}
check("floating pill bottom nav CSS",
  /\.bottom-nav\{[^}]*border-radius:999px/.test(css) &&
  /\.bottom-nav\{[^}]*position:fixed/.test(css));
check("shell max-width 42rem", has(css, "max-width:42rem"));
check("heart-pop animation + reduced motion",
  has(css, "@keyframes heart-pop") && has(css, "prefers-reduced-motion"));

/* 5. Hero file is the exact prototype image */
const heroMd5 = crypto.createHash("md5")
  .update(fs.readFileSync(path.join(dir, "hero.webp"))).digest("hex");
check("hero.webp unchanged (prototype file)",
  heroMd5 === "054f2030059a303ac87becc27009e5a2");

/* 6. Functionality that must survive restyle attempts */
check("NGO location filter present", has(html, 'id="ngoLocation"') && has(js, "ngoLocation"));
check("NGO state filter present (above city, same pill pattern)",
  has(html, 'id="ngoState"') && html.indexOf('id="ngoState"') < html.indexOf('id="ngoLocation"') &&
  has(js, "ngoState") && has(js, "state, description"));
check("NGOs load from Supabase", has(js, 'from("ngos")'));

console.log(failures === 0
  ? "\nDesign lock OK — dark prototype default, light only via footer toggle."
  : `\nDesign lock FAILED — ${failures} check(s). Appearance has drifted; see DESIGN.md.`);
process.exit(failures === 0 ? 0 : 1);
