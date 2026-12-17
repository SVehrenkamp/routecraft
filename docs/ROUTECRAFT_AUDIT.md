# Routecraft audit and development roadmap

Reviewed December 16, 2026. Scope: the supplied local project, curriculum, companion storefront, assets, documentation, launcher, and existing checks. Application source was left unchanged during this audit.

## Implementation follow-up

Phase 3.1 adds the [location and identity lab](../retail-lab/README.md#location-and-identity-lab) with an interactive request graph, scoped cookie scenarios, cold and warm catalog reads and five live scheduling strategies. Real account policy, multi-instance invalidation and deployed edge behavior remain separate investigations.

Phase 2 adds [Summit Pass](../retail-lab/capstone/README.md), a separate editable migration, eight production checks and a source-linked defense. A peer still needs to review architectural reasoning and real rollout evidence.

The [Phase 1 mission ledger](PHASE_1_AUDIT.md) records the subsequent technical review, code example validation and replacement of the original single-question checkpoints across all seven chapters.

The findings below describe the initial baseline (`67388c6`). The [first implementation slice](superpowers/plans/2026-12-16-progress-and-enterprise-context.md) adds stable mission identity, validated progress migration/recovery, a workshop browser suite, CI configuration and accessible selection state. [Enterprise context](ENTERPRISE_CONTEXT.md) records the cookie/location and visitor identity themes incorporated into four existing lessons.

The [executable migration sequence](../retail-lab/migration/README.md) connects missions 9–12 to five editable files in the companion app. It adds synthetic session inputs, slow and failing location resolution, coupled and independent contracts, isolated production grading and persistent course evidence. The [request timeline](../retail-lab/migration/README.md#trace-the-wait) pairs actual Pages and App Router document streams. The downloadable lab is generated and checked against source.

| Finding | Current result | Remaining work |
| --- | --- | --- |
| F1, F5 · Implementation skill | Missions 9–12 grade a working migration. [The Forge](../retail-lab/README.md#the-forge) adds live TSX practice with a simulated timeline and storefront. Its [React Query exercise](../retail-lab/README.md#02--retire-react-query) matches a two-file draft to measured client import fixtures. The [cache exercise](../retail-lab/README.md#03--fix-the-cache-leak) tests shared keys, private retention and cross-request reuse with a separate Next.js reference check. The [cache inspector](../retail-lab/README.md#cache-inspector) exercises market isolation, cookie-dependent reads and tag expiry. The [transaction exercise](../retail-lab/README.md#05--protect-the-cart) compares ten local policy cases and live Server Action receipts. The [transaction lab](../retail-lab/README.md#transaction-consistency-lab) checks stale prices, store switches, stock limits and retries. The [server registry exercise](../retail-lab/README.md#04--build-a-server-registry) connects TSX edits to live CMS reordering, picker props and streamed slots. The [configuration lab](../retail-lab/README.md#configuration-driven-rendering) verifies registry boundaries, location dependencies and CMS compatibility. | Extend the integrated assessment with deployment observations and peer feedback. Checkout and distributed reservations remain outside the cart exercise. |
| F2, F8 · Learner experience | Stable mission IDs, backup repair and accessible selection states are covered by tests. | Review remaining touch targets and keyboard flows. |
| F3, F9 · Browser coverage and exploration | Chromium covers the workshop, request timeline, SEO and cache inspectors, recovery and documents without JavaScript. The [client import graph](../retail-lab/README.md#client-import-graph) measures eight boundary and dependency combinations and checks script totals at both endpoints. The [navigation inspector](../retail-lab/README.md#navigation-lifecycle-inspector) tracks layout and picker identity, store drift, catalog reuse and product requests through native Back and Forward. The [navigation exercise](../retail-lab/README.md#06--navigate-between-products) ties editable picker keys and refresh policies to real product visits, cookie changes and SKU expiry. The [performance lab](../retail-lab/README.md#performance-engineering-lab) measures matched direct visits across network, location and cache conditions. | Add an expert entry route and compare deployed edge behavior. |
| F4 · Authoring | The grader and workshop share the migration contract and verify the packaged source. | Separate more curriculum content from presentation and grading. |
| F6 · Runtime validation | [Contract tests](../retail-lab/tests/contract.test.mjs) cover blank required fields, duplicate sizes, bounded IDs, split UTF-8 and oversized responses. | Revisit the 128-unit identifier and 256 KiB response limits when adopting a different API. |
| F7 · Recovery | [Mission 16](../retail-lab/README.md#mission-16--which-action-reaches-the-catalog) verifies the fail-once fixture in production. Reset left one 503. Retry added a 200 and restored selection. A persistent outage stayed unavailable. | The exercise isolates the page read with fixed metadata and an uncached fetch. Repeat with cache and metadata dependencies before generalizing. |

The [SEO response inspector](../retail-lab/README.md#seo-response-inspector) makes the missing-product gap reproducible. Chromium received 404 and `noindex` with no visible App Router heading when JavaScript was disabled. The custom missing heading appeared after JavaScript ran. The inspector also separates metadata arriving in the body from the initial head. It compares simulated request headers with separate live browser visits. Actual indexing and CDN behavior remain unverified.

## Original audit

## Assessment

Routecraft is a coherent, working educational prototype with a particularly good fit for the proposed retail migration. Its strongest asset is the curriculum's architectural judgment: it preserves the single configuration API, distinguishes server rendering from Server Components, treats caching as an explicit consistency decision, and compares migration benefits with an optimized Pages baseline.

The next investment should turn that understanding into demonstrable implementation skill. Today the workshop mostly teaches through prose, choices, and deterministic models. The separate Next.js lab provides a useful real implementation and six manual exercises, but completion in the workshop does not establish that the learner can build, diagnose, or defend the implementation.

Preserve the visual identity and the working comparison lab. First protect learner data and establish browser regression coverage; then build one executable migration sequence around missions 9–12. Use that sequence to determine the needed application architecture before considering a framework rewrite.

Visual verdict: the pixel lettering, gold controls, landscape artwork, chapter regions, and restrained sound form a specific RPG identity. The presentation does not need a wholesale redesign. The reading and exercise screens repeat a conventional panel layout, however, and the architectural concepts rarely become objects the learner can inspect or manipulate. That is the main opportunity to make the premium visual promise extend beyond the landing page.

## What was inspected and run

Read both READMEs and all authored JavaScript, JSX, HTML, CSS, launcher, configuration, and test files. Inspected dependency manifests and lockfile metadata, the artwork and font inventory, font licenses, and the downloadable lab archive. All 19 files in the archive currently match their extracted counterparts byte for byte.

The workspace is an exported folder without Git metadata. No applicable AGENTS.md was present in the project or its ancestor directories. History, previous implementation decisions, and repository CI results were therefore unavailable.

Environment: Node.js 22.19.0, npm 10.9.3, locked Next.js 16.5.2, React 19.3.1, TanStack Query 5.108.7. Dependency installation and production build completed. Local server/network checks needed the environment's sandbox permission override; those restrictions were environmental, not application failures.

| Check | Observed result | What it establishes |
| --- | --- | --- |
| `npm test` | Passed, including a repeat after installation | Existing workshop assertions and all 13 storefront contract tests pass |
| Workshop VM checks | 28 missions, 140 generated mission views | Content/render-string and modeled lab checks; not 140 browser tests |
| `npm run build` | Passed | The installed Next.js companion builds in production mode |
| Build route output | `/` static; `/p/[sku]` and `/legacy/[sku]` dynamic | The current comparison uses request-time product rendering |
| `npm run compare` | Passed against the production server | Matching Atlas heading/canonical, optional-block handling, 404 status, and surplus-field exclusion |
| Browser workshop | Mission 1 lab failure and success, checkpoint, 100 XP, reward navigation, search, future-topic preview, profile, Escape dismissal, notebook, brief, reload persistence, backup export and import | Representative interaction paths work; audit-earned progress was removed through a validated backup import |
| Responsive browser review | Desktop 1440×1000 and mobile 390×844 | Reviewed mission presentation and mobile Field Guide; the inspected mobile page had no document overflow |
| Browser storefront | Selection, Atlas → Alpine navigation, legacy baseline, missing page, outage fallback, recovery button | The new product resets the size selection; missing and outage UI are distinct after hydration |

The production comparison recorded 19,635 decoded document bytes for `/legacy/atlas` and 6,874 for `/p/atlas`. The former included the deliberately repeated merchandising copy; the latter did not. These are fixture observations, not compressed transfer sizes or evidence of a production LCP, INP, CPU, or conversion improvement.

Additional production requests returned:

| App Router fixture | Status | Observation |
| --- | --- | --- |
| `atlas`, `alpine` | 200 | Correct heading and canonical |
| `optional` | 200 | Unsupported optional campaign omitted and warning logged |
| `invalid` | 500 | Broken required-block contract follows the failure path |
| `missing` | 404 | Noindex present; browser displays the custom missing page |
| `outage` | 500 | Upstream 503 follows the failure path; browser displays recovery UI |
| `slow` | 200 | Response body completed in approximately 1.32 seconds in one local probe |

The comparison's heading regular expression did not find a rendered `<h1>` in the initial missing response, although the browser displayed the missing heading after hydration. Error-document bytes can contain serialized component text. Future tests should distinguish actual initial HTML, serialized RSC, and hydrated DOM instead of treating a string match as proof of visible server markup.

This was a representative browser review, not a complete assistive-technology audit, browser/device matrix, load test, production security assessment, or field-performance study. No production performance score is inferred from screenshots or synthetic timing models.

## Current architecture

The product contains two applications with intentionally different responsibilities:

- The workshop is a static browser application served by `local.mjs`. Five ordered global scripts provide content, art, simulations, walkthroughs, routing, and state. Hash routes select views; `localStorage` owns progress, bookmarks, notes, and the decision record. It has no build dependency.
- The companion is a small Next.js application with Pages and App Router branches. Both use the synthetic HTTP fixture. The Pages route demonstrates getInitialProps, query dehydration, an observer, and ProductContext. The App branch shares one module-level React cache wrapper between metadata and the page, normalizes the document, renders an allowlisted server switch, and passes SKU/sizes to a keyed client control.

```mermaid
flowchart LR
    API[Single fixture page API] --> Legacy[getInitialProps and QueryClient]
    Legacy --> Browser[Dehydrated query and ProductContext]
    API --> Loader[Shared request-scoped loader]
    Loader --> Metadata[Metadata]
    Loader --> Registry[Server block renderer]
    Registry --> Control[Keyed BuyPanel with narrow props]
```

This target is appropriate for the migration objective. Configuration remains authoritative for supported block ordering; public product facts remain on the server; transient selection stays local. The default no-store policy also makes the comparison easier to reason about. Keep persistent caching as a separately measured decision.

## Strengths to preserve

1. **Migration specificity.** The Crossing directly addresses all three retirement goals: getInitialProps, server/client React Query ownership, and ProductContext. It also inventories responsibilities that cannot simply disappear, such as focus refresh and stock validation.
2. **Technically careful explanations.** The material distinguishes HTML, RSC, and executable code; request reuse and persistent storage; initial and soft navigation; false absence and dependency failure; and the point at which HTTP status is committed.
3. **A defensible single-API strategy.** The course explicitly explains why Suspense cannot expose unresolved fields from one ordinary JSON response earlier. Independent-service examples are labeled as alternative contracts.
4. **Enterprise decision quality.** Cohort assignment, analytics denominators, regional cache variants, old tabs, rollback compatibility, cost per visit, and search parity appear in the curriculum. The exported architecture brief is useful for the intended leadership audience.
5. **A small, auditable companion.** Server-only imports, projection of the public model, stable block keys, required-module validation, timeouts, narrow client props, and correct 404-versus-outage handling are good teaching foundations.
6. **Working presentation and accessibility basics.** The workshop includes a skip link, focus outlines, main-content focus management, native dialogs, labeled inputs, status announcements, reduced-motion CSS, an animation setting, and opt-in audio. The mobile layout remains readable in the inspected flow.
7. **Low operational friction.** The workshop needs no package installation, and the companion requires no account or credentials. Local fonts and artwork avoid runtime third-party asset dependencies.

## Prioritized findings

There are nine prioritized findings: three high and six medium. Severity expresses risk to the product's learning goals and safe evolution; it is not a security vulnerability classification. No critical blocker was observed for the current local synthetic workshop.

### F1 · High · Completion does not verify implementation skill

**Evidence:** `dist/labs.js:133` compares patch answers as normalized strings. The 28 exercises comprise 13 choice boards, 3 expression patches, and 12 simulations, including the final self-assessment. The architecture brief check requires a recommendation and at least 25 characters per response. The six real coding exercises in `retail-lab/README.md` are manually performed and have no mission-specific grading integration.

**Impact:** A learner can finish the journey without implementing or debugging the migration. Exact-expression checks also do not recognize many semantically valid alternatives. The final XP total measures completion, not production competence.

**Recommendation:** Keep the short exercises as preparation. Add editable starter files, behavioral tests, failure diagnostics, solution diffs, and evidence submission for missions 9–12. Grade behavior such as request counts, safe serialization, correct identity, and selection reset. Add a rubric for the final review covering alternatives, assumptions, measurements, owners, and reversal conditions. Label self-assessment and completion separately from demonstrated proficiency.

### F2 · High · Saved state needs validation and stable content identity

**Evidence:** `dist/app.js:10` merges parsed localStorage directly into defaults. Import validation exists at line 224 but is not used at startup. In isolated VM probes, `notes: null` and `stars: null` caused mission-render exceptions; `done: 32` caused a rank exception. Notes, answers, lab state, and completion all use numeric mission positions. `dist/course.js:1025` reorders missions and assigns their final numeric IDs.

**Impact:** Valid JSON with an incompatible shape can break views. Future insertion or reordering can silently attach existing notes and achievements to different lessons. Curriculum growth is therefore coupled to user-data correctness.

**Recommendation:** Give chapters and missions permanent string IDs. Introduce one validated state-loading boundary and explicit migrations for existing numeric backups and local storage. Preserve recoverable notes if other fields are invalid. Keep the current order as a fixed migration map and add corrupt, partial, older-version, and reordered-content fixtures before changing the format.

### F3 · High · The existing checks omit the most consequential lifecycles

**Evidence:** `checks.mjs:4` truncates each script at its first click listener and executes the remaining functions in a VM. It manually changes progression rather than driving checkpoint events. Storefront tests exercise fixture/normalizer behavior; `compare.mjs` probes four document URLs. The supplied project has no browser suite or CI configuration.

**Impact:** Passing tests do not cover startup, DOM events, focus, autosave, import, navigation, hydration, actual query refetch, recovery, or old-tab behavior. These are precisely the behaviors used to teach the migration.

**Recommendation:** Retain the fast existing checks. Add a focused browser suite for mission progression, persistence, backups, keyboard operation, and each lab control family. Add production storefront tests for document and RSC navigation, JS-disabled primary content, metadata/bot behavior, fixture request counts, and service recovery. Run the build and these checks in CI after establishing repository tracking for this export.

### F4 · Medium · Content authoring and runtime behavior are tightly coupled

**Evidence:** Lessons are long positional function calls in the 109 KB `dist/course.js`; chapter membership is inferred from groups of four; the additional migration chapter is inserted after the original content. `dist/app.js` combines navigation, persistence, scoring, templates, imports/exports, settings, and event dispatch through shared globals. Counts and positional chapter mappings also appear in presentation code.

**Impact:** A small content edit can affect progress, route identity, navigation, or rendering. Adding a different exercise type or a fifth mission to a chapter requires changes across unrelated code.

**Recommendation:** Gradually extract named curriculum objects, explicit prerequisites, a content validator, state actions, persistence, view modules, and exercise adapters. ES modules can provide these boundaries while preserving the current static deployment. Validate references and supported exercise shapes at authoring time. Generate the downloadable archive from the same source in a repeatable packaging check; the current snapshot matches, but no packaging script enforces that relationship.

### F5 · Medium · Advanced enterprise topics are explained more deeply than the lab demonstrates

**Evidence:** The companion has two public products, one market/currency, fixed service behavior, a size control, and no write path. It has no executable examples of personalized offers, URL variants, JSON-LD, real images, persistent caches, cache invalidation, webhook delivery, or multi-instance behavior. These constraints are accurately disclosed in its README.

**Impact:** The learner can reason about advanced scenarios but cannot yet reproduce their failure modes using the supplied project. This limits confidence when defending production decisions.

**Recommendation:** Add independently selectable scenarios to the same evolving lab: market/locale identity; public versus member data; URL-derived variants; stale price and authoritative cart checks; optional-content failure; versioned CMS rollout; cache invalidation; delayed metadata and crawler classes. Add Cache Components as a separate scenario/build. Preserve the single page API in the core migration track; use split resources only for an explicitly labeled architectural experiment.

### F6 · Medium · Runtime contract validation has specific gaps

**Evidence:** `retail-lab/lib/page-contract.mjs:5` rejects many invalid public facts, but isolated probes accepted an empty SEO title, duplicate size options, and a 100,000-character block ID. The duplicate sizes can become duplicate React option keys in both renderers. Existing tests do not cover these cases.

**Impact:** The example is a useful allowlist, but it is not yet a complete reference for enterprise contract validation. Learners may copy an incomplete validation policy.

**Recommendation:** Bound identifiers and reject whitespace-only required text and duplicate options. Add explicit transport/body-size policy when extending the fixture into a real service client. Keep optional-module handling application-owned and observable. Use negative fixtures to document each policy rather than presenting TypeScript types as runtime validation.

### F7 · Medium · Recovery only resets the boundary

**Evidence:** `retail-lab/app/p/[sku]/error.jsx` calls `reset`. The browser showed the fallback, but clicking its recovery button produced no additional fixture API read in the observed log. The curriculum correctly discloses that reset does not guarantee fresh server work.

**Impact:** This demonstrates boundary reset, but not recovery after a service becomes healthy. A learner has no executable transient-recovery scenario to compare with the reset behavior.

**Recommendation:** Add a deterministic fail-once/recover fixture. On the pinned release, compare reset with retry and assert that recovery obtains fresh content. Current Next.js documentation recommends retry for refetch-and-render recovery; reset remains appropriate when clearing local error state is the intended operation. See [error.js](https://nextjs.org/docs/app/api-reference/file-conventions/error).

### F8 · Medium · Some visual selection states lack accessible equivalents

**Evidence:** Mission-stage selection, Field Guide filter selection, and notebook tabs primarily use classes such as `here` or `on`; their templates do not expose corresponding current/pressed state. In contrast, chapter expansion, bookmarks, and exercise answers already expose state. Several icon controls use 32–34 px targets, and the XP target measured approximately 76×22 px on the inspected mobile page.

**Impact:** Assistive-technology users get less information about current location and selected filters. Small targets reduce touch comfort. This inspection does not establish a blanket WCAG conformance result or a contrast failure.

**Recommendation:** Use aria-current for stage/tab links and aria-pressed for filter buttons, or implement a complete tab pattern if that is the chosen interaction model. Increase frequent icon-control hit areas toward 44×44 px. Verify keyboard order, dialog focus return, announcements, and zoom/reflow with an accessibility test pass. Relevant follow-up skills: `/harden`, `/adapt`, and the accessibility-review skill.

### F9 · Medium · Expert navigation and architectural interaction need more depth

**Evidence:** Missions unlock sequentially, although the Field Guide permits reading future topics. The walkthrough has four textual steps; simulations change fixed numbers and checks through selects. Story and rewards are mostly static, and the course map is a chapter list rather than an interactive architectural map.

**Impact:** An experienced engineer must work through introductory checkpoints to access the migration labs. The visual identity promises an adventure, while most of the sustained interaction resembles a reference reader.

**Recommendation:** Offer an optional diagnostic or expert route into the migration sequence while retaining prerequisites for the guided journey. Build a request timeline, client import graph, cache inspector, and crawler response viewer with selectable events and linked code. Connect chapter milestones to artifacts the learner creates. Use purposeful motion for requests, boundary changes, and unlocks, with reduced-motion equivalents; avoid spending the next phase on more decorative particles. Relevant follow-up skills: `/onboard`, `/animate`, and `/polish` after behavior is established.

## Curriculum assessment

The seven chapters total 425 scheduled minutes, consistent with the approximately seven-hour description. Coverage is broad and unusually relevant to the intended audience.

| Chapter | Preserve | Add next |
| --- | --- | --- |
| Foundations | Coexistence, state lifetime, navigation, interception | Diagnostic entry, route-tree exercise, cross-router session test |
| Server & Client Components | HTML/RSC distinction, slots, reuse, authorized writes | Real import-graph inspection, payload projections, executable idempotency test |
| Configuration-Driven Storefronts | The four explicit retirement missions | A continuous implementation lab with measurable retirement criteria |
| Rendering & Streaming | Single-response ceiling, build budget, failure semantics | Timestamped response inspection, a controlled loading-boundary/status experiment |
| Caching & Revalidation | Separate cache models, keys versus tags, invalidation direction | Revisioned state machine, actual repeated requests, two-user/market isolation |
| SEO & Crawler Behavior | Metadata composition, bot classes, variants, crawl surface | Initial-head/DOM/status matrix, public-offer JSON-LD parity and link-graph tests |
| Production Architecture | Field metrics, denominator quality, canary and rollback | Evidence-backed capstone, cost model, observed rollback rehearsal |

Spot-checks against current primary documentation supported the course's treatment of [React cache and request lifetime](https://react.dev/reference/react/cache), [streamed metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), [partialPrefetching introduced in 16.3](https://nextjs.org/docs/app/api-reference/config/next-config-js/partialPrefetching), [cacheLife](https://nextjs.org/docs/app/api-reference/functions/cacheLife), and [nonempty generateStaticParams samples with Cache Components](https://nextjs.org/docs/app/api-reference/functions/generate-static-params). This is a targeted technical review, not a guarantee that every snippet or external reference has been compiled and independently verified.

Add a release/minor compatibility label and a last-verified date to version-sensitive lessons. Compile complete example projects where feasible. Keep ordinary caching and Cache Components visibly distinguished throughout code, simulations, and tests.

## Recommended development roadmap

The milestones below are ordered by dependency, not promised calendar dates. Each should leave a working, reviewable product.

| Milestone | Scope | Exit criteria |
| --- | --- | --- |
| 1. Protect the baseline | Track the export in source control; automate current checks/build; add representative browser tests; validate saved state and introduce stable mission IDs with migration fixtures | Existing backups and notes survive; corrupt storage has a recoverable path; core flows and production fixtures pass automatically |
| 2. Ship one executable migration sequence | Extend missions 9–12 into starter → implementation → tests → evidence; add the smallest module boundaries needed to support it | Learner retires the three legacy mechanisms for the target route while preserving API ordering and public identity; failures give useful diagnostics |
| 3. Make architecture inspectable | Add linked request, import, serialization, cache, and response timelines; improve selected-state semantics and touch targets; provide optional expert entry | Learner can explain one observed request from API read to visible content and distinguish real observations from model assumptions |
| 4. Expand the enterprise test matrix | Markets/locales, member isolation, variants, cart validation, CMS version compatibility, transient recovery, crawler metadata/status, and separate cache modes | Deliberately broken cases fail tests; document and soft navigation agree; correctness holds across freshness and identity boundaries |
| 5. Complete the review experience | Capstone implementation, artifact-based mastery rubric, engineering/executive presentation views, richer milestone storytelling, release verification and archive generation | Learner exports a defensible recommendation with code evidence, baseline/control, cost and search considerations, owners, stop conditions, and rollback proof |

The first executable sequence should specifically verify:

1. One upstream read for successful matching metadata/page work in a controlled render, with other requests and error retries counted separately.
2. No browser call to the page fixture from the App Router target, and no migrated query prefetch, dehydration, or ProductContext import.
3. CMS ordering and stable block identity survive normalization; required commercial facts fail safely.
4. Only approved narrow values cross into client controls; unused merchandising data stays out of both serialized props and rendered output.
5. SKU navigation resets transient size state; shareable identity can later be reconstructed from a URL.
6. Missing products, outages, optional blocks, and recovery have explicit, tested outcomes.
7. Metadata and visible public facts agree for the same product and market.

## Architectural decisions to defer

Keep the static workshop until executable workbench requirements demonstrate a need for a larger application framework. Incremental modules and validated contracts can remove current coupling without changing deployment. Evaluate a React/Next.js workshop shell only when editor integration, complex coordinated views, or server-backed features justify it.

Keep the single configuration API as the migration track's central constraint. A server renderer and local state are sufficient for the current target; a new universal provider would recreate ownership ambiguity. Introduce persistent caching, authentication for the learning platform, cloud progress, and broader game systems through separate product decisions after the core learning sequence is reliable.

The recommended next development unit is milestone 1 followed by missions 9–12 as a single practical migration arc. That sequence improves trust, implementation depth, and extensibility while preserving the product's existing strengths.
