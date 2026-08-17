---
stepsCompleted: ['step-01-preflight', 'step-02-select-framework']
lastStep: 'step-02-select-framework'
lastSaved: '2026-08-17'
---

# Framework Setup Progress

## Step 1: Preflight Checks

**Detected stack:** `frontend` (explicit override — see below)

**Prerequisites:**
- ✅ `package.json` exists at project root (`automation/package.json`, freshly created via `npm init -y`)
- ✅ No existing E2E framework config (`playwright.config.*` / `cypress.config.*` / `cypress.json`) present

**Project context:**
- This is a **standalone, greenfield Playwright E2E project** — it does not wrap or live inside the application's own source tree.
- **System under test:** the deployed production/staging app at **https://quickchessforyou.com/** (a public URL — no local dev server is booted or required for these tests).
- **Reference-only code** (read for understanding routes, component structure, and API shapes — never run, built, or modified as part of this workflow):
  - `../Qcfy-FrontEnd` — React 19 + Vite SPA, React Router 7, Socket.IO client. Route map lives in `src/App.jsx`: public landing (`/`, login is a modal on home, `/gallery`), protected student area (`/Dashboard`, `/puzzles`, `/play`, `/learn`, `/competition/:id/*`, `/exam/:id/*`, `/event/:id/*`, `/profile`, `/settings`), and a protected `/admin/*` area (categories, puzzles, competitions, events, quizzes, exams, quotes, students, reports).
  - `../Qcfy-BackEnd` — Express 5 + Socket.IO 4 + MongoDB/Mongoose API (`/api/user`, `/api/admin`, `/api/puzzle`, `/api/competition`, `/api/live-competition`, `/api/exam`, `/api/event`, `/api/live-event`, etc.), JWT auth, three socket-handler sets (competitions, events, exams).
- No conflicting/pre-existing frontend or backend test framework found in either reference repo (not that it matters here — we are not modifying them).
- No architecture/tech-spec docs found; context above was derived directly from reading the reference source (`index.js`, `App.jsx`, route/controller/model naming).

**Framework already installed?** No — clean slate.

**Auth requirement note for later steps:** the student area and admin area both sit behind login (JWT-based, per `ProtectedRoute` components), so the test framework will need authenticated-state fixtures (likely via `storageState`) for anything past the public landing page.

## Step 2: Framework Selection

**Selected:** Playwright (TypeScript)

**Rationale:**
- Detected stack is `frontend` (browser-based E2E against a deployed React SPA) — Playwright is the default for this case.
- The app is real-time/Socket.IO-driven (live competitions, live events, exam sessions) with heavy API+UI integration (JWT auth, REST calls backing every page) — Playwright's network interception, multi-tab/multi-context support (useful for simulating two players in a live game), and auto-waiting suit this better than Cypress.
- Multi-browser coverage matters for a public consumer site.
- User explicitly requested Playwright.
- No reason found to prefer Cypress (no existing Cypress investment, no component-testing-first priority stated).
