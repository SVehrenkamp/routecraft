# Progress durability and enterprise context implementation plan

> **For agentic workers:** Implement this plan in the current session using the executing-plans workflow. Preserve the existing static deployment and work through the test cycles below.

**Goal:** Protect learner work as the curriculum evolves and establish automated browser verification, while incorporating cookie-dependent location and identity into the existing lessons.

**Architecture:** Give every mission an explicit permanent UID. A pure progress codec validates and migrates browser state and backups; UI position remains a navigation concern. Browser tests run the real static workshop; CI also builds and compares the real companion. Keep the existing storefront fixture contract unchanged in this slice.

**Tech Stack:** Browser JavaScript, Node.js tests, Playwright Chromium, GitHub Actions, existing Next.js 16.5.2 companion.

**Spec:** Milestone 1 of `docs/ROUTECRAFT_AUDIT.md`, accepted by the request to begin addressing the gaps. Additional context: preferred-store and session SDD-store cookies have different lifetimes; slow real-time resolution and unstable visitor IDs are representative enterprise concerns, not a request to duplicate proprietary business rules.

## Global constraints

- Preserve numeric mission links and the existing guided course flow.
- Read existing `routecraft.odyssey.v1` state and `routecraft-1` backups through a fixed mapping of the original 28 missions.
- Write `routecraft.odyssey.v2` state and `routecraft-2` backups with permanent mission UIDs; leave the original v1 key intact.
- Preserve notes (20,000 characters each), brief sections (8,000 each), bookmarks, attempts, lab progress and settings through migration.
- Repair malformed fields independently. Retain damaged raw storage as downloadable recovery data; never execute imported content.
- Keep the static workshop runnable without installing packages. Browser-test dependencies are development-only.
- Treat the cookie/location additions as technical curriculum context. Do not add customer identification, geolocation or company-specific precedence rules to the app.

## Review focus

- Valid JSON with null or incompatible fields must not prevent navigation or lose unrelated notes.
- Curriculum insertion/reordering must not move notes, bookmarks or completed work to another mission.
- An old backup must map by the frozen v1 order, rather than the current course order.
- Reloads and export/import must preserve actual user actions and settings.
- Missing, malformed or unwriteable storage must leave an actionable recovery/export path.

## Task 1: Validated progress and stable identity

Files: create `dist/progress.js`, `tests/progress.test.mjs`, `tests/workshop-runtime.mjs`; modify `dist/course.js`, `dist/app.js`, `dist/labs.js`, `dist/index.html`, `checks.mjs`.

Interfaces: `Progress.empty()`, `Progress.load(raw, ids, {legacy}) -> {state, recovered}`, `Progress.importBackup(value, ids) -> state`, `Progress.backup(state) -> envelope`. Mission objects gain `uid`; progress maps and completion use it. UI helpers translate numeric route positions into UIDs.

- [x] Reproduce the null-storage crash with a failing test against existing app functions.
- [x] Implement the codec, fixed v1 mapping, field bounds and recovery preservation; add focused migration and malformed-input tests.
- [x] Adapt navigation/progression so completed work remains complete after reordering; keep unfinished prerequisites visible.
- [x] Run all existing and new Node tests; verify imported text is escaped by rendered views.

## Task 2: Browser and CI baseline

Files: create `playwright.config.mjs`, `tests/browser/workshop.spec.mjs`, `.github/workflows/verify.yml`; modify root manifests, `.gitignore`, README.

- [x] Add browser cases for malformed storage, v1 migration, mission/checkpoint progression, note autosave, simulation/patch controls, backup round trip and invalid-import preservation.
- [x] Run a relevant failing case before its fix; run the full suite on desktop and mobile Chromium.
- [x] Configure CI to install locked dependencies, run Node/browser tests, build the companion, start production and run the existing comparison.
- [x] Document local verification commands and the scope of browser coverage.

## Task 3: Cookie/location curriculum thread

Files: modify selected lessons in `dist/course.js`; create `docs/ENTERPRISE_CONTEXT.md`.

- [x] Verify current Next.js cookie, streaming and caching contracts against primary documentation.
- [x] Expand existing migration, rendering, cache and measurement lessons with separate store lifetimes, untrusted cookie hints, slow resolution, identity bootstrapping and clear degradation states.
- [x] State the one-response limitation and distinguish moving a wait from reducing upstream latency.
- [x] Run curriculum checks, inspect the changes in the browser and record follow-on executable scenario acceptance criteria.

No framework rewrite, organization-specific resolver implementation or automatic publishing is included.

## Verification result

- `npm test`: 9 progress tests, the 28-mission/140-view workshop checks and all 13 companion contract tests passed.
- `npm run test:e2e`: 20 cases passed across desktop and mobile Chromium.
- `npm run build`: passed after making the companion Turbopack root explicit for the two-lockfile layout.
- A fresh `npm run start:production` followed by `npm run compare`: passed.
- Syntax and whitespace checks passed; the updated identity guidance was reviewed in the Field Guide browser UI.
- The GitHub Actions workflow is configured locally; it has not yet run on GitHub.

The first slice addresses saved-state durability (F2), establishes the first browser/CI baseline for F3, and adds current/selected accessibility state for part of F8. Remaining work includes the executable migration sequence, broader storefront navigation/crawler tests, curriculum authoring boundaries, touch targets and the other audit findings. No proprietary location resolver was implemented.
