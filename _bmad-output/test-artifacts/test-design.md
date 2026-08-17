---
workflowStatus: 'completed'
totalSteps: 5
stepsCompleted: ['step-01-detect-mode', 'step-02-load-context', 'step-03-risk-and-testability', 'step-04-coverage-plan', 'step-05-generate-output']
lastStep: 'step-05-generate-output'
nextStep: ''
lastSaved: '2026-08-17'
---

# Test Design: QuickChess4U (Done items only)

**Date:** 2026-08-17
**Author:** Misriniv
**Status:** Draft

---

## Executive Summary

**Scope:** Test design for QuickChess4U, **restricted to the subset of test cases explicitly marked done/tested** across all sheets of `Test-Plan/QCFY-8th Milestone.xlsx` (which happens to be the only test-plan spreadsheet in the project so far — all of it is clubbed into one scope here, not split by milestone). Target under test is the live production app at `https://quickchessforyou.com` / `https://api.quickchessforyou.com/api`, automated via Playwright in `automation/`.

This is a deliberate scope narrowing from the full 71-row + 46-row spreadsheet: items still open (admin CRUD, load testing, regression, three unresolved issues, and the entire unsigned "UI test cases" sheet) are listed under **Not in Scope** below rather than designed against, since they aren't confirmed stable yet.

**Risk Summary:**

- Total risks identified: 20 (one per flow group)
- High-priority risks (≥6): 2
- Critical categories: BUS (core product correctness, quiz/exam submission)

**Coverage Summary:**

- P0 scenarios: 10 tests (~18–24 hours)
- P1 scenarios: 10 tests (~8–14 hours)
- P2/P3 scenarios: 18 tests (~7–12 hours)
- **Total effort**: ~35–50 hours (~1–1.5 weeks, one engineer, including flake-hardening time)

---

## Not in Scope

| Item | Reasoning | Mitigation |
|------|-----------|------------|
| **Admin CRUD** — puzzle create/edit/delete (Normal/Capture/Illegal ×3), combined-arena end-to-end, competition/arena CRUD, quiz-question-type CRUD (MCQ/Piece Value/Column Matching/Board Builder), exam CRUD (R2-R29, R11) | None of these rows are marked done anywhere in the spreadsheet — the underlying admin flows may still be changing | Re-run this test-design workflow once these are marked done; do not automate against a moving target |
| **R41** — user plays and submits a *competition* | Not marked done, even though the parallel quiz/exam path (R42) is | Track separately; likely close to done given the sibling flow is confirmed |
| **R31, R36, R40** — board-editor button layout, five-option question rendering, exception log traceability | Explicitly listed as open issues in "Test Cases After Merge" | Revisit once fixed; R40 (logging) also blocks part of the load-testing NFR evidence plan below |
| **Load testing (R61-R68)** | Not marked done; also not Playwright's job — needs k6/AWS monitoring, not browser automation | Separate NFR-focused engagement using k6, out of this design's tool scope entirely |
| **Regression (R69-R72)** | Not marked done | Candidate for the *next* test-design pass once verified manually |
| **"UI test cases" sheet, all 46 rows** | Every tester column (Faraz/Sangmesh/Rennan) is blank — nobody has signed off on any of these visual/layout checks | Needs manual sign-off first; several overlap conceptually with in-scope E2E assertions above (e.g. Board Builder button layout) and could piggyback once signed off |
| **Basic MCQ types (fill-in-blank/Yes-No/simple MCQ)** and **Analysis Mode position** | Mixed tester signal — Faraz: Tested, Rennan: Pending, with an unresolved question thread on the Analysis Mode row | Excluded per "only club items marked done"; not a confirmed-stable target yet |

---

## Risk Assessment

