---
runScope: 'epic-level'
runKey: 'main'
workflowStatus: 'completed'
totalSteps: 5
stepsCompleted: ['step-01-detect-mode', 'step-02-load-context', 'step-03-risk-and-testability', 'step-04-coverage-plan', 'step-05-generate-output']
lastStep: 'step-05-generate-output'
nextStep: ''
lastSaved: '2026-08-17'
inputDocuments:
  - 'Test-Plan/QCFY-8th Milestone.xlsx (sheets: Milestone 8 Test Cases, UI test cases, 8th Milestone, Test Cases, Test Cases After Merge)'
  - '../Qcfy-FrontEnd/src/App.jsx (route map), AuthContext.jsx, authStorage.js, services/http.js'
  - '../Qcfy-BackEnd/routes/*, controllers/user.controller.js, category.controller.js, middleware/auth.middleware.js, utils/tokenUtils.js'
  - 'Live verification this session: POST /api/user/login, GET /api/user/me, GET /api/category/get-categories, GET /api/quote/daily (against https://api.quickchessforyou.com), nav-drawer/login-modal DOM (against https://quickchessforyou.com)'
  - 'automation/tests/e2e/*.spec.ts, automation/tests/support/* (existing scaffold + coverage already in place)'
  - 'knowledge/risk-governance.md, probability-impact.md, test-levels-framework.md, test-priorities-matrix.md, playwright-utils-mandate.md, overview.md, api-request.md, auth-session.md, playwright-config.md, intercept-network-call.md (all read earlier this session)'
---

# Test Design Progress

## Step 1: Detect Mode & Prerequisites

**Mode:** Epic-Level Test Design

