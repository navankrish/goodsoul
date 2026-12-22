/* Good Soul — Supabase + static frontend.
   Presentation matched to the Good Soul prototype; data logic unchanged.
   If config.js still has placeholders, the app runs in local demo mode
   (localStorage) so you can test everything before going live. */
(function () {
  "use strict";
  const cfg = window.GOODSOUL_CONFIG || {};
  const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes("YOUR_") &&
                     cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes("YOUR_");
  const sb = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  if (!sb) document.getElementById("setupBanner").classList.remove("hidden");

  const $ = (id) => document.getElementById(id);

  /* Theme toggle (below the footer tagline): DARK is the default on
     opening, always — device setting is ignored. Light only when the
     user switches it on; the choice persists in localStorage. The
     inline script in index.html applies a saved choice before paint. */
  function applyTheme(theme, persist) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    const scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.content = t;
    const colour = document.querySelector('meta[name="theme-color"]');
    if (colour) colour.content = t === "light" ? "#fff6f2" : "#1d1216";
    const btn = $("themeToggle");
    if (btn) {
      btn.setAttribute("aria-checked", String(t === "light"));
      $("themeToggleLabel").textContent = t === "light" ? "Dark mode" : "Light mode";
    }
    if (persist) { try { localStorage.setItem("gs_theme", t); } catch {} }
    return t;
  }
  applyTheme(document.documentElement.dataset.theme, false);
  $("themeToggle").addEventListener("click", () =>
    applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light", true));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* Safe rich text: escape HTML first, then linkify full URLs, www. links,
     bare domains with a path (e.g. example.org/events) and emails.
     Links open in a new tab; line breaks are preserved by CSS pre-wrap. */
  function richText(s) {
    return esc(s).replace(
      /(https?:\/\/[^\s<]+|www\.[^\s<]+|[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+\/(?:[^\s<]*[A-Za-z0-9_~%+#/-])|[A-Za-z0-9-]+\.(?:org|com|in|net|co|io|gov|edu)(?:\.[a-z]{2})?|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
      (m) => {
        let trail = "";
        while (/[.,;:!?)]$/.test(m) && !m.endsWith(")")) { trail = m.slice(-1) + trail; m = m.slice(0, -1); }
        if (m.endsWith(")") && !m.includes("(")) { trail = ")" + trail; m = m.slice(0, -1); }
        const href = m.includes("@") && !m.includes("/") ? "mailto:" + m
          : /^https?:\/\//.test(m) ? m : "https://" + m;
        return `<a class="rich-link" href="${href}" target="_blank" rel="noopener noreferrer">${m}</a>` + trail;
      });
  }
  /* Full source URLs for the 12 events shared 22 Dec 2026, whose stored
     descriptions named the source without a clickable link. Keyed by title;
     new events should carry the full URL in their description/contact. */
  const EVENT_SOURCE_URLS = {
    "Care Promise Winter Care Blanket Distribution": "https://www.carepromisefoundation.org/news-and-updates",
    "Mega Tree Plantation Drive Chennai": "https://www.facebook.com/permalink.php?story_fbid=pfbid0hD1K1r2h81HERmmanFc575WcoseJYhGLFsFyYyZpzXcutp3RSk5PWMHDZbCsjkcl&id=100004635125943",
    "Chennai Mega Blood Donation Camp 2.0": "https://www.instagram.com/p/DhOl8e4ynwR/",
    "Mega Blood Donation Camp West Punjabi Bagh": "https://www.facebook.com/vipin.garg.374/posts/pfbid02CGkL8g8RKZwWkN78ziHX2kMd8fuvVAQCY5SGdrR5fVGSLjz9dkZeCXHdFxEofCwkl",
    "Free Medical Check-up Camp Shaheen Bagh": "https://www.instagram.com/p/Dg-N5DeSqPW/",
    "Blood Donation Camp Devaliya Jaipur": "https://www.instagram.com/p/DhPVz0hGCWZ/",
    "Girls Hostel and Free Computer AI Training Opening": "https://www.divyangjan.org/",
    "Mega Blood Donation and Free Health Check-up Ranchi": "https://shreehanumansevasansthan.com/events",
    "India Health Initiative Medical Camps Hyderabad": "https://www.imrcusa.org/india-health-initiative/",
    "Care Promise Ann Seva Khichdi Distribution": "https://www.carepromisefoundation.org/news-and-updates",
    "Voluntary Blood Donation Camp Kolkata": "https://www.facebook.com/madhav.das.204893/posts/pfbid02XfigfR6T6fhWQrmEsXCtxJQ2ysYpCZvZ766kagcxouBQHMpwDrorVsnpQctSbg2fl",
    "Jindadil Annual Blood Donation Drive Gandhinagar": "https://www.instagram.com/reel/DhIfksWnP2i/"
  };
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("gs_" + k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem("gs_" + k, JSON.stringify(v)); }
  };

  /* Inline SVG icons (Lucide-style paths, as in the prototype). */
  const PATHS = {
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    flower: '<path d="M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v4m0 0a3 3 0 1 0 3 3m-3-3a3 3 0 1 1-3 3m3-3v4"/><path d="M12 13v8"/><path d="M12 17c-2 0-4-1.5-4-4 2.5 0 4 1.5 4 4Zm0 0c2 0 4-1.5 4-4-2.5 0-4 1.5-4 4Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    handshake: '<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 15 6 6"/><path d="M19.5 12.5 16 9l-3.5 3.5"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    soup: '<path d="M12 21a9 9 0 0 0 9-9H3a9 9 0 0 0 9 9Z"/><path d="M7 12V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v5"/><path d="M9.5 2.5c0 1-1 1.5-1 2.5m4-2.5c0 1-1 1.5-1 2.5m4-2.5c0 1-1 1.5-1 2.5"/>',
    stethoscope: '<path d="M11 2v2"/><path d="M5 2v2"/><path d="M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
    pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/>',
    grad: '<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.5"/><path d="M22 10v6"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/>',
    mapPin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    badge: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>'
  };
  const icon = (name, filled) =>
    `<svg viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.heart}</svg>`;

  const FALLBACK_NGOS = [
    { name: "Akshaya Patra Foundation", monogram: "AP", color: "#b45309", causes: ["Food", "Children"], cause: "Food / Children", city: "Bengaluru · across India",
      desc: "Serves hot, nutritious mid-day meals to children in government schools so no child is deprived of education because of hunger.",
      fact: "Implements the PM POSHAN school meal programme across 16 states and 3 union territories.",
      url: "https://www.akshayapatra.org/", linkLabel: "Visit official site" },
    { name: "Robin Hood Army", monogram: "RH", color: "#3e7c4f", causes: ["Food", "Children"], cause: "Food", city: "Cities across India",
      desc: "A volunteer-run, zero-funds movement that takes surplus food from restaurants, weddings and events to people who need it most — and teaches underprivileged kids on weekends.",
      fact: "No money involved. Just people helping people, a few hours a week.",
      url: "https://robinhoodarmy.com/sites/main/join-us", linkLabel: "Join as a volunteer" },
    { name: "CRY — Child Rights and You", monogram: "CR", color: "#9d2c4a", causes: ["Children", "Education"], cause: "Children / Education", city: "Mumbai · across India",
      desc: "Works since 1979 to ensure happier childhoods for India's children — education, health and nutrition, and protection from child labour and child marriage.",
      fact: "Runs 165 projects across 23 states, reaching children in 125 districts.",
      url: "https://www.cry.org/", linkLabel: "Visit official site" },
    { name: "HelpAge India", monogram: "HA", color: "#7c4a9d", causes: ["Elders", "Health"], cause: "Elderly", city: "New Delhi · across India",
      desc: "Stands with disadvantaged elders since 1978 — healthcare at their doorstep, senior care homes, livelihoods, and a national elder helpline — so every grandparent has dignity and belonging.",
      fact: "Programmes span agecare, healthcare, disaster management, livelihoods and advocacy.",
      url: "https://helpageindia.org/documents/", linkLabel: "Official documents" },
    { name: "Goonj", monogram: "GJ", color: "#0f766e", causes: ["Clothing & dignity"], cause: "Clothing / Relief", city: "New Delhi · across India",
      desc: "Channels unused material from urban homes — especially cloth — to far-flung villages as a development resource, with dignity at the centre.",
      fact: "Through Cloth for Work, communities build wells, schools and bridges and receive material in return.",
      url: "https://goonj.org/faq/", linkLabel: "Visit official site" },
    { name: "SayTrees", monogram: "ST", color: "#2f7d32", causes: ["Environment"], cause: "Environment", city: "Bengaluru · across India",
      desc: "Restores India's land and water since 2007 — planting trees, creating dense Miyawaki urban forests, and reviving lakes with farmers and volunteers.",
      fact: "Works across 19 states and 2 union territories, and stays to witness the impact.",
      url: "https://www.saytrees.org/", linkLabel: "Visit official site" },
    { name: "Blue Cross of India", monogram: "BC", color: "#2563eb", causes: ["Animals"], cause: "Animals", city: "Chennai, Tamil Nadu",
      desc: "Cares for street and community animals since 1959 — rescue, a hospital and shelter in Guindy, adoptions, fostering and volunteering.",
      fact: "Home to around 2,000 animal residents at any given time: dogs, cats, cattle, birds and more.",
      url: "https://bluecrossofindia.org/Ways-To-Help.html", linkLabel: "Ways to help" }
  ];
  const PROMPTS = [
    "Share one kind thing someone did for you that you never forgot.",
    "Thank a person who made your ordinary day lighter.",
    "Who taught you what love looks like? Tell their story.",
    "Share a small good deed you did today — no deed is too small.",
    "Write a note of encouragement to a stranger who needs it.",
    "What is the kindest thing you have seen a stranger do?",
    "Share a photo of a place that makes your heart feel at peace.",
    "Name one elder whose wisdom stays with you. What did they teach you?",
    "Describe a meal shared with love — who cooked, who gathered?",
    "What would you say to someone who feels invisible today?",
    "Share a moment when nature reminded you to slow down and breathe.",
    "Tell us about a teacher, friend or neighbour who believed in you.",
    "What small thing could we all do this week to help our street?",
    "Share a line of poetry, a song, or a prayer that carries you."
  ];
  (function setPrompt() {
    const now = new Date();
    const day = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 86400000);
    $("dailyPrompt").textContent = PROMPTS[day % PROMPTS.length];
    $("promptEyebrow").textContent = "Today's kindness prompt · " +
      now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  })();

  const POST_TYPES = [
    { value: "Kindness story", icon: "heart", placeholder: "Share a kind moment — yours, or one you witnessed…" },
    { value: "Gratitude", icon: "flower", placeholder: "Who or what are you grateful for today?" },
    { value: "Inspiration", icon: "sun", placeholder: "Share a thought that lifted you, to lift someone else…" },
    { value: "Help needed", icon: "handshake", placeholder: "What help is needed, and who is it for?" }
  ];
  const postTypeMeta = (t) => POST_TYPES.find((x) => x.value === t) ||
    { value: t, icon: "heart", placeholder: "Share something kind…" };

  const KINDS = [
    { value: "Food supplies", label: "Food drive & supplies", short: "Food", icon: "soup", badge: "marigold",
      titleLabel: "What food are you sharing?", titlePlaceholder: "e.g. Free hot lunch for 100 people",
      descPlaceholder: "What will be served or given, who is organising it, and anything people should know…",
      placeLabel: "Place / venue", placePlaceholder: "e.g. Community hall, near the bus stand",
      contactLabel: "How to join / contact", contactPlaceholder: "e.g. Just walk in, or call/WhatsApp … to volunteer",
      cta: "I'm interested", ctaDone: "You're on the list — see you there" },
    { value: "Medical camp", label: "Medical camp", short: "Medical camps", icon: "stethoscope", badge: "",
      titleLabel: "What kind of medical camp?", titlePlaceholder: "e.g. Free eye check-up & cataract screening camp",
      descPlaceholder: "Which doctors/services will be there, what is free, and what should people bring (reports, ID)?",
      placeLabel: "Place / venue", placePlaceholder: "e.g. Govt school ground, Hosur",
      contactLabel: "How to register / contact", contactPlaceholder: "e.g. Walk in with Aadhaar, or call … to book a token",
      cta: "I want to attend", ctaDone: "You're on the list — take care" },
    { value: "Medical supplies", label: "Medical supplies", short: "Medical supplies", icon: "pill", badge: "",
      titleLabel: "What supplies are you giving?", titlePlaceholder: "e.g. Unopened adult diapers & wound-care kits to give",
      descPlaceholder: "What exactly is available, its condition and expiry date, and who it can help…",
      placeLabel: "Pickup place / area", placePlaceholder: "e.g. Near Hosur railway station",
      contactLabel: "How to reach you", contactPlaceholder: "e.g. Message me here / WhatsApp … — pickup only",
      cta: "I need these", ctaDone: "You've asked for these — fingers crossed",
      note: "For safety, share only unopened, unexpired supplies — and never prescription medicines. When in doubt, give through a doctor, pharmacy or NGO." },
    { value: "Free online tuition", label: "Free online tuition", short: "Free tuition", icon: "grad", badge: "leaf",
      titleLabel: "What will you teach, from your heart?", titlePlaceholder: "e.g. Free online Maths tuition for Class 10",
      descPlaceholder: "Your passion or skill, what students will learn, language of teaching, and anything they need (phone, notebook)…",
      placeLabel: "Online platform", placePlaceholder: "Online — link shared with students who join",
      contactLabel: "How students can join", contactPlaceholder: "e.g. WhatsApp … with your name and class",
      cta: "I want to learn", ctaDone: "You're on the list — happy learning",
      note: "Teach from passion, completely free — a subject, a language, music, coding, exam guidance, anything you love." },
    { value: "Old-item giveaway", label: "Give away old items", short: "Old items", icon: "gift", badge: "marigold",
      titleLabel: "What item are you giving away?", titlePlaceholder: "e.g. My old bicycle, free to a student who needs it",
      descPlaceholder: "Size, age, why you're giving it, and anything the receiver should know. A photo helps it find the right home…",
      placeLabel: "Pickup place / area", placePlaceholder: "e.g. Muniswar Nagar, Hosur — pickup only",
      contactLabel: "How to reach you", contactPlaceholder: "e.g. Message me here / WhatsApp …",
      cta: "I need this", ctaDone: "You've asked for this — fingers crossed",
      note: "Everything here is genuinely free — no selling, no exchange. Give it to someone who truly needs it." },
    { value: "Other kindness", label: "Other kindness event", short: "Other events", icon: "calendar", badge: "warm",
      titleLabel: "What is the event?", titlePlaceholder: "e.g. Tree planting & lake clean-up drive",
      descPlaceholder: "What is happening, who is organising it, and how people can take part…",
      placeLabel: "Place / venue", placePlaceholder: "e.g. Lake bund, Hosur",
      contactLabel: "How to join / contact", contactPlaceholder: "e.g. Just show up, or call …",
      cta: "I'm interested", ctaDone: "You're on the list — see you there" }
  ];
  const kindMeta = (c) => KINDS.find((k) => k.value === c) || KINDS[5];

  const GUIDELINES = [
    "Only love here — kindness stories, gratitude, inspiration and help.",
    "No hate, no negativity, no mocking anyone's pain.",
    "Help requests stay honest: say clearly who needs what, and where.",
    "Events and giving are genuinely free — no selling, no hidden charges, ever.",
    "Medical supplies: only unopened, unexpired items, never prescription medicines; give through a doctor or NGO when unsure.",
    "Old items go to whoever genuinely needs them — describe their condition honestly.",
    "Celebrate impact, not popularity — there are no follower races here.",
    "Free for everyone, always. Goodness is never behind a paywall."
  ];
  $("promiseList").innerHTML = GUIDELINES.map((g) => `<li>${icon("heart", true)}<span>${esc(g)}</span></li>`).join("");

  let user = null;              // Supabase auth user
  let profile = store.get("profile", { name: "", city: "", bio: "" });
  let posts = store.get("posts", []);
  let events = store.get("events", []);
  let follows = store.get("follows", []);
  let interests = store.get("interests", []);
  let eventFilter = "All";
  let feedFilter = "All";
  let ngoCause = "All";
  const ALL_NGO_STATES = "All states";
  let ngoState = ALL_NGO_STATES;
  const ALL_NGO_LOCATIONS = "All locations";
  let ngoLocation = ALL_NGO_LOCATIONS;
  /* NGOs come from Supabase public.ngos (all rows, ordered by cause, name);
     the hard-coded list above is only a fallback if that fetch fails/empty. */
  const NGO_CAUSE_ORDER = ["Food", "Children/Education", "Elderly", "Animals", "Environment",
    "Health/Medical", "Women empowerment", "Disability", "Clothing/Relief", "Rural development"];
  const NGO_CAUSE_ALIASES = {
    "food": "Food", "food/children": "Food",
    "children": "Children/Education", "education": "Children/Education",
    "children/education": "Children/Education",
    "elders": "Elderly", "elderly": "Elderly", "senior citizens": "Elderly",
    "animals": "Animals", "animal welfare": "Animals",
    "environment": "Environment",
    "health": "Health/Medical", "medical": "Health/Medical", "health/medical": "Health/Medical",
    "women": "Women empowerment", "women empowerment": "Women empowerment",
    "disability": "Disability",
    "clothing": "Clothing/Relief", "clothing & dignity": "Clothing/Relief",
    "clothing/relief": "Clothing/Relief", "relief": "Clothing/Relief",
    "rural development": "Rural development", "rural": "Rural development"
  };
  /* "Children / Education" and "Children/Education" (and friends) are one cause. */
  const normalizeCause = (c) => {
    const key = String(c || "").trim().toLowerCase().replace(/\s*\/\s*/g, "/").replace(/\s+/g, " ");
    return NGO_CAUSE_ALIASES[key] || String(c || "").trim().replace(/\s*\/\s*/g, "/");
  };
  const NGO_COLORS = ["#b45309", "#3e7c4f", "#9d2c4a", "#7c4a9d", "#0f766e",
                      "#2f7d32", "#2563eb", "#c2410c", "#a21caf", "#0369a1"];
  const ngoMonogram = (name) => String(name || "GS").replace(/^the\s+/i, "")
    .split(/[^A-Za-z0-9]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "GS";
  const ngoColor = (name, cause) => {
    const i = NGO_CAUSE_ORDER.indexOf(cause);
    if (i >= 0) return NGO_COLORS[i % NGO_COLORS.length];
    let h = 0; for (const ch of String(name || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return NGO_COLORS[h % NGO_COLORS.length];
  };
  /* Fallback entries carry no state column: derive it from the city text
     where it is unambiguous, else leave blank (shown under All states only). */
  const NGO_CITY_STATES = { "Bengaluru": "Karnataka", "Mumbai": "Maharashtra",
    "New Delhi": "Delhi", "Delhi": "Delhi", "Chennai": "Tamil Nadu" };
  const deriveNgoState = (r) => {
    if (r.state && String(r.state).trim()) return String(r.state).trim();
    const city = String(r.city || "");
    for (const [place, state] of Object.entries(NGO_CITY_STATES))
      if (city.includes(place)) return state;
    if (city.includes("Tamil Nadu")) return "Tamil Nadu";
    return "";
  };
  /* One shape for DB rows and fallback entries alike. */
  function normalizeNgo(r) {
    const rawCauses = Array.isArray(r.causes) && r.causes.length ? r.causes : [r.cause];
    const causes = [...new Set(rawCauses.map(normalizeCause).filter(Boolean))];
    const cause = causes[0] || "";
    return {
      id: r.id || null, name: r.name || "", causes, cause,
      city: r.city || "", state: deriveNgoState(r),
      /* Filter bucket: "Chennai, Tamil Nadu" / "Bengaluru · across India" -> city;
         DB values like "Hosur/Krishnagiri", "Tamil Nadu", "Many cities" stay whole. */
      location: String(r.city || "").split(/[·,]/)[0].trim(),
      desc: r.description || r.desc || "", fact: r.fact || "",
      url: r.url || "", linkLabel: r.linkLabel || "Visit official site",
      verified: r.verified !== false,
      monogram: r.monogram || ngoMonogram(r.name),
      color: r.color || ngoColor(r.name, cause)
    };
  }
  let ngos = FALLBACK_NGOS.map(normalizeNgo);
  const ngoCauseList = () => [...new Set(ngos.flatMap((n) => n.causes))].sort((a, b) => {
    const ia = NGO_CAUSE_ORDER.indexOf(a), ib = NGO_CAUSE_ORDER.indexOf(b);
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    return a.localeCompare(b);
  });
  /* Every state/UT present in the loaded data, A-Z. */
  const ngoStateList = () => [...new Set(ngos.map((n) => n.state).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  /* Cities present in the loaded data, A-Z — narrowed to the chosen state
     when one is selected (incl. buckets like "Many cities"/"Tamil Nadu"). */
  const ngoLocationList = () => [...new Set(ngos
    .filter((n) => ngoState === ALL_NGO_STATES || n.state === ngoState)
    .map((n) => n.location).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  /* Sorted view: by cause (canonical order), then name A-Z — so a chosen
     location reads neatly grouped by cause. */
  const sortNgos = (list) => [...list].sort((a, b) => {
    const ia = NGO_CAUSE_ORDER.indexOf(a.cause), ib = NGO_CAUSE_ORDER.indexOf(b.cause);
    const byCause = (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    if (byCause) return byCause;
    if (ia === -1 && a.cause !== b.cause) return a.cause.localeCompare(b.cause);
    return a.name.localeCompare(b.name);
  });
  let popped = null;
  let editingPost = -1;
  let editingEvent = -1;            // "postIndex|kind" for heart-pop animation
  const openComments = new Set();
  const CATEGORIES = ["All", ...KINDS.map((k) => k.value)];
  /* Stored reaction kinds keep their original strings for DB compatibility. */
  const REACTIONS = [
    { kind: "♥ Love", label: "Love", icon: "heart" },
    { kind: "✦ Inspired", label: "Inspired", icon: "sparkles" },
    { kind: "🙏 Grateful", label: "Grateful", icon: "flower" },
    { kind: "🤝 Support", label: "Support", icon: "handshake" }
  ];
  const authorName = () => (profile.name || "").trim() || "A good soul";
  const initial = (name) => ((name || "G").trim()[0] || "G").toUpperCase();
  function relativeTime(iso) {
    if (!iso) return "";
    const diff = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return minutes + "m ago";
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + "h ago";
    const days = Math.floor(hours / 24);
    if (days < 7) return days + "d ago";
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  const emptyState = (iconName, title, body) => `
    <div class="empty">
      <div class="empty-icon">${icon(iconName)}</div>
      <h3 class="font-display">${esc(title)}</h3>
      <p>${esc(body)}</p>
    </div>`;

  // ---------- Tabs ----------
  function switchTab(name) {
    document.querySelectorAll(".tabs button").forEach((x) => {
      const on = x.dataset.tab === name;
      x.classList.toggle("active", on);
      if (on) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current");
    });
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.id === "tab-" + name));
    window.scrollTo({ top: 0 });
  }
  document.querySelectorAll(".tabs button").forEach((b) =>
    b.addEventListener("click", () => switchTab(b.dataset.tab)));

  // ---------- Pill selectors ----------
  function renderPostTypePills() {
    const current = $("postType").value;
    $("postTypePills").innerHTML = POST_TYPES.map((t) =>
      `<button type="button" class="pill ${current === t.value ? "on" : ""}" data-post-type="${esc(t.value)}" aria-pressed="${current === t.value}">${icon(t.icon)}${esc(t.value)}</button>`).join("");
    document.querySelectorAll("[data-post-type]").forEach((b) => b.addEventListener("click", () => {
      $("postType").value = b.dataset.postType;
      $("postText").placeholder = postTypeMeta(b.dataset.postType).placeholder;
      $("postSubmit").lastChild.textContent = b.dataset.postType === "Help needed" ? " Post request" : " Share";
      renderPostTypePills();
    }));
  }
  function renderFeedFilters() {
    $("feedFilters").innerHTML = ["All", ...POST_TYPES.map((t) => t.value)].map((t) =>
      `<button type="button" class="pill filter ${feedFilter === t ? "on" : ""}" data-feed-filter="${esc(t)}" aria-pressed="${feedFilter === t}">${esc(t)}</button>`).join("");
    document.querySelectorAll("[data-feed-filter]").forEach((b) => b.addEventListener("click", () => {
      feedFilter = b.dataset.feedFilter; renderFeedFilters(); renderFeed();
    }));
  }
  function renderKindPills() {
    const current = $("eventCategory").value;
    $("eventKindPills").innerHTML = KINDS.map((k) =>
      `<button type="button" class="kind-btn ${current === k.value ? "on" : ""}" data-kind="${esc(k.value)}" aria-pressed="${current === k.value}">${icon(k.icon)}<span>${esc(k.label)}</span></button>`).join("");
    document.querySelectorAll("[data-kind]").forEach((b) => b.addEventListener("click", () => {
      $("eventCategory").value = b.dataset.kind; renderKindPills(); applyKindMeta();
    }));
  }
  function applyKindMeta() {
    const m = kindMeta($("eventCategory").value);
    $("eventTitleLabel").textContent = m.titleLabel;
    $("eventTitle").placeholder = m.titlePlaceholder;
    $("eventDesc").placeholder = m.descPlaceholder;
    $("eventPlaceLabel").textContent = m.placeLabel;
    $("eventPlace").placeholder = m.placePlaceholder;
    $("eventContactLabel").textContent = m.contactLabel;
    $("eventContact").placeholder = m.contactPlaceholder;
    const note = $("eventKindNote");
    note.textContent = m.note || "";
    note.classList.toggle("hidden", !m.note);
  }

  // ---------- Photo picker (compressed data URL into image_url) ----------
  $("postPhotoFile").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      alert("That photo format isn't supported yet — try a JPG, PNG or WebP."); return;
    }
    if (file.size > 6 * 1024 * 1024) { alert("That photo is over 6 MB. Please pick a smaller one."); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        $("postImage").value = dataUrl;
        const preview = $("postPhotoPreview");
        preview.querySelector("img").src = dataUrl;
        preview.classList.remove("hidden");
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  $("postPhotoRemove").addEventListener("click", () => {
    $("postImage").value = "";
    $("postPhotoPreview").classList.add("hidden");
  });

  // ---------- Auth ----------
  let authMode = "in";
  const dlg = $("authDialog");
  function refreshAuthBtn() {
    $("authBtn").textContent = user ? "Sign out" : (sb ? "Sign in" : "Demo mode");
    $("authBtn").title = user ? "Signed in as " + (user.email || "") : "";
    $("profileStatus").textContent = user ? "Signed in as " + user.email :
      sb ? "Not signed in. Sign in to post for everyone." : "Demo mode: your data stays in this browser until Supabase is configured.";
  }
  $("authBtn").addEventListener("click", async () => {
    if (!sb) { alert("Add your Supabase keys in config.js first (see README.md)."); return; }
    if (user) { await sb.auth.signOut(); user = null; refreshAuthBtn(); renderAll(); return; }
    dlg.showModal();
  });
  $("authClose").addEventListener("click", () => dlg.close());
  $("authToggle").addEventListener("click", () => {
    authMode = authMode === "in" ? "up" : "in";
    $("authTitle").textContent = authMode === "in" ? "Sign in" : "Create account";
    $("authSubmit").textContent = authMode === "in" ? "Sign in" : "Create account";
    $("authToggle").textContent = authMode === "in" ? "New here? Create account" : "Already have an account? Sign in";
  });
  $("authForm").addEventListener("submit", async (e) => {
    e.preventDefault(); if (!sb) return;
    const email = $("authEmail").value.trim(), password = $("authPassword").value, name = $("authName").value.trim();
    const res = authMode === "up"
      ? await sb.auth.signUp({ email, password, options: { data: { name } } })
      : await sb.auth.signInWithPassword({ email, password });
    if (res.error) { $("authMsg").textContent = res.error.message; return; }
    user = res.data.user;
    if (authMode === "up" && !res.data.session) $("authMsg").textContent = "Account created — check your email to confirm, then sign in.";
    else dlg.close();
    refreshAuthBtn(); loadRemote();
  });

  // ---------- Data loading ----------
  async function loadRemote() {
    if (!sb) { renderAll(); return; }
    // No FK from posts/comments/events to profiles, so PostgREST cannot embed
    // profiles(name) (it 400s and the feed renders empty). Fetch rows plainly,
    // then map author names from a separate profiles query by user_id.
    const [p, ev] = await Promise.all([
      sb.from("posts").select("*, reactions(kind,user_id), comments(id,body,created_at,user_id)").order("created_at", { ascending: false }).limit(50),
      sb.from("events").select("*, event_interests(user_id)").order("created_at", { ascending: false }).limit(50),
      loadNgos()
    ]);
    if (p.error) console.error("Good Soul: posts failed to load", p.error);
    if (ev.error) console.error("Good Soul: events failed to load", ev.error);
    const postRows = p.error ? [] : (p.data || []);
    const eventRows = ev.error ? [] : (ev.data || []);
    const authorIds = [...new Set([
      ...postRows.map((r) => r.user_id),
      ...postRows.flatMap((r) => (r.comments || []).map((c) => c.user_id)),
      ...eventRows.map((r) => r.user_id)
    ].filter(Boolean))];
    const names = {};
    if (authorIds.length) {
      const prof = await sb.from("profiles").select("id,name").in("id", authorIds);
      if (prof.error) console.error("Good Soul: author profiles failed to load", prof.error);
      else (prof.data || []).forEach((r) => { if (r.name) names[r.id] = r.name; });
    }
    const authorOf = (uid) => names[uid] || "Good Soul";
    if (!p.error) posts = postRows.map((r) => ({ id: r.id, authorId: r.user_id, type: r.post_type, text: r.body, image: r.image_url,
      author: authorOf(r.user_id), at: r.created_at,
      reactions: (r.reactions || []).map((x) => x.kind), myReactions: (r.reactions || []).filter((x) => user && x.user_id === user.id).map((x) => x.kind),
      comments: (r.comments || []).map((c) => ({ author: authorOf(c.user_id), text: c.body })) }));
    if (!ev.error) events = eventRows.map((r) => ({ id: r.id, authorId: r.user_id, category: r.category, title: r.title, desc: r.description,
      date: r.event_date, city: r.city, place: r.place, contact: r.contact, author: authorOf(r.user_id),
      interested: (r.event_interests || []).length, mine: !!(user && (r.event_interests || []).some((x) => x.user_id === user.id)) }));
    renderAll();
  }


  /* ---------- Own-content edit/delete ---------- */
  const isOwn = (item) => sb ? !!(user && item.authorId && item.authorId === user.id) : true;
  const ownActions = (kind, idx) => `
    <div class="own-actions">
      <button type="button" class="own-btn" data-edit-${kind}="${idx}">Edit</button>
      <button type="button" class="own-btn danger" data-delete-${kind}="${idx}">Delete</button>
    </div>`;
  async function deletePost(i) {
    const p = posts[i];
    if (!confirm("Delete this post? This cannot be undone.")) return;
    if (sb) {
      const { error } = await sb.from("posts").delete().eq("id", p.id).eq("user_id", user.id);
      if (error) { alert(error.message); return; }
      editingPost = -1; loadRemote(); return;
    }
    posts.splice(i, 1); store.set("posts", posts); editingPost = -1;
    renderFeed(); renderHelp(); renderStats();
  }
  async function deleteEvent(i) {
    const e = events[i];
    if (!confirm("Delete this event? This cannot be undone.")) return;
    if (sb) {
      const { error } = await sb.from("events").delete().eq("id", e.id).eq("user_id", user.id);
      if (error) { alert(error.message); return; }
      editingEvent = -1; loadRemote(); return;
    }
    events.splice(i, 1); store.set("events", events); editingEvent = -1;
    renderEvents(); renderHelp(); renderStrip(); renderStats();
  }
  async function savePostEdit(i, form) {
    const p = posts[i];
    const text = form.querySelector("[data-edit-post-text]").value.trim();
    const type = form.querySelector("[data-edit-post-type]").value;
    if (!text) return;
    if (sb) {
      const { error } = await sb.from("posts").update({ body: text, post_type: type })
        .eq("id", p.id).eq("user_id", user.id);
      if (error) { alert(error.message); return; }
      editingPost = -1; loadRemote(); return;
    }
    p.text = text; p.type = type; store.set("posts", posts); editingPost = -1;
    renderFeed(); renderHelp();
  }
  async function saveEventEdit(i, form) {
    const e = events[i];
    const v = (sel) => form.querySelector(sel).value.trim();
    const next = { category: v("[data-edit-event-category]"), title: v("[data-edit-event-title]"),
      desc: v("[data-edit-event-desc]"), date: v("[data-edit-event-date]"),
      city: v("[data-edit-event-city]"), place: v("[data-edit-event-place]"),
      contact: v("[data-edit-event-contact]") };
    if (!next.title) return;
    if (sb) {
      const { error } = await sb.from("events").update({ category: next.category, title: next.title,
        description: next.desc, event_date: next.date || null, city: next.city,
        place: next.place, contact: next.contact }).eq("id", e.id).eq("user_id", user.id);
      if (error) { alert(error.message); return; }
      editingEvent = -1; loadRemote(); return;
    }
    Object.assign(e, next); store.set("events", events); editingEvent = -1;
    renderEvents(); renderHelp(); renderStrip();
  }
  function bindOwnActions(root) {
    root.querySelectorAll("[data-edit-post]").forEach((b) => b.addEventListener("click", () => {
      editingPost = +b.dataset.editPost; renderFeed(); renderHelp();
    }));
    root.querySelectorAll("[data-delete-post]").forEach((b) => b.addEventListener("click", () => deletePost(+b.dataset.deletePost)));
    root.querySelectorAll("[data-cancel-post-edit]").forEach((b) => b.addEventListener("click", () => {
      editingPost = -1; renderFeed(); renderHelp();
    }));
    root.querySelectorAll("[data-post-edit-form]").forEach((f) => f.addEventListener("submit", (ev) => {
      ev.preventDefault(); savePostEdit(+f.dataset.postEditForm, f);
    }));
    root.querySelectorAll("[data-edit-event]").forEach((b) => b.addEventListener("click", () => {
      editingEvent = +b.dataset.editEvent; renderEvents(); renderHelp();
    }));
    root.querySelectorAll("[data-delete-event]").forEach((b) => b.addEventListener("click", () => deleteEvent(+b.dataset.deleteEvent)));
    root.querySelectorAll("[data-cancel-event-edit]").forEach((b) => b.addEventListener("click", () => {
      editingEvent = -1; renderEvents(); renderHelp();
    }));
    root.querySelectorAll("[data-event-edit-form]").forEach((f) => f.addEventListener("submit", (ev) => {
      ev.preventDefault(); saveEventEdit(+f.dataset.eventEditForm, f);
    }));
  }
  /* Structured event details: labelled lines instead of one paragraph.
     Parses "Label: value." segments and already-labelled lines; adds the
     full source URL for the Dec 2026 events when the text has none. */
  function eventDetailsHtml(e, dateText, placeText) {
    const raw = String(e.desc || "").trim();
    const fields = {};
    const rest = [];
    const labelRe = /(About|Organiser|Organizer|Location|Date\/time|Date|Source|Contact\/how to join|How to join)\s*:\s*/gi;
    if (labelRe.test(raw)) {
      const parts = raw.split(/(?=(?:About|Organiser|Organizer|Location|Date\/time|Date|Source|Contact\/how to join|How to join)\s*:)/i);
      for (const part of parts) {
        const m = part.match(/^(About|Organiser|Organizer|Location|Date\/time|Date|Source|Contact\/how to join|How to join)\s*:\s*([\s\S]*)$/i);
        if (m) fields[m[1].toLowerCase()] = m[2].trim().replace(/\.$/, "");
        else if (part.trim()) rest.push(part.trim());
      }
    } else if (raw) rest.push(raw);
    const sourceUrl = EVENT_SOURCE_URLS[e.title] || "";
    const rows = [];
    const about = fields.about || rest.join(" ");
    if (about) rows.push(["About", about]);
    if (fields.organiser || fields.organizer) rows.push(["Organiser", fields.organiser || fields.organizer]);
    rows.push(["Location", fields.location || placeText]);
    rows.push(["Date / time", fields["date/time"] || fields.date || dateText]);
    if (sourceUrl) rows.push(["Source", sourceUrl]);
    else if (fields.source) rows.push(["Source", fields.source]);
    const join = fields["contact/how to join"] || fields["how to join"] || e.contact;
    if (join) rows.push(["How to join", join]);
    return `<dl class="event-details">${rows.filter(([, v]) => v).map(([k, v]) =>
      `<div class="event-detail"><dt>${esc(k)}</dt><dd>${richText(v)}</dd></div>`).join("")}</dl>`;
  }

  // ---------- Feed ----------
  function postCard(p, i) {
    const meta = postTypeMeta(p.type);
    const isHelp = p.type === "Help needed";
    const name = p.author || profile.name || "You";
    const showComments = openComments.has(i);
    return `
      <article class="post-card">
        <div class="card-head">
          <span class="avatar" aria-hidden="true">${esc(initial(name))}</span>
          <div class="who"><b>${esc(name)}</b><span>${esc(relativeTime(p.at))}</span></div>
          <span class="badge ${isHelp ? "leaf" : ""}">${icon(meta.icon)}${esc(p.type)}</span>
        </div>
        ${editingPost === i ? `<form class="edit-form" data-post-edit-form="${i}"><label class="field"><span>Post type</span><select data-edit-post-type>${POST_TYPES.map((t) => `<option value="${esc(t.value)}"${t.value === p.type ? " selected" : ""}>${esc(t.value)}</option>`).join("")}</select></label><label class="field"><span>Your post</span><textarea data-edit-post-text rows="5" required>${esc(p.text)}</textarea></label><div class="own-actions"><button type="submit" class="own-btn primary-own">Save changes</button><button type="button" class="own-btn" data-cancel-post-edit>Cancel</button></div></form>` : `<p class="post-text">${richText(p.text)}</p>`}
        ${p.image ? `<img class="post-img" src="${esc(p.image)}" alt="Photo shared with this post" loading="lazy">` : ""}
        <div class="card-body">
          <div class="reactions">${REACTIONS.map((r) => {
            const n = (p.reactions || []).filter((x) => x === r.kind).length;
            const on = (p.myReactions || []).includes(r.kind);
            const pop = popped === i + "|" + r.kind;
            return `<button type="button" data-react="${i}" data-kind="${esc(r.kind)}" class="react-btn ${on ? "on" : ""}" aria-pressed="${on}" aria-label="${esc(r.label)} reaction"><span class="${pop ? "heart-pop" : ""}" style="display:inline-flex">${icon(r.icon, on && r.label === "Love")}</span>${esc(r.label)}${n ? " " + n : ""}</button>`;
          }).join("")}
            <button type="button" class="comment-toggle" data-toggle-comments="${i}" aria-expanded="${showComments}">${icon("message")}${(p.comments || []).length ? (p.comments.length + " comment" + (p.comments.length === 1 ? "" : "s")) : "Comment"}</button>
          </div>
          ${isOwn(p) && editingPost !== i ? ownActions("post", i) : ""}
          ${showComments ? `<div class="comments">
            ${(p.comments || []).length
              ? p.comments.map((c) => `<div class="comment"><span class="avatar" aria-hidden="true">${esc(initial(c.author))}</span><div class="comment-bubble"><b>${esc(c.author)}</b><p>${richText(c.text)}</p></div></div>`).join("")
              : `<p class="none">No comments yet — leave the first kind word.</p>`}
            <form class="comment-form" data-comment="${i}">
              <label class="sr-only" for="comment-${i}">Add a kind comment</label>
              <input id="comment-${i}" placeholder="Add a kind word…" required>
              <button class="send-btn" type="submit" aria-label="Post comment">${icon("send")}</button>
            </form>
          </div>` : ""}
        </div>
      </article>`;
  }
  function bindPostCards(root) {
    bindOwnActions(root);
    root.querySelectorAll("[data-react]").forEach((b) => b.addEventListener("click", () => react(+b.dataset.react, b.dataset.kind)));
    root.querySelectorAll("[data-toggle-comments]").forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.toggleComments;
      openComments.has(i) ? openComments.delete(i) : openComments.add(i);
      renderFeed(); renderHelp();
    }));
    root.querySelectorAll("[data-comment]").forEach((f) => f.addEventListener("submit", (e) => {
      e.preventDefault(); addComment(+f.dataset.comment, f.querySelector("input").value.trim()); f.reset();
    }));
  }
  function renderFeed() {
    const visible = posts.map((p, i) => ({ p, i })).filter(({ p }) => feedFilter === "All" || p.type === feedFilter);
    $("feed").innerHTML = visible.length
      ? visible.map(({ p, i }) => postCard(p, i)).join("")
      : emptyState("heart",
          feedFilter === "All" ? "Your feed is waiting for its first heartbeat" : "Nothing here yet",
          feedFilter === "All"
            ? "Good Soul begins with one act of sharing. Post a kindness story, a gratitude, or a help request above — and watch this space fill with warmth."
            : "No posts of this kind yet. Be the first to share one above.");
    bindPostCards($("feed"));
    renderStrip();
  }
  function renderHelp() {
    const helpPosts = posts.map((p, i) => ({ p, i })).filter(({ p }) => p.type === "Help needed");
    const helpEvents = events.filter((e) => e.category === "Medical supplies" || e.category === "Old-item giveaway" || e.category === "Free online tuition");
    let html = "";
    if (helpPosts.length) {
      html += `<h2 class="section-title font-display">Open requests (${helpPosts.length})</h2>` +
        helpPosts.map(({ p, i }) => postCard(p, i)).join("");
    }
    if (helpEvents.length) {
      html += `<h2 class="section-title font-display">Giving &amp; free help (${helpEvents.length})</h2>` +
        helpEvents.map((e) => eventCard(e, events.indexOf(e))).join("");
    }
    $("helpList").innerHTML = html || emptyState("handshake", "No help requests yet",
      "Know someone who needs volunteers, supplies, donations or simply company? Post it from the Feed — a good soul nearby may be waiting to help.");
    bindPostCards($("helpList"));
    bindEventCards($("helpList"));
  }
  function renderStrip() {
    const upcoming = events.slice(0, 3);
    const chips = KINDS.slice(0, 5).map((k) =>
      `<span class="strip-chip">${icon(k.icon)}${esc(k.short)}</span>`).join("");
    const list = upcoming.map((e) => {
      const m = kindMeta(e.category);
      const sub = [e.date ? new Date(e.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : null,
                   e.city, e.category === "Free online tuition" ? "Online" : null].filter(Boolean).join(" · ") || m.label;
      return `<li><span class="strip-icon">${icon(m.icon)}</span><span class="strip-text"><b>${esc(e.title)}</b><span>${esc(sub)}</span></span></li>`;
    }).join("");
    $("eventsStrip").innerHTML = `
      <h2 class="font-display">${icon("gift")}Events &amp; giving</h2>
      ${upcoming.length
        ? `<ul class="strip-list">${list}</ul>`
        : `<p>Share a food drive, a medical camp, free online tuition from your passion, or an old item someone genuinely needs.</p>
           <div class="strip-chips" aria-hidden="true">${chips}</div>`}
      <button type="button" class="btn strip-btn" id="stripOpenEvents">${upcoming.length ? "See all events &amp; giving" : "Share an event or give something"}${icon("arrow")}</button>`;
    $("stripOpenEvents").addEventListener("click", () => switchTab("events"));
  }
  async function react(i, kind) {
    const p = posts[i]; p.reactions = p.reactions || []; p.myReactions = p.myReactions || [];
    const on = p.myReactions.includes(kind);
    if (sb && user && p.id) {
      if (on) await sb.from("reactions").delete().match({ post_id: p.id, user_id: user.id, kind });
      else await sb.from("reactions").insert({ post_id: p.id, user_id: user.id, kind });
    } else if (sb && !user) { alert("Please sign in to react."); return; }
    if (on) { p.myReactions = p.myReactions.filter((x) => x !== kind); p.reactions.splice(p.reactions.indexOf(kind), 1); }
    else { p.myReactions.push(kind); p.reactions.push(kind); }
    if (!sb) store.set("posts", posts);
    popped = i + "|" + kind;
    renderFeed(); renderHelp();
    setTimeout(() => { popped = null; }, 400);
  }
  async function addComment(i, text) {
    if (!text) return; const p = posts[i];
    if (sb) {
      if (!user) { alert("Please sign in to comment."); return; }
      const { error } = await sb.from("comments").insert({ post_id: p.id, user_id: user.id, body: text });
      if (error) { alert(error.message); return; }
    }
    p.comments = p.comments || []; p.comments.push({ author: profile.name || "You", text });
    if (!sb) store.set("posts", posts);
    openComments.add(i);
    renderFeed(); renderHelp();
  }
  $("postForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const post = { type: $("postType").value, text: $("postText").value.trim(), image: $("postImage").value.trim(),
                   author: profile.name || "You", at: new Date().toISOString(), reactions: [], myReactions: [], comments: [] };
    if (sb) {
      if (!user) { alert("Please sign in to post."); return; }
      const { error } = await sb.from("posts").insert({ user_id: user.id, post_type: post.type, body: post.text, image_url: post.image || null });
      if (error) { alert(error.message); return; }
      e.target.reset(); $("postType").value = "Kindness story"; renderPostTypePills();
      $("postPhotoPreview").classList.add("hidden"); showShared("postShared"); loadRemote(); return;
    }
    posts.unshift(post); store.set("posts", posts); e.target.reset();
    $("postType").value = "Kindness story"; renderPostTypePills();
    $("postPhotoPreview").classList.add("hidden"); showShared("postShared");
    renderFeed(); renderHelp(); renderStats();
  });
  function showShared(id) {
    const el = $(id); el.classList.remove("hidden");
    setTimeout(() => el.classList.add("hidden"), 4000);
  }

  // ---------- Events ----------
  function eventCard(e, idx) {
    const m = kindMeta(e.category);
    const mine = sb ? e.mine : interests.includes(idx + ":" + e.title);
    const dateText = e.date ? new Date(e.date + "T00:00:00").toLocaleDateString(undefined,
      { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "";
    const placeText = [e.place, e.city].filter(Boolean).join(" · ");
    return `<article class="event-card">
      <div class="card-head">
        <span class="avatar" aria-hidden="true">${esc(initial(e.author || "You"))}</span>
        <div class="who"><b>${esc(e.author || "You")}</b><span>${esc(m.label)}</span></div>
        <span class="badge ${esc(m.badge)}">${icon(m.icon)}${esc(m.short)}</span>
      </div>
      <div class="card-body" style="padding-top:.75rem">
        <h3 class="event-title font-display">${esc(e.title)}</h3>
        <div class="event-meta">
          ${dateText ? `<p>${icon("calendar")}${esc(dateText)}</p>` : ""}
          ${placeText ? `<p>${icon("mapPin")}<span>${esc(placeText)}</span></p>` : ""}
        </div>
        ${editingEvent === idx ? `<form class="edit-form" data-event-edit-form="${idx}">
          <label class="field"><span>Category</span><select data-edit-event-category>${KINDS.map((k) => `<option value="${esc(k.value)}"${k.value === e.category ? " selected" : ""}>${esc(k.label)}</option>`).join("")}</select></label>
          <label class="field"><span>Title</span><input data-edit-event-title value="${esc(e.title)}" required></label>
          <label class="field"><span>Details (About / Organiser / Source link, one per line)</span><textarea data-edit-event-desc rows="6">${esc(e.desc || "")}</textarea></label>
          <div class="row2"><label class="field"><span>Date</span><input type="date" data-edit-event-date value="${esc(e.date || "")}"></label>
          <label class="field"><span>City / town</span><input data-edit-event-city value="${esc(e.city || "")}"></label></div>
          <label class="field"><span>Place / venue</span><input data-edit-event-place value="${esc(e.place || "")}"></label>
          <label class="field"><span>How to join / contact</span><input data-edit-event-contact value="${esc(e.contact || "")}"></label>
          <div class="own-actions"><button type="submit" class="own-btn primary-own">Save changes</button><button type="button" class="own-btn" data-cancel-event-edit>Cancel</button></div>
        </form>` : eventDetailsHtml(e, dateText, placeText)}
        <div class="chip-row"><span class="chip solid-leaf">Completely free</span></div>
        ${e.contact && editingEvent !== idx ? `<div class="how-box"><p class="how-label">${esc(m.contactLabel)}</p><p class="how-text">${richText(e.contact)}</p></div>` : ""}
        ${isOwn(e) && editingEvent !== idx ? ownActions("event", idx) : ""}
        <div style="height:1rem"></div>
        <button type="button" class="cta-btn ${mine ? "done" : ""}" data-interest="${idx}" aria-pressed="${!!mine}">
          ${mine ? icon("check") + esc(m.ctaDone) : icon("heart") + esc(m.cta)}
        </button>
        <p class="interested-note">${e.interested || 0} interested</p>
      </div>
    </article>`;
  }
  function bindEventCards(root) {
    bindOwnActions(root);
    root.querySelectorAll("[data-interest]").forEach((b) =>
      b.addEventListener("click", () => pledge(+b.dataset.interest)));
  }
  function renderEvents() {
    $("eventFilters").innerHTML = CATEGORIES.map((c) => {
      const m = c === "All" ? null : kindMeta(c);
      return `<button type="button" data-filter="${esc(c)}" class="pill leaf ${eventFilter === c ? "on" : ""}" aria-pressed="${eventFilter === c}">${m ? icon(m.icon) : ""}${esc(m ? m.short : "All")}</button>`;
    }).join("");
    document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => { eventFilter = b.dataset.filter; renderEvents(); }));
    const q = ($("eventSearch").value || "").trim().toLowerCase();
    const list = events.filter((e) =>
      (eventFilter === "All" || e.category === eventFilter) &&
      (!q || [e.title, e.desc, e.city, e.place].filter(Boolean).some((v) => v.toLowerCase().includes(q))));
    $("events").innerHTML = list.length
      ? `<h2 class="section-title font-display">Happening &amp; available (${list.length})</h2>` +
        list.map((e) => eventCard(e, events.indexOf(e))).join("")
      : emptyState("gift",
          events.length === 0 ? "No kindness events yet — start the first one" : "Nothing matches that yet",
          events.length === 0
            ? "Organising a food drive or medical camp? Can you teach online from your passion? Is an old bicycle, book or chair waiting for someone who needs it? Share it above."
            : "Try another category or search — or share the first one of this kind above.");
    bindEventCards($("events"));
  }
  $("eventSearch").addEventListener("input", renderEvents);
  async function pledge(i) {
    const e = events[i];
    if (sb) {
      if (!user) { alert("Please sign in first."); return; }
      if (e.mine) await sb.from("event_interests").delete().match({ event_id: e.id, user_id: user.id });
      else await sb.from("event_interests").insert({ event_id: e.id, user_id: user.id });
      loadRemote(); return;
    }
    const key = i + ":" + e.title;
    if (interests.includes(key)) { interests = interests.filter((x) => x !== key); e.interested = Math.max(0, (e.interested || 1) - 1); }
    else { interests.push(key); e.interested = (e.interested || 0) + 1; }
    store.set("interests", interests); store.set("events", events);
    renderEvents(); renderHelp(); renderStats();
  }
  $("eventForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const ev = { category: $("eventCategory").value, title: $("eventTitle").value.trim(), desc: $("eventDesc").value.trim(),
      date: $("eventDate").value, city: $("eventCity").value.trim(), place: $("eventPlace").value.trim(),
      contact: $("eventContact").value.trim(), author: profile.name || "You", interested: 0 };
    if (sb) {
      if (!user) { alert("Please sign in to publish."); return; }
      const { error } = await sb.from("events").insert({ user_id: user.id, category: ev.category, title: ev.title,
        description: ev.desc, event_date: ev.date || null, city: ev.city, place: ev.place, contact: ev.contact });
      if (error) { alert(error.message); return; }
      e.target.reset(); $("eventCategory").value = "Food supplies"; renderKindPills(); applyKindMeta();
      showShared("eventShared"); loadRemote(); return;
    }
    events.unshift(ev); store.set("events", events); e.target.reset();
    $("eventCategory").value = "Food supplies"; renderKindPills(); applyKindMeta();
    showShared("eventShared");
    renderEvents(); renderHelp(); renderStrip(); renderStats();
  });

  // ---------- NGOs ----------
  /* Load every NGO row from Supabase; keep the fallback list on error/empty. */
  async function loadNgos() {
    if (!sb) return;
    try {
      const { data, error } = await sb.from("ngos")
        .select("id, name, cause, city, state, description, url, verified")
        .order("cause", { ascending: true })
        .order("name", { ascending: true })
        .range(0, 1999);
      if (error || !data || !data.length) return;
      ngos = data.map(normalizeNgo);
      if (ngoCause !== "All" && !ngoCauseList().includes(ngoCause)) ngoCause = "All";
      if (ngoState !== ALL_NGO_STATES && !ngoStateList().includes(ngoState)) ngoState = ALL_NGO_STATES;
      if (ngoLocation !== ALL_NGO_LOCATIONS && !ngoLocationList().includes(ngoLocation)) ngoLocation = ALL_NGO_LOCATIONS;
      if (user) {  // reflect follows already saved for this account
        const { data: mine } = await sb.from("ngo_follows")
          .select("ngo_id, ngos(name)").eq("user_id", user.id);
        if (mine && mine.length) {
          follows = [...new Set([...follows, ...mine.map((r) => r.ngos?.name).filter(Boolean)])];
          store.set("follows", follows);
        }
      }
    } catch { /* keep fallback list */ }
  }
  function renderNgos() {
    const causes = ngoCauseList();
    if (ngoCause !== "All" && !causes.includes(ngoCause)) ngoCause = "All";
    const states = ngoStateList();
    if (ngoState !== ALL_NGO_STATES && !states.includes(ngoState)) ngoState = ALL_NGO_STATES;
    const locations = ngoLocationList();
    if (ngoLocation !== ALL_NGO_LOCATIONS && !locations.includes(ngoLocation)) ngoLocation = ALL_NGO_LOCATIONS;
    const inState = (n) => ngoState === ALL_NGO_STATES || n.state === ngoState;
    const countFor = (c) => c === "All" ? ngos.length : ngos.filter((n) => n.causes.includes(c)).length;
    const countInState = (st) => st === ALL_NGO_STATES ? ngos.length
      : ngos.filter((n) => n.state === st).length;
    /* City counts are within the chosen state, so they add up to its total. */
    const countIn = (loc) => ngos.filter((n) => inState(n) &&
      (loc === ALL_NGO_LOCATIONS || n.location === loc)).length;
    $("ngoState").innerHTML = [ALL_NGO_STATES, ...states].map((st) =>
      `<option value="${esc(st)}"${ngoState === st ? " selected" : ""}>${esc(st)} (${countInState(st)})</option>`).join("");
    $("ngoLocation").innerHTML = [ALL_NGO_LOCATIONS, ...locations].map((loc) =>
      `<option value="${esc(loc)}"${ngoLocation === loc ? " selected" : ""}>${esc(loc)} (${countIn(loc)})</option>`).join("");
    $("ngoCauseFilters").innerHTML = ["All", ...causes].map((c) =>
      `<button type="button" class="pill leaf ${ngoCause === c ? "on" : ""}" data-cause="${esc(c)}" aria-pressed="${ngoCause === c}">${esc(c)} (${countFor(c)})</button>`).join("");
    document.querySelectorAll("[data-cause]").forEach((b) => b.addEventListener("click", () => { ngoCause = b.dataset.cause; renderNgos(); }));
    const q = $("ngoSearch").value.trim().toLowerCase();
    /* State, city, cause and search all combine (AND); sorted by cause, then name. */
    const visible = sortNgos(ngos.filter((n) =>
      inState(n) &&
      (ngoLocation === ALL_NGO_LOCATIONS || n.location === ngoLocation) &&
      (ngoCause === "All" || n.causes.includes(ngoCause)) &&
      (!q || (n.name + " " + n.causes.join(" ") + " " + n.city + " " + n.state + " " + n.desc).toLowerCase().includes(q))));
    $("ngoResultCount").textContent =
      `Showing ${visible.length} of ${ngos.length} organisation${ngos.length === 1 ? "" : "s"}` +
      (ngoLocation !== ALL_NGO_LOCATIONS
        ? ` in ${ngoLocation}${ngoState !== ALL_NGO_STATES ? ", " + ngoState : ""}`
        : ngoState !== ALL_NGO_STATES ? ` in ${ngoState}` : "") +
      (ngoCause !== "All" ? ` · ${ngoCause}` : "") +
      " · sorted by cause, then name";
    $("ngoClearFilters").disabled =
      ngoState === ALL_NGO_STATES && ngoLocation === ALL_NGO_LOCATIONS && ngoCause === "All" && !q;
    $("ngos").innerHTML = visible.length ? visible.map((n) => `
      <article class="ngo-card">
        <div class="ngo-head">
          <span class="ngo-mono" style="background:${esc(n.color)}" aria-hidden="true">${esc(n.monogram)}</span>
          <div style="min-width:0;flex:1">
            <h2>${esc(n.name)}${n.verified ? `<span class="verified" title="Verified organisation">${icon("badge")}</span>` : ""}</h2>
            ${n.city || n.state ? `<p class="ngo-place">${icon("mapPin")}${esc(n.city && n.state && !n.city.includes(n.state) ? n.city + ", " + n.state : n.city || n.state)}</p>` : ""}
          </div>
        </div>
        <div class="ngo-causes">${n.causes.map((c) => `<span class="chip leaf">${esc(c)}</span>`).join("")}</div>
        ${n.desc ? `<p class="ngo-desc">${richText(n.desc)}</p>` : ""}
        ${n.fact ? `<p class="ngo-fact">${richText(n.fact)}</p>` : ""}
        <div class="ngo-actions">
          <button type="button" class="btn follow-btn ${follows.includes(n.name) ? "done" : ""}" data-follow="${esc(n.name)}"${n.id ? ` data-follow-id="${esc(n.id)}"` : ""} aria-pressed="${follows.includes(n.name)}">
            ${follows.includes(n.name) ? icon("check") + "Following" : icon("heart") + "Follow"}</button>
          ${n.url ? `<a class="btn site-btn" href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.linkLabel)}${icon("external")}</a>` : ""}
        </div>
      </article>`).join("")
      : emptyState("compass", "No organisations match those filters",
          "Try another state, city or cause — or clear the filters to see everyone doing good here.");
    document.querySelectorAll("[data-follow]").forEach((b) => b.addEventListener("click", async () => {
      const name = b.dataset.follow;
      const nowFollowing = !follows.includes(name);
      follows = nowFollowing ? [...follows, name] : follows.filter((x) => x !== name);
      store.set("follows", follows); renderNgos(); renderStats();
      if (sb && user) {
        let ngoId = b.dataset.followId || null;  // DB rows carry their id
        if (!ngoId) {  // fallback entry: resolve id by name
          const { data } = await sb.from("ngos").select("id").eq("name", name).maybeSingle();
          ngoId = data?.id || null;
        }
        if (ngoId) nowFollowing
          ? await sb.from("ngo_follows").insert({ user_id: user.id, ngo_id: ngoId })
          : await sb.from("ngo_follows").delete().match({ user_id: user.id, ngo_id: ngoId });
      }
    }));
  }
  $("ngoSearch").addEventListener("input", renderNgos);
  /* Choosing a state resets the city, whose options then narrow to that state. */
  $("ngoState").addEventListener("change", (e) => {
    ngoState = e.target.value; ngoLocation = ALL_NGO_LOCATIONS; renderNgos();
  });
  $("ngoLocation").addEventListener("change", (e) => { ngoLocation = e.target.value; renderNgos(); });
  $("ngoClearFilters").addEventListener("click", () => {
    ngoState = ALL_NGO_STATES; ngoLocation = ALL_NGO_LOCATIONS;
    ngoCause = "All"; $("ngoSearch").value = "";
    renderNgos();
  });

  // ---------- Profile ----------
  function renderProfileHead() {
    document.querySelectorAll("[data-avatar]").forEach((el) => { el.textContent = initial(authorName()); });
    $("profileDisplayName").textContent = authorName();
    const city = $("profileDisplayCity");
    city.textContent = profile.city ? "⌖ " + profile.city : "";
    city.classList.toggle("hidden", !profile.city);
    $("profileDisplayBio").textContent = profile.bio ||
      "This is your corner of Good Soul. Add your name and a line about your heart below.";
  }
  function renderStats() {
    const reactions = posts.reduce((sum, p) => sum + (p.reactions || []).length, 0);
    const pledged = sb ? events.filter((e) => e.mine).length : interests.length;
    const items = [
      ["Posts", posts.length], ["Events & giving", events.length], ["Reactions", reactions],
      ["Helps pledged", pledged], ["Interested", pledged], ["NGOs followed", follows.length]
    ];
    $("profileStats").innerHTML = items.map(([label, value]) =>
      `<div class="stat"><b>${value}</b><span>${esc(label)}</span></div>`).join("");
    renderProfileHead();
  }
  $("profileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    profile = { name: $("profileName").value.trim(), city: $("profileCity").value.trim(), bio: $("profileBio").value.trim() };
    store.set("profile", profile);
    if (sb && user) await sb.from("profiles").upsert({ id: user.id, name: profile.name, city: profile.city, bio: profile.bio });
    showShared("profileSaved");
    renderStats(); renderFeed(); renderHelp();
  });
  $("profileName").value = profile.name || ""; $("profileCity").value = profile.city || ""; $("profileBio").value = profile.bio || "";

  function renderAll() {
    renderPostTypePills(); renderFeedFilters(); renderKindPills(); applyKindMeta();
    renderFeed(); renderEvents(); renderNgos(); renderHelp(); renderStats(); refreshAuthBtn();
  }

  (async function init() {
    if (sb) {
      const { data } = await sb.auth.getSession();
      user = data.session?.user || null;
      sb.auth.onAuthStateChange((_e, session) => { user = session?.user || null; refreshAuthBtn(); });
      await loadRemote();
    } else renderAll();
  })();
})();