### High-Priority Risks (Score ≥6)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner | Timeline |
|---------|----------|--------------|-------------|--------|-------|-------------|-------|----------|
| R-001 | BUS | Quiz/exam play-and-submit, including auto-submit when the timer expires (R42/R43/R47) | 2 | 3 | 6 | E2E coverage for both manual submit and timer-expiry auto-submit, on quiz and exam separately | QA | Before next release |
| R-002 | BUS | Quiz question-type rendering correctness across all 5 types (MCQ, Board MCQ, Column Matching text+board, Piece Value, Board Builder) — this is the core product surface | 2 | 3 | 6 | One E2E scenario per question type asserting render + answer-submission + scoring | QA | Before next release |

### Medium-Priority Risks (Score 3-4)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner |
|---------|----------|--------------|-------------|--------|-------|-------------|-------|
| R-003 | BUS | Every participant sees the result/leaderboard after an event ends (R48) | 2 | 2 | 4 | E2E: multi-participant event, assert leaderboard visible from each participant's session | QA |
| R-004 | BUS | Analysis-popup parity across Board Builder / Piece Value / Column Matching (R49/R50/R51) | 2 | 2 | 4 | One E2E scenario per question type, asserting single-popup analysis display | QA |
| R-005 | DATA | Board notation orientation matches side-to-move (R53) | 1 | 3 | 3→ raised to P1 (impact-weighted) | Playwright DOM/visual check of board orientation vs. the question's stated side to move | QA |
| R-006 | TECH/DATA | Quiz state persists across a mid-question browser refresh (R54) | 2 | 2 | 4 | E2E: refresh mid-quiz, assert same question index/answer state retained | QA |
| R-007 | DATA | Puzzle-editor state (place/move/remove) auto-saves and survives leaving/returning (R33) | 2 | 2 | 4 | E2E: perform edits, navigate away, return, assert state restored | QA |
| R-008 | DATA/OPS | Live participant count stays accurate and consistent across every viewer during a live event (R39) | 2 | 2 | 4 | E2E: two browser contexts join the same live event, assert identical counts; run under CI burn-in (repeat ×N) since multi-session real-time checks are inherently flake-prone | QA |

### Low-Priority Risks (Score 1-2)

| Risk ID | Category | Description | Probability | Impact | Score | Action |
|---------|----------|--------------|-------------|--------|-------|--------|
| R-009 | TECH | Cross-device quiz/exam submission — Android/iPhone/iPad (R44-R46) | 2 | 2 | 4 | Emulated coverage only (Playwright device projects); real-hardware gap documented, not closed |
| R-010 | TECH | Mobile-responsive puzzle create/solve/submit/leaderboard (R55-R58) | 2 | 2 | 4 | Emulated viewport coverage via existing `mobile-chrome`/`mobile-safari`/`tablet` projects |
| R-011 | BUS | Admin competition list shows today/upcoming first, matching user dashboard order (R30) | 1 | 2 | 2 | E2E, admin-side (needs an admin auth fixture — not yet built) |
| R-012 | BUS | Board-builder solution shown in analysis breakdown (R35) | 1 | 2 | 2 | E2E assertion on breakdown content |
| R-013 | BUS | Milestone-8 UI cleanup holds (Previous/Next, Progress Bar, Mark-for-Review/Report, Answered/Remaining/Points removed; header shows attempted/remaining count) | 1 | 2 | 2 | Regression-guard: negative assertions the removed elements stay absent, one positive assertion for the header counter |
| R-014 | TECH | Board-editor "Remove" tool stays active until deselected (R32) | 1 | 1 | 1 | E2E, admin-side |
| R-015 | BUS | Right-section removed from analysis screen, layout stays uniform (R52) | 1 | 1 | 1 | Visual/E2E |
| R-016 | TECH | Pagination jump-to-last works, admin and user side (R59/R60) | 1 | 1 | 1 | E2E |
| R-017 | BUS | Background toggle shows a clear visible on/off difference (R34) | 1 | 1 | 1 | Visual/E2E |
| R-018 | BUS | Submit-popup wording is a meaningful sentence (R37) | 1 | 1 | 1 | Text assertion only |
| R-019 | TECH | Piece-value box resizes responsively with the browser window (R38) | 1 | 1 | 1 | Viewport-resize E2E check |
| R-020 | BUS | Question Breakdown is readable post-submission | 1 | 1 | 1 | E2E content-visibility assertion |

