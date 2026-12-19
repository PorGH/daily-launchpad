# Daily Launchpad

A personal one-screen, phone-first daily planner (PWA) for one user.

## Who it's for
A vet nursing student in Bangkok: co-op shifts at an animal hospital (starting before 8am), a part-time job, and side projects (Threads, YouTube, Amazon KDP). They have ADHD and get overwhelmed by setup and re-checking. They're a beginner programmer: explain things in simple words and plan before you code.

## What the app does
- **Today**: date + today's fixed blocks, taken from the weekly schedule in Settings. Tap a block to tick it done.
- **One Thing**: a single box for today's one side-hustle task. Only one, ever.
- **Brain Dump**: type a thought, press Enter. You can remove items one at a time or clear them all (asks first).
- **Settings**: add, rename or delete block types, and set which blocks happen on each weekday (with optional free-text times).
- **New day** (local midnight): ticks reset. If One Thing was marked done it clears; if not, it stays. The brain dump and settings are never touched.

## Rules
- Plain HTML/CSS/JavaScript. No frameworks, build step, accounts, server or new dependencies.
- All data lives in `localStorage` under the key `launchpad` (one JSON object, shape in `defaults()` in `app.js`). Never change that shape without migrating existing data: it is the user's only copy.
- Must keep working offline and stay installable (`manifest.json` + `sw.js`).
- Calm, minimal, dark design; big tap targets (at least 48px); font is Times New Roman.
- Nothing that asks the user to configure things daily. No nagging and no pop-ups beyond "are you sure?" for deletes.
- **When you change any app file, bump `CACHE` in `sw.js`** or the installed iPhone app keeps the old version.

## Files
- `index.html`: both views (home, settings)
- `style.css`
- `app.js`: all logic; `newDay()` is the daily reset
- `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`: PWA
- `test.js`: self-check for the new-day logic. Run with `node test.js`.

## Hosting
Served by GitHub Pages from this repo (public). The user's phone is an iPhone: they install via Safari → Share → Add to Home Screen.
