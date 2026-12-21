/* Good Soul — Supabase + static frontend.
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
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("gs_" + k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem("gs_" + k, JSON.stringify(v)); }
  };

  const NGOS = [
    { name: "Akshaya Patra Foundation", cause: "Food / Children", city: "Bengaluru", desc: "Mid-day meals for school children across India.", url: "https://www.akshayapatra.org" },
    { name: "Robin Hood Army", cause: "Food", city: "Many cities", desc: "Volunteers redistribute surplus food to people in need.", url: "https://robinhoodarmy.com" },
    { name: "CRY — Child Rights and You", cause: "Children / Education", city: "Mumbai", desc: "Education, health and rights for underprivileged children.", url: "https://www.cry.org" },
    { name: "HelpAge India", cause: "Elderly", city: "New Delhi", desc: "Care, healthcare and support for senior citizens.", url: "https://www.helpageindia.org" },
    { name: "Goonj", cause: "Clothing / Relief", city: "New Delhi", desc: "Turns urban surplus material into rural development resources.", url: "https://goonj.org" },
    { name: "SayTrees", cause: "Environment", city: "Bengaluru", desc: "Tree plantation and urban forest creation.", url: "https://www.saytrees.org" },
    { name: "Blue Cross of India", cause: "Animals", city: "Chennai", desc: "Rescue, treatment and shelter for animals.", url: "https://bluecrossofindia.org" }
  ];
  const PROMPTS = [
    "Share one kind thing someone did for you.",
    "Thank a person who made your day better.",
    "Share an old item someone else could genuinely use.",
    "Teach one small thing you know, for free.",
    "Post a photo that made you smile today.",
    "Help an elder near you and share the story.",
    "Share an inspiring quote that keeps you going."
  ];
  $("dailyPrompt").textContent = PROMPTS[new Date().getDay() % PROMPTS.length];

  let user = null;              // Supabase auth user
  let profile = store.get("profile", { name: "", city: "", bio: "" });
  let posts = store.get("posts", []);
  let events = store.get("events", []);
  let follows = store.get("follows", []);
  let interests = store.get("interests", []);
  let eventFilter = "All";
  const CATEGORIES = ["All", "Food supplies", "Medical camp", "Medical supplies", "Free online tuition", "Old-item giveaway", "Other kindness"];
  const REACTIONS = ["♥ Love", "✦ Inspired", "🙏 Grateful", "🤝 Support"];

  // ---------- Tabs ----------
  document.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("active", x === b));
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.id === "tab-" + b.dataset.tab));
  }));

  // ---------- Auth ----------
  let authMode = "in";
  const dlg = $("authDialog");
  function refreshAuthBtn() {
    $("authBtn").textContent = user ? "Sign out (" + (user.email || "") + ")" : (sb ? "Sign in" : "Demo mode");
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
    const [p, ev] = await Promise.all([
      sb.from("posts").select("*, profiles(name), reactions(kind,user_id), comments(id,body,created_at,profiles(name))").order("created_at", { ascending: false }).limit(50),
      sb.from("events").select("*, profiles(name), event_interests(user_id)").order("created_at", { ascending: false }).limit(50)
    ]);
    if (!p.error) posts = p.data.map((r) => ({ id: r.id, type: r.post_type, text: r.body, image: r.image_url,
      author: r.profiles?.name || "Good Soul", at: r.created_at,
      reactions: (r.reactions || []).map((x) => x.kind), myReactions: (r.reactions || []).filter((x) => user && x.user_id === user.id).map((x) => x.kind),
      comments: (r.comments || []).map((c) => ({ author: c.profiles?.name || "Good Soul", text: c.body })) }));
    if (!ev.error) events = ev.data.map((r) => ({ id: r.id, category: r.category, title: r.title, desc: r.description,
      date: r.event_date, city: r.city, place: r.place, contact: r.contact, author: r.profiles?.name || "Good Soul",
      interested: (r.event_interests || []).length, mine: !!(user && (r.event_interests || []).some((x) => x.user_id === user.id)) }));
    renderAll();
  }

  // ---------- Feed ----------
  function renderFeed() {
    $("feed").innerHTML = posts.length ? posts.map((p, i) => `
      <article class="card post">
        <span class="tag">${esc(p.type)}</span>
        <p>${esc(p.text)}</p>
        ${p.image ? `<img src="${esc(p.image)}" alt="">` : ""}
        <div class="meta">by ${esc(p.author || profile.name || "You")} · ${p.at ? new Date(p.at).toLocaleDateString() : ""}</div>
        <div class="reactions">${REACTIONS.map((r) => {
          const n = (p.reactions || []).filter((x) => x === r).length;
          const on = (p.myReactions || []).includes(r);
          return `<button data-react="${i}" data-kind="${esc(r)}" class="${on ? "on" : ""}">${esc(r)} ${n || ""}</button>`;
        }).join("")}</div>
        <div class="comments">
          ${(p.comments || []).map((c) => `<div class="comment"><b>${esc(c.author)}</b> ${esc(c.text)}</div>`).join("")}
          <form data-comment="${i}"><input placeholder="Write a kind comment..." required></form>
        </div>
      </article>`).join("")
      : `<div class="card">The feed is empty — be the first heartbeat. Share a kindness story above.</div>`;
    document.querySelectorAll("[data-react]").forEach((b) => b.addEventListener("click", () => react(+b.dataset.react, b.dataset.kind)));
    document.querySelectorAll("[data-comment]").forEach((f) => f.addEventListener("submit", (e) => {
      e.preventDefault(); addComment(+f.dataset.comment, f.querySelector("input").value.trim()); f.reset();
    }));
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
    renderFeed();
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
    renderFeed();
  }
  $("postForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const post = { type: $("postType").value, text: $("postText").value.trim(), image: $("postImage").value.trim(),
                   author: profile.name || "You", at: new Date().toISOString(), reactions: [], myReactions: [], comments: [] };
    if (sb) {
      if (!user) { alert("Please sign in to post."); return; }
      const { error } = await sb.from("posts").insert({ user_id: user.id, post_type: post.type, body: post.text, image_url: post.image || null });
      if (error) { alert(error.message); return; }
      e.target.reset(); loadRemote(); return;
    }
    posts.unshift(post); store.set("posts", posts); e.target.reset(); renderFeed(); renderStats();
  });

  // ---------- Events ----------
  function renderEvents() {
    $("eventFilters").innerHTML = CATEGORIES.map((c) =>
      `<button data-filter="${esc(c)}" class="${eventFilter === c ? "on" : ""}">${esc(c)}</button>`).join("");
    document.querySelectorAll("[data-filter]").forEach((b) => b.addEventListener("click", () => { eventFilter = b.dataset.filter; renderEvents(); }));
    const list = events.filter((e) => eventFilter === "All" || e.category === eventFilter);
    $("events").innerHTML = list.length ? list.map((e) => {
      const idx = events.indexOf(e);
      const mine = sb ? e.mine : interests.includes(idx + ":" + e.title);
      return `<article class="card">
        <span class="tag">${esc(e.category)}</span> <span class="tag">Completely free</span>
        <h3>${esc(e.title)}</h3><p>${esc(e.desc)}</p>
        <div class="meta">${e.date ? "📅 " + esc(e.date) + " · " : ""}${esc(e.city || "")}${e.place ? " · " + esc(e.place) : ""}</div>
        ${e.contact ? `<p><b>How to join:</b> ${esc(e.contact)}</p>` : ""}
        <button class="btn ${mine ? "ghost" : "primary"}" data-interest="${idx}">${mine ? "You're on the list ♥" : (e.category === "Old-item giveaway" ? "I need this" : e.category === "Free online tuition" ? "I want to learn" : "I'm interested")}</button>
        <span class="meta"> ${e.interested || 0} interested · by ${esc(e.author || "You")}</span>
      </article>`;
    }).join("") : `<div class="card">No events yet in this category — share the first one above.</div>`;
    document.querySelectorAll("[data-interest]").forEach((b) => b.addEventListener("click", () => pledge(+b.dataset.interest)));
  }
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
    store.set("interests", interests); store.set("events", events); renderEvents();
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
      e.target.reset(); loadRemote(); return;
    }
    events.unshift(ev); store.set("events", events); e.target.reset(); renderEvents(); renderStats();
  });

  // ---------- NGOs ----------
  function renderNgos() {
    const q = $("ngoSearch").value.toLowerCase();
    $("ngos").innerHTML = NGOS.filter((n) => (n.name + n.cause + n.city).toLowerCase().includes(q)).map((n) => `
      <article class="card">
        <span class="tag">${esc(n.cause)}</span>
        <h3>${esc(n.name)}</h3><p>${esc(n.desc)}</p>
        <div class="meta">${esc(n.city)}</div>
        <p><a href="${esc(n.url)}" target="_blank" rel="noopener">Official website</a></p>
        <button class="btn ${follows.includes(n.name) ? "ghost" : "primary"}" data-follow="${esc(n.name)}">
          ${follows.includes(n.name) ? "Following ♥" : "Follow"}</button>
      </article>`).join("") || `<div class="card">No NGOs match your search.</div>`;
    document.querySelectorAll("[data-follow]").forEach((b) => b.addEventListener("click", async () => {
      const name = b.dataset.follow;
      follows = follows.includes(name) ? follows.filter((x) => x !== name) : [...follows, name];
      store.set("follows", follows); renderNgos(); renderStats();
      if (sb && user) {
        const { data } = await sb.from("ngos").select("id").eq("name", name).single();
        if (data) follows.includes(name)
          ? await sb.from("ngo_follows").insert({ user_id: user.id, ngo_id: data.id })
          : await sb.from("ngo_follows").delete().match({ user_id: user.id, ngo_id: data.id });
      }
    }));
  }
  $("ngoSearch").addEventListener("input", renderNgos);

  // ---------- Profile ----------
  function renderStats() {
    $("profileStats").innerHTML =
      `<span><b>${posts.length}</b>posts</span><span><b>${events.length}</b>events</span><span><b>${follows.length}</b>NGOs followed</span>`;
  }
  $("profileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    profile = { name: $("profileName").value.trim(), city: $("profileCity").value.trim(), bio: $("profileBio").value.trim() };
    store.set("profile", profile);
    if (sb && user) await sb.from("profiles").upsert({ id: user.id, name: profile.name, city: profile.city, bio: profile.bio });
    alert("Profile saved with love.");
  });
  $("profileName").value = profile.name || ""; $("profileCity").value = profile.city || ""; $("profileBio").value = profile.bio || "";

  function renderAll() { renderFeed(); renderEvents(); renderNgos(); renderStats(); refreshAuthBtn(); }

  (async function init() {
    if (sb) {
      const { data } = await sb.auth.getSession();
      user = data.session?.user || null;
      sb.auth.onAuthStateChange((_e, session) => { user = session?.user || null; refreshAuthBtn(); });
      await loadRemote();
    } else renderAll();
  })();
})();