### Risk Category Legend

- **TECH**: Technical/Architecture (flaws, integration, scalability)
- **SEC**: Security (access controls, auth, data exposure)
- **PERF**: Performance (SLA violations, degradation, resource limits)
- **DATA**: Data Integrity (loss, corruption, inconsistency)
- **BUS**: Business Impact (UX harm, logic errors, revenue)
- **OPS**: Operations (deployment, config, monitoring)

---

## NFR Planning

**Purpose:** Capture epic-specific NFR thresholds, planned validation, and evidence expected for later `nfr-assess`. This is not a final evidence audit.

| NFR Category | Requirement / Threshold | Risk Link | Planned Validation | Evidence Needed |
|--------------|--------------------------|-----------|----------------------|-------------------|
| Reliability | Live participant count must be identical across every viewer's session, continuously during an event | R-008 | E2E: two Playwright browser contexts joined to the same live event, polled assertion; run repeated (burn-in, e.g. 5×) in CI, not a single pass | Trace/video artifacts per run, burn-in pass rate over N runs |
| Security | N/A — no new auth surface introduced by this Done subset | — | Already covered by the existing `automation/tests/support/auth-provider.ts`/`auth-fixture.ts` scaffold (bearer-JWT login, verified live against production) | Existing `authenticated-user-api.spec.ts` pass/fail |
| Performance | UNKNOWN — no SLO/SLA threshold defined anywhere in the spreadsheet for the Done items | — | Deferred entirely; the spreadsheet's own load-testing rows (R61-R68) are explicitly Not Done/out of scope here and need k6, not Playwright | N/A until the load-testing backlog item is picked up |
| Maintainability | Suite should run in CI, not just locally | — | Planned via the separate `bmad-testarch-ci` workflow (not run yet) | CI pipeline config + green run once that workflow executes |

**Unknown thresholds:** No performance SLO/SLA exists anywhere in the source spreadsheet for the Done items — marked UNKNOWN rather than invented. If/when the load-testing backlog (R61-R68) is picked up, thresholds need to come from the product/eng team before `nfr-assess` can score PERF.

---

## Entry Criteria

- [x] Requirements agreed: the spreadsheet's Done-marked rows, cross-referenced across sheets (see scope-correction note in `test-design-progress.md`)
- [x] Test environment accessible: production app at `https://quickchessforyou.com`, no local dev server needed
- [x] Test data available: real QA account in `automation/.env` (`TEST_USER_EMAIL`/`TEST_USER_PASSWORD`), already verified live
- [x] Feature deployed: these are already-shipped, manually-verified items by definition
- [ ] Admin-side auth fixture (needed for R-011/R-014/admin-side scenarios — does not exist yet in `automation/tests/support/`)
- [ ] A second, disposable test user account for multi-participant scenarios (R-003, R-008) — only one QA account exists today

## Exit Criteria

- [ ] All P0 tests passing
- [ ] All P1 tests passing (or failures triaged with an owner)
- [ ] No open high-priority (≥6) risk unmitigated
- [ ] R-008's live-participant-count check passes its burn-in threshold (not just a single green run)
- [ ] Test coverage agreed as sufficient by whoever owns QA sign-off

---

## Test Coverage Plan

### P0 (Critical) - Run on every commit

**Criteria**: Blocks core journey + High risk (≥6) + No workaround

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
|--------------|------------|-----------|-------------|-------|-------|
| Quiz/exam manual submit + auto-submit on timeout | E2E | R-001 | 4 | QA | 2 flows (quiz, exam) × 2 modes (manual, auto); auto-submit needs a short-duration test fixture, not a real 1hr wait |
| Quiz question-type rendering + submit + scoring | E2E | R-002 | 6 | QA | One per type: MCQ, Board MCQ, Column Matching (text), Column Matching (board), Piece Value, Board Builder |

