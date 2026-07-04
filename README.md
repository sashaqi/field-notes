# Field Notes

Turn a daily observation into a tagged insight card. Type something like:

> I can play games for hours without getting distracted, but I can't study for more than 20 minutes.

...and it's distilled into a one-line principle, tagged by life aspect, and linked to any past cards that share the same underlying mechanism. Once you've filed a few cards, "Run Weekly Digest" looks across your whole deck for patterns you haven't consciously noticed.

## Stack

- **Frontend:** React + Vite
- **API proxy:** Vercel serverless functions (`/api/extract`, `/api/digest`) — these hold your Anthropic API key server-side, since it can't safely live in the browser
- **Data:** Supabase (Postgres + Auth), with row-level security so each person only ever sees their own cards
- **Auth:** Supabase magic-link email sign-in

## 1. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run everything in `supabase/schema.sql`. This creates the `cards` and `digests` tables and locks them down with row-level security (a user can only read/write their own rows).
3. In **Authentication → Providers**, make sure Email is enabled (it is by default). Magic-link sign-in needs no extra config for local testing.
4. Grab your project's **URL** and **anon public key** from **Project Settings → API**.

## 2. Configure environment variables

```bash
cp .env.example .env
```

Fill in:
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` — from Supabase (step 1.4). These are safe to expose in the browser; row-level security is what actually protects the data, not secrecy of this key.
- `ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com). **Never** prefix this with `VITE_` or it'll be bundled into the client and exposed to every visitor.

## 3. Run locally

The frontend and the API functions run in two different places, so local dev needs the Vercel CLI to emulate both together:

```bash
npm install
npm install -g vercel   # one-time
vercel dev
```

`vercel dev` serves the Vite app and the `/api/*` functions from the same origin. If you'd rather run just the frontend against already-deployed API functions, `npm run dev` works too — point `vite.config.js`'s proxy at your deployed URL instead of localhost.

## 4. Deploy

1. Push this repo to GitHub.
2. Import it in the [Vercel dashboard](https://vercel.com/new) — it auto-detects Vite for the frontend and the `api/` folder for serverless functions.
3. In the Vercel project's **Settings → Environment Variables**, add all three variables from `.env` (yes, including the `VITE_` ones — Vite needs them at build time).
4. Deploy. Vercel builds the frontend and provisions `/api/extract` and `/api/digest` automatically.

That's it — you'll have a live URL with working auth, persistence, and Claude-powered extraction.

## 5. Turning it into a mobile app

The web app and its logic (card schema, prompts, Supabase queries) don't need to change. The two common paths from here:

- **Capacitor** — wraps this exact web build in a native shell for iOS/Android, so you ship almost this repo as-is.
- **Expo/React Native** — a fuller rewrite of the UI in React Native, reusing the Supabase client, the `/api` functions, and the prompts, but rebuilding the components natively. More work, but better native feel (haptics, native nav, etc).

Either way, keep the API key server-side in the same `/api` functions — nothing about the mobile wrapper changes that requirement.

## Project structure

```
├── api/
│   ├── extract.js       # POST { text } → one insight card (JSON)
│   └── digest.js        # POST { cards } → cross-card meta-patterns (JSON)
├── src/
│   ├── App.jsx           # main app: input, deck, digest controls
│   ├── AuthGate.jsx       # magic-link sign-in, gates App
│   ├── supabaseClient.js
│   ├── constants.js       # shared tag taxonomy
│   └── components/
│       ├── IndexCard.jsx
│       ├── DigestCard.jsx
│       ├── Stamp.jsx
│       └── ConfidenceDot.jsx
├── supabase/schema.sql
└── .env.example
```

## Extending the tag taxonomy

`TAGS` is duplicated in `src/constants.js`, `api/extract.js`, and `api/digest.js` on purpose — each API function is deployed and bundled independently by Vercel, so it needs its own copy rather than importing across the `api`/`src` boundary. If you add or rename a tag, update it in all three places.
