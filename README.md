# Twelve

A 365-day planner for 2027: goals, habits and check-ins.

**Live:** https://twelve-gray.vercel.app/

![Twelve](screenshot.png)

## What it does

- Twelve months, each broken into weeks, with a plan per goal
- Habits with a daily check-in and a year heat map
- Progress rings, stats and a share sheet for a week or the year
- Settings for theme and data, export and import included
- React + Vite + Tailwind, TypeScript

## Run

```
npm install
npm run dev
```

`npm run build` writes `dist/`, which is what gets deployed.

## Deploy

Vercel, or any static host, after a build:

```
npm run build
```

## Data

- Data is in `localStorage` in the browser.
- Plan generation calls Gemini. Without a key the app still runs; set `VITE_GEMINI_API_KEY` in a `.env` file (see `.env.example`) to turn generation on. For a public deployment, proxy the call through a server so the key is not in the browser: `server/worker.example.js` is a ready Cloudflare Worker for that.
- The live deployment at twelve-gray.vercel.app asks you to sign in; this source stores everything in the browser and has no sign-in. The live app is a later build.

## Keys

- No keys are included. `VITE_GEMINI_API_KEY` is yours to add, and `.env` is gitignored.

## License

No license file is included yet. Ask the owner before you redistribute it.
