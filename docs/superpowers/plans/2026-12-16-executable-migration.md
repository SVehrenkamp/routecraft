# Executable migration sequence

**Goal:** Make missions 9–12 a continuous coding exercise on a real Next.js 16.5.2 app, using slow location resolution and cookie-dependent context.

**Design:** Preserve the static workshop, the original comparison fixtures and all existing progress. Add a companion `/migration` workbench with editable `migration/workspace` files and separate starter/reference implementations. One configuration API supports an explicit coupled contract (location required first) and independent contract (public product facts available first). Synthetic cookie names and a declared demo-persona policy avoid reproducing proprietary logic. Cache Components stays off.

**Exercise sequence:**

1. Mission 9: validate preferred/session store hints, distinguish visitor attribution from the demo account, and reuse one context snapshot through React cache.
2. Mission 10: validate/project one configuration response, preserve supported block order, reject invalid commercial paths and prevent private diagnostic data from crossing the client boundary.
3. Mission 11: replace the starter's browser query/context renderer with a server registry and a narrowly keyed local selector. Check actual requests and SKU navigation.
4. Mission 12: remove the broad render wait, reveal independent product facts through Suspense, demonstrate that the coupled API still gates them, and handle resolver failures without false product absence.

**Execution and grading:** A CLI first runs behavioral checks on the edited pure functions, then builds an isolated Next output directory and starts its own loopback fixture and app. It checks the actual HTML stream, upstream event counts and a real Chromium browser. Successful workspace runs write one versioned JSON evidence file per mission, including the source digest and named check outcomes. Reference runs are visibly labeled and cannot unlock course labs. These are self-paced behavioral checks, not tamper-proof certification or proof that every import obeys the intended architecture.

**UI:** A dark, gold-accented workbench keeps the course's expedition identity. It presents a numbered four-stage sequence, a synthetic session form, the two API contracts, direct links to workspace/reference routes, pending/resolved/unavailable fulfillment states and an on-demand actual request trace. Workshop labs show editable paths, commands and evidence import rather than accepting an exact code string.

**Safety and persistence:** Never set cookies during Server Component rendering. Use a dedicated POST Route Handler before redirecting. Never persist mixed personal results in a shared cache. Do not expose raw visitor IDs in traces or receipts. Existing completed course missions keep their XP; an old preflight pass alone does not satisfy a newly attempted executable lab. Evidence survives backup export/import.

**Files:** `retail-lab/migration/{starter,workspace,reference}`, shared `lib/migration`, `app/migration`, local fixture handler, isolated grader; a shared receipt contract copied into `dist/migration.js`; workshop lab/progress adapters; behavioral and browser tests; updated docs, CI and downloadable archive.

## Implementation checklist

- [x] Watch the new evidence acceptance test fail against the existing lab.
- [x] Add the shared sequence/receipt contract and receipt persistence tests.
- [x] Implement declared cookie policy, editable starter/reference modules and fixture service with behavioral checks.
- [x] Build the workbench, session entry, private pending/error states and trace inspector.
- [x] Implement isolated production/browser grading and demonstrate starter rejection plus reference success.
- [x] Integrate evidence-gated labs into missions 9–12 without discarding existing progress.
- [x] Verify evidence import/rejection in desktop/mobile browsers and run all existing tests/build/comparison.
- [x] Package the updated standalone lab and document the learner workflow and measurement limits.

## Verification

- `npm test`: 19 progress/evidence tests, all 28 missions and 140 generated views, and 17 companion contract/assessment tests passed.
- `npm run test:e2e`: all 26 desktop/mobile workshop cases passed, including evidence rejection, import, reload persistence and preservation of existing XP.
- `npm run migration:verify`: all 14 checks passed against the isolated reference build, including deliberately broken starter detection and desktop/mobile workbench submission. A new origin-preservation assertion first reproduced a cookie-losing redirect; a relative Location fixed it. Browser checks now also verify account attribution and the selected SDD store in the rendered result and trace.
- Extracted the standalone ZIP into a temporary directory and completed its workspace using the reference files. All 12 graded checks passed and all four generated workspace receipts satisfied the workshop import contract. The checkout's editable starter files were preserved.
- `npm run build`, `npm run compare`, `npm run check:package` and `git diff --check` passed. The archive matches all 63 companion source/assets files, including Next's generated agent guidance.
- Visually reviewed the desktop workbench and the 390×844 mobile workbench, product result and trace. Local synthetic timings establish response ordering only; they do not establish production performance.

The new CI workflow is configured locally; a hosted GitHub Actions run has not been observed. Broader architecture/import review, cache modes, real authentication, transaction eligibility and deployment-path stream buffering remain beyond this exercise.
