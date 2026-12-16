# Pen-Study — Web App

A standalone penetration testing study platform — library, labs, OWASP
Top 10 and a certificate quiz with an earned study streak.

**This is the web-app version: just open it in a browser.** No Bun, no
server, no install, no terminal. It is a static site, so it runs from
any static host — for example GitHub Pages — or by opening the built
page. It is a separate project from the Bun/server version of
Pen-Study, which lives in its own repository/folder and is untouched
by this one.

## How to open it

**Easiest — GitHub Pages (once published):** enable Pages for this
repository (Settings → Pages → Deploy from a branch, branch `main`,
folder `/docs` or root after copying `dist/`), then open the site
URL. No install of any kind.

**From a built copy on your computer:** build it once (see below),
then open `dist/index.html` in any browser, or serve the `dist/`
folder with any static server, e.g. `python3 -m http.server` inside
`dist/`.

## How it is built (for developers only)

The reader needs none of this — it is only for building the static
files:

- **Client:** React 19 + TypeScript, Tailwind CSS, built with Vite.
  Entry: `src/App.tsx` (`vite.config.ts`, `base: "./"` so the built
  page works from any path, including GitHub Pages project sites).
- **Fonts:** Manrope + JetBrains Mono (both SIL Open Font License),
  self-hosted and embedded in `src/theme.css` — the page makes no
  external requests at all, not even to Google Fonts.
- **No server.** Progress is stored in the browser's localStorage
  (`src/store.ts`); there is no API and no database file.

```bash
npm install
npm run dev      # develop: http://localhost:5173
npm run build    # production build into dist/
npm run typecheck
```

## The streak is earned, never tapped

There is deliberately no "mark done" button. A day counts only when
you finish a full 5-question quiz round, or pass that day's
one-attempt earn check. A wrong answer locks the check for the day —
you can still earn the day by finishing a full quiz round.

- Earned days, quiz attempts and earn-check attempts are saved in
  this browser's localStorage (`pen-study.progress.v1`), so the streak
  survives reloads and builds up over weeks.
- A day can only be earned on the day itself (today, or yesterday
  for the just-after-midnight edge) — past and future dates are
  refused, so a streak can't be back- or forward-dated.
- **Trade-offs vs the server version:** progress lives in this
  browser only — it doesn't travel to another device, and clearing
  browser data starts the streak over. And because there is no server
  to grade against, the earn-check answers live in the client bundle.
  The one-attempt lock is still enforced by the stored attempt, so it
  survives a reload — but a determined user could clear their own
  storage. If you need tamper-proof grading and cross-device
  progress, use the Bun/server version of Pen-Study instead.

## This copy is a generic example — no personal data

This repository is a clean, generic version prepared for sharing. It
contains **no personal data whatsoever**:

- No names, email addresses, locations, or other identifiers.
- The shift rota is a small **fictional example** (January–February
  2030, 4-day blocks, day/night pairs). Replace it with your own
  schedule in `src/data.ts` (`ROTA`).
- The study times in the Today tab are generic example wordings, not
  anyone's real shift times. Set your own in `src/data.ts`
  (`taskFor`) and in the Today tab footer in `src/App.tsx`.
- Quiz progress starts at zero. The example quiz rounds (the Daily
  round, Quiz v23 and Practice Rounds 24–27) are example questions
  only — no scores and no personal quiz history.
- No database is included and none is created: there is no server.

## What's inside

- **Today** — today's task for the rota day (deep session on off
  days, a 10-minute touch on shift days), the streak with a progress
  ring, the last 14 days, and what's next.
- **Library** — 36 searchable reference entries: methodology, OWASP,
  payloads, recon, tools, Linux, with copy buttons on every command
  and a lab link on every card.
- **Labs** — a 6-step start-here route and 11 honestly labelled
  platforms, plus a lab map per topic.
- **Certificate Quiz** — a Daily round with five fresh questions
  every day (one per course, drawn from a 150-question bank — 30 per
  course, no repeats for 30 days), plus Quiz v23 and Practice Rounds
  24–27, five scenario questions each, one per course (Courses 1–5),
  one question at a time, with **Hint** and **I don't know** buttons
  only.
- **Methodology** — OSSTMM / PTES, six phases, plus seven public
  frameworks (NIST SP 800-115, MITRE ATT&CK, OWASP WSTG, OWASP ASVS,
  OWASP MASTG + MASVS, ISSAF, PCI DSS Penetration Testing Guidance).
- **OWASP Top 10** — the 2021 list with a test focus and a lab per
  row.
- **Command Shelf** — 10 essential Kali / Debian commands.
- **Linux Tools** — 72 well-known Linux tools in 7 categories, each
  with plain-words explanations, basic commands and one example.
- **Ports** — 14 ports worth knowing cold, with the lab per port.
- **Pre-flight Checklist** — 9 items before the first packet.
- **Sources** — the 13 primary sources this library summarises.

## Customise it

- **Your rota:** edit `ROTA` in `src/data.ts` — each entry is
  `[start-date, "D" | "N", days]`. The Today tab derives the day's
  task from it.
- **Your study times:** edit `taskFor()` in `src/data.ts` and the
  rhythm footer in the Today tab in `src/App.tsx`.
- **Your content:** library entries, OWASP rows, commands, labs, and
  quiz rounds all live in `src/data.ts` and `src/content.ts`.

## Scope reminder

Only ever test systems you own or have explicit written permission to
test. Every command in the library uses placeholder targets — swap in
your in-scope lab or engagement target.

## Verified

Verified 2026-12-07 with Node 24 / Vite 7: `npm run typecheck`
passes, `npm run build` succeeds, the built page serves over HTTP
with all assets loading, and in a DOM harness a full 5-question quiz
round earns the day, the earned day and the streak survive a reload,
a failed earn check locks for the day (and a quiz round still earns
it), a passed earn check earns the day, and past/future dates are
refused for both earn paths.