**Total P0**: 10 tests, ~18–24 hours

### P1 (High) - Run on PR to main

**Criteria**: Important features + Medium risk (3-4) + Common workflows

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
|--------------|------------|-----------|-------------|-------|-------|
| Leaderboard visible to every participant post-event | E2E | R-003 | 2 | QA | Needs 2+ participant sessions; second test account is a prerequisite gap (see Entry Criteria) |
| Analysis-popup parity (3 question types) | E2E | R-004 | 3 | QA | One assertion set per type |
| Board notation orientation matches side-to-move | E2E | R-005 | 1 | QA | Impact-weighted up from score 3 |
| Quiz state persists across refresh | E2E | R-006 | 1 | QA | |
| Puzzle-editor auto-save survives navigation | E2E | R-007 | 2 | QA | Save-on-edit + restore-on-return as two assertions |
| Live participant count consistency | E2E | R-008 | 1 | QA | Multi-context; burn-in in CI (see NFR Planning) |

**Total P1**: 10 tests, ~8–14 hours

### P2 (Medium) - Run nightly/weekly

**Criteria**: Secondary features + Low risk (1-2, impact-adjusted to 4 for device/mobile coverage) + Edge cases

| Requirement | Test Level | Risk Link | Test Count | Owner | Notes |
|--------------|------------|-----------|-------------|-------|-------|
| Cross-device submission (Android/iPhone/iPad, emulated) | E2E | R-009 | 3 | QA | Emulated only — not a substitute for real hardware |
| Mobile-responsive create/solve/submit/leaderboard | E2E | R-010 | 4 | QA | Emulated viewport, same caveat |
| Admin competition list ordering | E2E | R-011 | 1 | QA | Blocked on admin auth fixture |
| Board-builder solution shown in breakdown | E2E | R-012 | 1 | QA | |
| Milestone-8 UI cleanup regression-guard | E2E | R-013 | 2 | QA | Negative assertions (elements absent) + header-counter positive assertion |

**Total P2**: 11 tests, ~4.5–6 hours

### P3 (Low) - Run on-demand

**Criteria**: Nice-to-have + cosmetic + already-low-risk

| Requirement | Test Level | Test Count | Owner | Notes |
|--------------|------------|-------------|-------|-------|
| Board-editor Remove-tool sticky state | E2E | 1 | QA | Admin-side |
| Analysis-screen layout (right_section removed) | E2E | 1 | QA | |
| Pagination jump-to-last (admin + user) | E2E | 2 | QA | |
| Background toggle visible difference | E2E | 1 | QA | |
| Submit-popup wording | E2E | 1 | QA | Text assertion |
| Piece-value box responsive resize | E2E | 1 | QA | |
| Question Breakdown readability | E2E | 1 | QA | |

**Total P3**: 8 tests, ~2 hours

---

## Execution Order

### Smoke Tests (<5 min)

**Purpose**: Fast feedback, catch build-breaking issues

- [ ] User can log in via the real login form (already exists: `home-login.spec.ts`)
- [ ] Public category list loads (already exists: `categories-api.spec.ts`)
- [ ] Authenticated `/user/me` resolves (already exists: `authenticated-user-api.spec.ts`)

