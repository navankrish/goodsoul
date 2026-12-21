# Good Soul ❤️

> 🔒 **Design is frozen — prototype appearance, dark by default.** The site
> always opens in the dark prototype look (device setting ignored); light is
> available only via the theme toggle below the footer tagline, using the
> prototype light tokens — see [DESIGN.md](DESIGN.md). Run
> `node check-design.js` before every push; it must pass. New features reuse
> the existing tokens/components only.

A free social platform for spreading love and emotional connection: inspiring posts,
kindness events (food/medical supplies, medical camps, free online tuition, old-item
giveaways), NGO directory, reactions, comments, follows and help pledges.

**Stack (all free tiers):** static frontend (no build step) + Supabase (database, auth)
+ Vercel (hosting). Until Supabase keys are added, the site runs in **demo mode**
(data saved only in your browser) so you can test every screen.

## 1. Create the Supabase project (free)
1. Go to https://supabase.com → **Start your project** → sign in with GitHub.
2. **New project** → name it `goodsoul`, set a database password (save it somewhere safe),
   choose region **Mumbai (ap-south-1)** → **Create new project**. Wait ~2 minutes.
3. Left sidebar → **SQL Editor** → **New query**.
4. Open `supabase/schema.sql` from this folder, copy everything, paste, click **Run**.
   You should see "Success". This creates all tables, security policies and seed NGOs.
5. Left sidebar → **Project Settings → API**. Copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon public** key
6. Open `config.js` in this folder and replace the two placeholders:
   ```js
   window.GOODSOUL_CONFIG = {
     SUPABASE_URL: "https://abcdefgh.supabase.co",
     SUPABASE_ANON_KEY: "eyJhbGciOi..."
   };
   ```
   The anon key is safe to publish — Row Level Security in the schema protects the data.
7. (Optional) Authentication → Providers → Email: turn **Confirm email** off while testing
   so signups work instantly; turn it back on for public launch.

## 2. Test locally
```bash
cd goodsoul-app
python3 -m http.server 8000
# open http://localhost:8000
```
Sign up, post, react, comment, publish an event, follow an NGO.
Check Supabase → **Table Editor** to see rows appearing.

## 3. Deploy to Vercel (free)
Option A — GitHub (recommended, auto-deploys on every push):
1. Create a public GitHub repo named `goodsoul` and push this folder to it.
2. Go to https://vercel.com → sign in with GitHub → **Add New → Project**.
3. Import the `goodsoul` repo. Framework preset: **Other**. No build command, no output
   directory needed (static site). Click **Deploy**.
4. You get a free URL like `https://goodsoul.vercel.app` — share it for testing.

Option B — drag & drop: https://vercel.com/new → drag this folder onto the page → Deploy.

After deploying, in Supabase → **Authentication → URL Configuration**, set
**Site URL** to your Vercel URL so confirmation emails link back correctly.

## 4. Connect your domain later
1. Buy the domain (e.g. `goodsoul.love` / `joingoodsoul.in`).
2. Vercel → your project → **Settings → Domains → Add** → enter the domain.
3. Vercel shows DNS records; add them at your registrar (usually an `A` record
   `76.76.21.21` and/or `CNAME` to `cname.vercel-dns.com`). HTTPS is automatic.
4. Update Supabase Site URL to the new domain.

## Files
- `index.html`, `styles.css`, `app.js` — the whole app (feed, events, NGOs, profile, auth)
- `config.js` — your Supabase URL + anon key (edit this)
- `supabase/schema.sql` — database tables, RLS policies, seed NGOs
- `vercel.json` — Vercel static hosting headers

## Free-tier limits to know
- Supabase free: 500 MB database, 50k monthly active users; project pauses after
  ~1 week of no activity (one click to restore) — fine for testing.
- Vercel free (Hobby): generous bandwidth for a testing/community site; non-commercial use.

## Next steps when ready
Photo uploads via Supabase Storage, NGO verification workflow, moderation/report button,
notifications, and a custom domain.