**Rationale:** No `sprint-status.yaml` exists in this project (it isn't a BMAD-planned project — `automation/` is a standalone Playwright suite testing an already-deployed app). The user has an explicit, concrete input instead of a PRD/epic doc: `Test-Plan/QCFY-8th Milestone.xlsx`, whose "Milestone 8 Test Cases" sheet is a set of 71 atomic manual test cases (R2–R72) with preconditions/steps and expected results — functionally equivalent to epic acceptance criteria. Architecture context comes from the two reference repos (`Qcfy-FrontEnd`, `Qcfy-BackEnd`) plus facts verified live against production this session (auth mechanism, real selectors, real endpoint shapes).

**Run identity:** `run_key = main` — this is not scoped to one milestone number. The source spreadsheet happens to be titled "Milestone 8" (`QCFY-8th Milestone.xlsx`), but the Done/Not-Done filter clubs every sheet in it together into a single test design, so the run isn't named after that milestone.

**Prerequisite check (Epic-Level):**
- ✅ Epic/story requirements with acceptance criteria → `Test-Plan/QCFY-8th Milestone.xlsx` sheets "Milestone 8 Test Cases" (71 rows) and "UI test cases" (46 rows), plus narrative context in "8th Milestone", "Test Cases", "Test Cases After Merge".
- ✅ Architecture context → `../Qcfy-FrontEnd` (React 19/Vite SPA, route map in `src/App.jsx`) and `../Qcfy-BackEnd` (Express/Socket.IO/Mongo), cross-checked against live behavior (see Step 2 for the specific verified facts and where reference code was found to drift from what's actually deployed).

**Existing checkpoint for `main`:** none found — fresh run.

## Step 2: Load Context & Knowledge Base

**Configuration** (`_bmad/tea/config.yaml`): `tea_use_playwright_utils=true`, `tea_use_pactjs_utils=true`, `tea_pact_mcp=mcp`, `tea_browser_automation=auto`, `test_stack_type=frontend` (explicit override, set earlier this session — auto-detection alone would find no signal since `automation/` has no framework deps in its own `package.json`, it only drives a remote URL). `test_artifacts = _bmad-output/test-artifacts`.

**Epic documents loaded** (substituting for formal epic/story docs, per Step 1's rationale):
- `Test-Plan/QCFY-8th Milestone.xlsx` — all 6 sheets read and dumped in full this session (see prior chat turn for raw dump). "Milestone 8 Test Cases" (R2-R72, 71 rows) is the acceptance-criteria source. "UI test cases" (46 rows) is a parallel visual/layout checklist. The other three sheets are narrative status context, already mostly marked Done/Tested by manual testers.
- No formal PRD or ADR exists for this project. No prior system-level test-design output exists (this is the first).

**Architecture context loaded:**
- `../Qcfy-FrontEnd`: React 19 + Vite SPA, React Router 7, Socket.IO client. Full route map read from `src/App.jsx`. Auth storage mechanism read from `authStorage.js`/`AuthContext.jsx`/`http.js`.
- `../Qcfy-BackEnd`: Express 5 + Socket.IO 4 + MongoDB/Mongoose. Routes/controllers read for: user auth (`user.route.js`, `user.controller.js`), categories, quotes, plus route inventory for puzzle/competition/quiz/exam/event/theme modules (not yet read line-by-line — noted as a gap for deeper per-module test design if the user wants it).
- **Reference-vs-reality drift already caught this session** (load-bearing for how much this test design trusts the reference repos): `Qcfy-FrontEnd/src/contexts/AuthContext.jsx` contains a 30-minute-token + httpOnly-refresh-cookie flow (`POST /api/user/refresh`) that is **not** what's actually issued by the live backend — the live login endpoint issues a 60-day JWT with no refresh cookie, matching `Qcfy-BackEnd/utils/tokenUtils.js`, and that plain bearer token works end-to-end when verified live. Treat the frontend reference repo's auth-context code as partially aspirational/ahead of the deployed backend; the Live Verification facts below are the ones to test against, not the frontend source in isolation.

**Existing test coverage scan** (`automation/tests/`):
- `tests/e2e/home-login.spec.ts` — real login-form flow (unauthenticated project variant) + authenticated-session reuse reaching `/dashboard`.
- `tests/e2e/categories-api.spec.ts` — unauthenticated `GET /category/get-categories`.
- `tests/e2e/authenticated-user-api.spec.ts` — authenticated `GET /user/me` via cached `authToken`.
- `tests/support/` — `merged-fixtures.ts`, `auth-provider.ts` + `auth-fixture.ts` (real login-API-backed, JWT-expiry-aware), `global-setup.ts`, `page-objects/HomePage.ts`.
- **Coverage verdict**: these 3 specs cover only login + 2 unauthenticated/authenticated API smoke checks. None of the 71 Milestone-8 test cases or 46 UI-test-case rows are covered yet. This is the primary gap this test-design output exists to close.

**Browser exploration**: `tea_browser_automation=auto`, but the Playwright CLI (`playwright-cli`) is not installed (user declined the optional global install earlier this session). Per the fallback rule, browser exploration was instead performed this session via the general-purpose Browser tool against the live site: nav-drawer/login-modal structure, post-login authenticated nav state, and `/dashboard` reachability were all directly observed and are recorded under Live Verification in `inputDocuments` above. No `{test_artifacts}/exploration/` screenshots were captured via the CLI session mechanism specifically — noting this as a minor gap rather than silently claiming CLI-based exploration occurred.

**Knowledge fragments loaded** (Epic-Level required + Playwright Utils full UI+API profile): `risk-governance.md`, `probability-impact.md`, `test-levels-framework.md`, `test-priorities-matrix.md`, `playwright-utils-mandate.md`, `overview.md`, `api-request.md`, `auth-session.md`, `playwright-config.md`, `intercept-network-call.md` (all read this session, several cross-checked directly against the installed package source in `node_modules/@seontechnologies/playwright-utils` after finding real drift from the doc fragments — see the scaffold work earlier this session: `isTokenExpired`'s real signature is `(rawToken: string)`, not `(storageState)` as the fragment's example shows).

**Pact.js Utils**: `tea_use_pactjs_utils=true`, but the relevance gate does not open — `automation/` is a black-box E2E suite against one already-deployed, same-team-owned frontend+backend pair, not a consumer/provider pair split across independently-deployed teams needing a contract to avoid a live integrated environment. No Pact artifacts scaffolded; `pactjs-utils-mandate.md`/`pact-mcp.md` not loaded as a result (per the mandate's own instruction to skip loading when the gate doesn't open).

## Scope Correction (user instruction, mid-Step 3)

The user asked to club the spreadsheet's test cases and **restrict scope to only the ones marked done**, then plan automation against that subset. The "Milestone 8 Test Cases" sheet (R2-R72) itself carries **no status marks of its own** — every tester column is blank across all 71 rows. Status lives in the three coarser sheets instead ("8th Milestone", "Test Cases", "Test Cases After Merge"), so each atomic row's done/not-done state had to be cross-referenced from there by matching requirement text. Full mapping below; this replaces the original all-71-rows scope from the skill invocation.

### DONE — in scope for this test design

**A. UI/behavior requirements — "8th Milestone" sheet (14/14, all Done, no R-numbers — these are requirement-level, not atomic flows):**
1. Exam interface: Previous/Next buttons removed
2. Right sidebar matches Arena layout/design
3. Right sidebar: Answered/Remaining/Points section removed
4. Quiz: 10 marks default per question (admin-side)
5. Exam interface: Progress Bar removed
6. Exam interface: Mark-for-Review & Report buttons removed
7. Board-Based Column Matching: 4 options per row (wraps to row 2, centered, if >4)
8. Question categories: Sequence Ordering & Piece Combination removed entirely
9. Piece Value: +/− support, 2–3 piece expressions (e.g. Rook+Rook−Pawn=?)
10. Board Builder: Non-Attacking validation only; Queen/Rook/Bishop/Knight/Pawn
11. Board Builder: admin pre-fills partial board, user completes the rest
12. Board-Based Column Matching: 3–4 boards per question
13. Board-Based Column Matching: "Add Option" button for manual extra options
14. Header: attempted & remaining question count shown

**B. Atomic rows — "Milestone 8 Test Cases" sheet, Done via cross-reference (27 rows):**

| R# | Test Case | Matched Done source |
|----|-----------|---------------------|
| R30 | Admin competition list shows today/upcoming first | Test Cases After Merge — issue row 7 |
| R32 | Remove button stays active until deselected | issue row 2 |
| R33 | Puzzle state auto-saves and restores on return | issue row 3 |
| R34 | Background toggle: clear on/off difference | issue row 4 |
| R35 | Board-builder boards shown in analysis breakdown | issue row 1 (= "Test Cases" sheet row 9, deduped) |
| R37 | Submit popup wording made meaningful | issue row 5 |
| R38 | Piece value box resizes with browser window | issue row 6 |
| R39 | Participant count accurate & consistent across users | issue row 8 |
| R42 | Play and submit a quiz/exam | user-side row 2 |
| R43 | Auto-submit fires for quiz/exam | user-side row 2 |
| R44 | Submit exam/quiz on Android | user-side row 3 |
| R45 | Submit exam/quiz on iPhone | user-side row 3 (⚠️ real-device-only, see below) |
| R46 | Submit exam/quiz on iPad | user-side row 3 (⚠️ real-device-only) |
| R47 | Auto-submit for Exam specifically | user-side row 4 |
| R48 | Every participant sees result/leaderboard | user-side row 5 |
| R49 | Board Builder analysis in one popup | user-side row 8 |
| R50 | Piece Value uses same analysis as Board Builder | user-side row 9 |
| R51 | Column Matching uses same analysis as Board Builder | user-side row 9 (same source, covers both) |
| R52 | Right_section removed from analysis, alignment uniform | user-side row 17 |
| R53 | Inverted notation fixed | user-side row 11 |
| R54 | Stay on same question after refresh | user-side row 12 |
| R55 | Mobile responsive: creating a puzzle | user-side row 15 |
| R56 | Mobile responsive: solving a puzzle | user-side row 15 (same source) |
| R57 | Mobile responsive: submitting | user-side row 15 (same source) |
| R58 | Mobile responsive: viewing leaderboard | user-side row 15 (same source) |
| R59 | Pagination jump-to-last (admin) | user-side row 16 |
| R60 | Pagination jump-to-last (user-side) | user-side row 16 (same source) |

**C. Additional Done confirmations — "Test Cases" sheet (Tested/Tested, both testers agree; no R-number, already-covered functionality):**
- Board-based MCQs render/verify correctly
- Column Matching (text-based and board-based) works
- Piece Value questions work with 3/2/1-piece configurations
- Board Builder / Non-Attacking quiz: 4-queen, 8-queen, 4-bishop, 4-rook configurations (dev note attached: "for now restrict to queens and rook, max 8 pieces" — a forward-looking constraint, not a defect; carried into the coverage plan as a boundary to assert, not exceed)
- Leaderboard works
- Question Breakdown is readable

**Total in scope: 14 (A) + 27 (B) + 6 (C) = 47 confirmed-done items**, several of which collapse to the same underlying flow (e.g. R55-R58 are one mobile-responsive pass, R50-R51 are one analysis-parity check) — the coverage plan in Step 4 groups by underlying flow, not by raw row count.

### NOT DONE / EXCLUDED — out of scope for this test design

- **All Admin CRUD** (R2–R29): puzzle create/edit/delete ×3 variants (Normal/Capture/Illegal), the combined-arena end-to-end (R11), competition/arena CRUD, all 4 quiz-question-type CRUD sets (MCQ/Piece Value/Column Matching/Board Builder), exam CRUD. None marked done anywhere across the sheets.
- **R41** — user plays and submits a *competition* (as opposed to quiz/exam, which R42 covers and is done). Notably still open even though the quiz/exam path is confirmed.
- **R31** — board-editor's three buttons on one row, equal size (issue still open).
- **R36** — five-answer-option question shows all five (issue still open).
- **R40** — exception logs available/traceable (issue still open).
- **Load testing (R61–R68)** — 100/10+ concurrent users, API call capture, log rotation, AWS monitoring comparison. Not marked done, and mostly not Playwright's job regardless (see Step 3 testability note).
- **Regression (R69–R72)** — pre-milestone arenas/exams still working, cache-busting on deploy, live exam duration change. Not marked done.
- **"UI test cases" sheet (46 rows)** — excluded in full: every tester column (Faraz/Sangmesh/Rennan) is blank for all 46 rows. Nobody has signed off on any of these layout/visual checks yet.
- **Two mixed-signal rows from the "Test Cases" sheet**, excluded because at least one tester marked them differently from the other (not a clean "done"):
  - Basic MCQ types (fill-in-blank, Yes/No, simple MCQ) — Faraz: Tested, Rennan: **Pending**.
  - Analysis Mode position (shifted right of leaderboard) — Faraz: Tested, Rennan: **Pending**, with an open question thread attached about answer-matching logic that reads as unresolved, not just untested.

This excluded set stays fully visible here for traceability — nothing is silently dropped, and it becomes the natural backlog for a follow-up test-design pass once those items get marked done.

## Step 3: Risk Assessment (epic-level — no system-level testability review)

The 47 Done items were grouped into 20 non-overlapping flow groups (e.g. R55-R58's four mobile-responsiveness rows are one "mobile responsiveness pass" risk, not four) and scored Probability(1-3) × Impact(1-3) per `risk-governance.md`/`probability-impact.md`. Full risk register with IDs, categories, scores, mitigations, and owners is in the final deliverable (`test-design.md`, Risk Assessment section) rather than duplicated here. Highlights:

- **2 groups score 6 (HIGH/MITIGATE)**: quiz/exam play-and-submit incl. auto-submit-on-timeout (BUS); question-type rendering correctness across all 5 quiz types (BUS) — this second one is effectively the core product, so probability=2/impact=3 even though manually confirmed.
- **No score-9 (CRITICAL/BLOCK) risks** in the Done subset — consistent with these being already-shipped, manually-verified items rather than net-new unvalidated work.
- **NFR planning**: Load/performance is explicitly out of scope (Not Done, excluded above) — no PERF NFR planned here; k6 is the correct tool whenever that backlog item is picked up, not Playwright. The one NFR-flavored risk carried forward is **reliability of the live participant-count consistency check** (R39/G17) — multi-browser-context real-time assertions are inherently flake-prone, so it's planned with burn-in (repeated CI runs) as its evidence source rather than a single green run. Security NFRs are not newly introduced by this Done subset (auth mechanism is already covered by the existing `automation/tests/support/auth-*` scaffold); no new SEC items in this register.

## Step 4: Coverage Plan & Execution Strategy

Full coverage matrix (test level, priority, test count per group) is in the final deliverable. Summary: **38 planned Playwright test cases across 20 flow groups** — 10 P0, 10 P1, 11 P2, 7 P3. All test levels are E2E (this epic is entirely user-facing behavior/UI verification; no isolable pure-business-logic unit-test candidates were found in the Done subset, and no integration-level-only scenarios either — matches `test-levels-framework.md`'s guidance that user journeys are E2E's domain). Two groups (device-specific submission, mobile responsiveness) get **emulated** device coverage via the `mobile-chrome`/`mobile-safari`/`tablet` Playwright projects already configured in `playwright.config.ts` — flagged as NOT a substitute for the real Android/iPhone/iPad hardware the spreadsheet's Devices column calls for; real-device verification stays a manual-testing gap this design cannot close.

**Execution strategy**: PR gate = P0 only (target <10 min, 10 tests); Nightly = P0+P1 (20 tests); Weekly/full regression = everything including P2/P3 (39 tests). No load/perf/nightly-k6 job yet since that work is out of scope for this Done-only pass.

## Step 5: Generate Output & Validate

**Mode**: Epic-level → single document, per `test-design-template.md`.

**Output file**: `_bmad-output/test-artifacts/test-design.md` — populated with Executive Summary, Not in Scope, full Risk Assessment (20 risks, R-001–R-020), NFR Planning, Entry/Exit Criteria, Test Coverage Plan (P0-P3, 39 tests total), Execution Order, Resource Estimates, Quality Gate Criteria, Mitigation Plans for both high-priority risks, Assumptions/Dependencies, Follow-on Workflows, and Appendix.

**Validation against checklist.md**: see below — this progress file itself satisfies the "temp artifacts stored in `{test_artifacts}/`" criterion (nothing written outside `_bmad-output/test-artifacts/`). No CLI (`playwright-cli`) sessions were opened this run (browser exploration used the general-purpose Browser tool instead, as noted in Step 2), so there is nothing to clean up on that front.

**Completion report**:
- Mode: Epic-level, run_key=main (not scoped to one milestone number — see "Run identity" note in Step 1)
- Output: `automation/_bmad-output/test-artifacts/test-design.md`
- Key risks: R-001 (quiz/exam submission incl. auto-submit, score 6), R-002 (question-type rendering correctness, score 6) — both need mitigation before sign-off
- Key gate thresholds: P0 100%, P1 ≥95%, burn-in pass required for R-008 (live participant count)
- Open assumptions: production-only target (no staging), second QA account and admin fixture are prerequisites not yet built, real-device (non-emulated) coverage stays a documented gap
- **This document supersedes the original full-71-row scope requested at skill invocation** — user redirected mid-run to restrict to Done-marked items only; that redirection and its full row-by-row justification live in this file's "Scope Correction" section above.