**Total**: 3 scenarios (already implemented — this design's P0/P1 work builds on top of them)

### P0 Tests (<10 min target)

**Purpose**: Critical path validation

- [ ] Quiz manual submit / Quiz auto-submit / Exam manual submit / Exam auto-submit (E2E)
- [ ] MCQ / Board MCQ / Column Matching (text) / Column Matching (board) / Piece Value / Board Builder render+submit+score (E2E)

**Total**: 10 scenarios

### P1 Tests (<30 min target)

**Purpose**: Important feature coverage

- [ ] Leaderboard visibility, analysis-popup parity ×3, board-notation orientation, refresh persistence, puzzle auto-save ×2, live participant count (E2E)

**Total**: 10 scenarios

### P2/P3 Tests (<60 min target)

**Purpose**: Full regression coverage

- [ ] Device/mobile emulated coverage, admin ordering, board-builder breakdown, UI cleanup guard, and all P3 cosmetic/layout checks (E2E)

**Total**: 19 scenarios

---

## Resource Estimates

### Test Development Effort

| Priority | Count | Hours/Test | Total Hours | Notes |
|----------|-------|------------|--------------|-------|
| P0 | 10 | 2.0 | 20 | Multi-question-type fixtures, short-duration auto-submit config |
| P1 | 10 | 1.0 | 10 | Multi-session scenarios (leaderboard, participant count) cost more than the average P1 |
| P2 | 11 | 0.5 | 5.5 | Device-emulation projects already configured; mostly assertion-writing |
| P3 | 8 | 0.25 | 2 | Simple visibility/text assertions |
| **Total** | **39** | **-** | **~37.5** | **~1 week, one engineer** (range: 35–50h accounting for flake-hardening) |

### Prerequisites

**Test Data:**
- Second disposable QA user account (multi-participant scenarios: R-003, R-008) — **gap, needs creating**
- Admin credentials/fixture (R-011, R-014, admin-side scenarios) — **gap, not yet in `automation/tests/support/`**
- A short-duration quiz/exam fixture for auto-submit testing (can't wait out a real 1-hour timer per test)

**Tooling:**
- Existing `automation/` Playwright + `@seontechnologies/playwright-utils` scaffold (merged fixtures, auth-session) — already built and verified this session
- `mobile-chrome`/`mobile-safari`/`tablet` Playwright projects — already configured in `playwright.config.ts`

**Environment:**
- Production app only (`https://quickchessforyou.com` / `https://api.quickchessforyou.com`) — no staging environment identified; be mindful of the real `userLoginRateLimiter` on `/api/user/login` when writing multi-session tests (reuse cached auth-session tokens, don't force fresh logins per test)

---

## Quality Gate Criteria

### Pass/Fail Thresholds

- **P0 pass rate**: 100% (no exceptions)
- **P1 pass rate**: ≥95% (waivers required for failures)
- **P2/P3 pass rate**: ≥90% (informational)
- **High-risk mitigations**: 100% complete or approved waivers (R-001, R-002)

### Coverage Targets

- **Critical paths** (quiz/exam submission, question rendering): ≥80%
- **Security scenarios**: N/A this pass (no new auth surface; existing coverage suffices)
- **Business logic** (analysis parity, notation, state persistence): ≥70%
- **Edge cases** (cosmetic/layout P3s): best-effort

### Non-Negotiable Requirements

- [ ] All P0 tests pass
- [ ] No high-risk (≥6) items unmitigated (R-001, R-002)
- [ ] R-008 (live participant count) passes its burn-in threshold, not a single lucky run
- [ ] Real-device gap (R-009, R-010) is documented as a known limitation in any release sign-off, not silently treated as covered by emulation

---

## Mitigation Plans

### R-001: Quiz/exam submission incl. auto-submit (Score: 6)

**Mitigation Strategy:** Four E2E tests (quiz/exam × manual/auto-submit). Auto-submit tests need a short-duration quiz/exam so the test doesn't wait out a real timer — this is a test-data prerequisite, not yet built.
**Owner:** QA
**Timeline:** Next sprint
**Status:** Planned
**Verification:** All 4 tests green in CI, including at least one burn-in run for the timing-sensitive auto-submit case

### R-002: Quiz question-type rendering correctness (Score: 6)

**Mitigation Strategy:** Six E2E tests, one per question type, each asserting render → answer → submit → score.
**Owner:** QA
**Timeline:** Next sprint
**Status:** Planned
**Verification:** All 6 tests green; Board Builder test specifically asserts the "queens/rooks, max 8 pieces" boundary noted in the source spreadsheet rather than exceeding it

---

## Assumptions and Dependencies

### Assumptions

1. The spreadsheet's Done/Tested marks are trustworthy signals of feature stability — this design automates against them without independently re-verifying every underlying feature first (that re-verification IS what these new automated tests provide going forward).
2. Production is an acceptable target for this test suite (no staging environment was identified or requested); tests must stay mindful of real rate limits and real live-event side effects (e.g. joining a real live competition).
3. "Real-device" cross-checking (R-009, R-010) is out of this design's reach — Playwright's device emulation is the ceiling, not real Android/iOS hardware.

### Dependencies

1. Second QA test account — required before R-003/R-008 tests can be written
2. Admin credentials/fixture — required before R-011/R-014 tests can be written
3. Short-duration quiz/exam test fixture — required before R-001's auto-submit tests can run without multi-hour test durations

### Risks to Plan

- **Risk**: The backend's real `userLoginRateLimiter` throttles automated test runs that log in too frequently (already hit once this session during scaffold work).
  - **Impact**: Flaky CI runs, or tests blocked entirely during active development iteration.
  - **Contingency**: All new tests must reuse the cached `authToken`/storageState from `automation/tests/support/global-setup.ts` rather than driving the login form per test; only the one dedicated login-flow test should ever submit the real form.

---

## Follow-on Workflows (Manual)

- Run `bmad-testarch-atdd` to generate failing P0 tests for R-001/R-002 first.
- Run `bmad-testarch-automate` (or `bmad-qa-generate-e2e-tests`) for the remaining P1-P3 coverage once P0 is in place.
- Re-run `bmad-testarch-test-design` for the excluded backlog (admin CRUD, load testing, regression, the "UI test cases" sheet) once those get marked done.

---

## Approval

**Test Design Approved By:**

- [ ] Product Manager: ______ Date: ______
- [ ] Tech Lead: ______ Date: ______
- [ ] QA Lead: ______ Date: ______

**Comments:**

---

## Interworking & Regression

| Service/Component | Impact | Regression Scope |
|--------------------|--------|---------------------|
| **Qcfy-BackEnd** (`/api/user/*`, `/api/quiz/*`, `/api/exam/*`, `/api/competition/*`, `/api/category/*`) | All P0-P2 E2E tests exercise these routes live | `automation/tests/e2e/categories-api.spec.ts`, `authenticated-user-api.spec.ts` must keep passing |
| **Qcfy-FrontEnd** (Dashboard, PuzzlePage, TakeExam, Leaderboard, Admin CompetitionList) | All P0-P3 tests exercise these routes via the deployed SPA | `automation/tests/e2e/home-login.spec.ts` must keep passing (auth is the foundation every other test depends on) |

---

## Appendix

### Knowledge Base References

- `risk-governance.md` - Risk classification framework
- `probability-impact.md` - Risk scoring methodology
- `test-levels-framework.md` - Test level selection
- `test-priorities-matrix.md` - P0-P3 prioritization
- `nfr-criteria.md` - NFR validation approach
- `playwright-utils-mandate.md` - binding pattern for every test this design leads to (merged fixtures, `apiRequest`, `interceptNetworkCall`, `authToken`)

### Related Documents

- Source spreadsheet: `Test-Plan/QCFY-8th Milestone.xlsx` (sheets: Milestone 8 Test Cases, Test Cases After Merge, 8th Milestone, Test Cases, UI test cases)
- Progress checkpoint: `automation/_bmad-output/test-artifacts/test-design-progress.md`
- Existing scaffold this design builds on: `automation/tests/e2e/*.spec.ts`, `automation/tests/support/*`
- Reference code (read-only): `../Qcfy-FrontEnd`, `../Qcfy-BackEnd`

---

**Generated by**: BMad TEA Agent - Test Architect Module
**Workflow**: `bmad-testarch-test-design`
**Version**: 4.0 (BMad v6)
