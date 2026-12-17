# Routecraft internal customization handoff

Routecraft teaches engineers to migrate a mature, configuration-driven retail storefront to Next.js App Router. The goal is to help an engineer implement the change, explain it in a design review and defend a rollout decision to leadership. Preserve the adventure, the coding exercises and the evidence behind each trade-off as the examples become familiar to your team.

## First session in the company environment

Use a full clone or an approved internal mirror. Check `git remote -v` locally before publishing any changes. A clone from the original host still points there. Use the organization's repository for company-specific work. If you received a Git bundle, `git clone -b main routecraft.bundle routecraft` creates a working checkout with the bundle as its origin.

Paste this into any internal coding assistant with the checkout open. Tools that do not discover `AGENTS.md` automatically can use the same prompt.

```text
Read AGENTS.md, README.md and docs/AGENT_HANDOFF.md in this checkout.
Act as the engineer adapting Routecraft to our internal storefront.
Start with discovery. Resume .routecraft/organization.md if it exists,
otherwise create it from docs/ORGANIZATION.template.md without overwriting work.

Inspect the approved internal sources available to you. Trace one product
detail request from entry through visitor and store resolution, page
configuration, rendering and delivery. Find our design system and the terms
our engineers actually use. Record source locations and revisions, distinguish
current behavior from proposals, and flag conflicting evidence. Keep examples
synthetic. If a source is unavailable, tell me exactly what would resolve the gap.

Return a terminology map, a dependency diagram, the three most consequential
differences from Routecraft, and one proposed end-to-end exercise with files
and acceptance checks. Ask only questions that change the implementation.
For this discovery pass, keep changes in the local brief. Leave the application,
other repositories, remotes and deployed systems untouched.
```

The internal brief is plain Markdown. Routecraft does not load it at runtime. It survives agent changes in the same checkout. Git ignores it, so another clone needs a copy from an approved internal location. For shared work, keep a reviewed version inside the internal repository or internal documentation and point the internal agent instructions to it. Keep only the generic template in the upstream project.

## Establish what is true

The starting scenario uses Pages Router, `getInitialProps`, React Query on the server and client, and product context providers. The migration aims to retire those responsibilities where appropriate while retaining one configuration-driven page API and its editorial ordering. The legacy implementation is an optimized baseline. Find out what its caches, focus refreshes, redirects and providers do before proposing their replacements.

Read [enterprise context](ENTERPRISE_CONTEXT.md) and [the executable exercises](../retail-lab/migration/README.md). The [audit](ROUTECRAFT_AUDIT.md) describes an earlier baseline. Use the files and lockfiles in this checkout for the current implementation. The following sources answer different questions.

| Evidence to find internally | What to establish |
| --- | --- |
| Brand guidelines, design tokens, component examples, writing guide | Approved product names, visual assets, terminology, accessible interaction patterns and which assets may ship with training materials |
| Product route, custom App, wrappers, query keys, providers, session middleware | Who reads and writes each value on direct entry, client navigation, sign-in and a store change |
| Page API schema, block registry, resolver client, redacted traces | Which inputs the API requires, which facts vary by location, what starts in parallel and where time is spent |
| Runtime manifests, CDN configuration, instrumentation, rollout and SEO guidance | Actual versions, caching boundaries, crawler behavior, cohort definitions, rollback signals and accountable teams |

Use approved internal search or read-only source access within the scope provided. Cite a path and symbol or document section plus a revision or date for consequential claims. Record disagreements between deployed behavior and intended design. If a tool cannot see an internal system, leave the claim open and continue with the available evidence.

## Map decisions to code

The workshop runs as ordered browser scripts on port 4100. Seven chapters contain 28 missions with checkpoints, XP, a Field Guide and a notebook. The Next.js companion on port 3000 supplies the executable workbench. Missions 9–12 connect the two through versioned JSON evidence files. Learners can open the workbench directly while the guided course retains its progression rules.

| Customization | Where to work | What to preserve |
| --- | --- | --- |
| Workshop name, wordmark, palette, chapter art | `dist/index.html`, `dist/app.js`, `dist/art.js`, `dist/style.css`, `dist/assets/` | `titleArt()` draws a limited alphabet. A new string may break it. Use approved artwork or a text heading with an accessible name. Check keyboard focus, contrast, motion preferences and narrow layouts. |
| Storefront, workbench and timeline styling | Under `retail-lab/`, see `app/theme.css`, `app/migration/layout.jsx`, `app/migration/migration.css`, `app/migration/timeline/timeline.css` and `public/routecraft/` | The companion has separate fonts and assets. Preserve licenses and chart labels. Distinguish the course brand from the fictional retailer, Northstar. |
| Terms, exercises, checkpoint feedback, notebook and exports | `dist/course.js`, `dist/checkpoints.js`, `dist/labs.js`, `dist/walkthrough.js`, `dist/app.js` | Review each use in context. Keep framework API names, permanent mission UIDs, storage keys and the frozen legacy map in `dist/progress.js` stable. Escape external text before rendering it. |
| Catalog, configuration and rendering | Under `retail-lab/`, see `lib/fixture.mjs`, `lib/page-contract.mjs`, `pages/legacy/[sku].jsx` and `app/p/[sku]/page.jsx` | Keep the control and target comparable. Validate identity, required blocks, order and public projection. Update test data, SEO expectations and comparison assertions together. |
| The Forge | Under `retail-lab/`, see `app/migration/forge/`, `lib/forge/exercise.mjs`, `lib/forge/analyze.mjs` and `migration/verify-forge.mjs`. Keep the TSX fixture, supported syntax and expected timing cases in sync. Treat the draft as text. Keep practice separate from executable evidence. |
| Forge query exercise | See `retail-lab/lib/forge/query-*.mjs`, `app/migration/forge/query/` and `migration/verify-forge-query.mjs` under the companion. | Keep the two-file examples aligned with the eight compiled boundary fixtures and their mount policy. Measure only trusted route variants. |
| Forge cache exercise | Under `retail-lab/`, see `lib/forge/cache-*.mjs`, `app/migration/forge/cache/`, `migration/verify-forge-cache.mjs` and the cache inspector. | Keep unsafe proposals in the synthetic replay. Align public dimensions, cookie precedence and the fixed live reference checks when changing the fixture. Keep raw visitor IDs out of live diagnostics. |
| Forge server registry exercise | Under `retail-lab/`, see `lib/forge/config-*.mjs`, `app/migration/forge/config/`, `app/composition/` and `migration/verify-forge-config.mjs`. | Keep block kinds allowlisted and the picker props aligned with the compiled routes. Use synthetic projected fields even in the deliberately broad picker. Validate once before rendering. |
| Forge transaction exercise | Under `retail-lab/`, see `lib/forge/cart-*.mjs`, `app/migration/forge/cart/`, `app/migration/cart/[lab]/`, `lib/migration/cart-fixture.mjs` and `migration/verify-forge-cart.mjs`. | Keep draft predictions in the browser. The fixed Server Action and synthetic service own authorization, offer lookup, atomic checks and replay. Update the local cases and service tests together if the review policy changes. |
| Forge navigation exercise | Under `retail-lab/`, see `app/migration/forge/navigation/`, `lib/forge/navigation-*.mjs`, the shared `app/migration/navigation/[lab]/use-trace.js`, `lib/migration/navigation-control.js` and `migration/verify-forge-navigation.mjs`. | Keep Compare above the keyed size owner. Verify native history, public tag expiry and cookie-dependent delivery separately. If price varies by store, revisit the server cache key and the exercise assumptions together. |
| Location and identity | Under `retail-lab/`, see `app/migration/location/`, `app/location-preview/`, `lib/migration/location-plan.mjs`, `tests/location-plan.test.mjs` and `migration/verify-location.mjs`. | Keep modeled dependencies and real execution aligned. Recheck cookie scope, ownership, failure behavior and proposed cache keys. |
| Performance engineering | Under `retail-lab/`, see `app/migration/performance/`, `lib/performance/`, `pages/bench/pages.jsx`, `app/bench/app/page.jsx` and `migration/verify-performance.mjs`. Keep public fields, store hints and controls equivalent. Tune the synthetic profiles using approved aggregate timings. Keep the browser runner restricted to local fixtures. |
| Navigation lifecycle | Under `retail-lab/`, see `app/migration/navigation/`, `lib/migration/navigation*`, `tests/navigation.test.mjs` and `migration/verify-navigation.mjs` | Map each state owner, public cache key and private store dependency. Verify the document, route request and upstream counts independently. Recheck the RSC request signal and Back behavior on your browser and framework version. |
| Configuration-driven rendering | Under `retail-lab/`, see `app/migration/config/`, `app/composition/_parts/`, `lib/migration/composition.mjs`, `lib/page-contract.mjs` and `migration/verify-composition.mjs` | Inventory real block IDs and data dependencies. Confirm which public fields can be released without a store. Adapt the synthetic manifest, projection, prop descriptions and tests together. Keep resolver inputs on the server. |
| Transaction consistency | Under `retail-lab/`, see `app/migration/cart/`, `lib/migration/cart-fixture.mjs`, `lib/migration/cart-server.js`, `tests/cart.test.mjs` and `migration/verify-cart.mjs` | Confirm policies for price changes, store selection, reservation timing and retry retention with commerce owners. Keep service controls synthetic. Verify stale tabs, duplicate requests and session isolation. |
| Visitor, store and delivery behavior | `retail-lab/lib/migration/` for policy, operations, loaders and fixture events, `retail-lab/app/migration/session/route.js` for writes | Separate attribution, session authority, preferred store and session delivery store. Handle absent, invalid, changed and conflicting hints. Keep private data out of public caches, HTML props, logs and course evidence. |
| Measured request comparison | `retail-lab/lib/migration/pages-comparison.mjs`, `load.js`, `timeline.mjs` in that directory, `retail-lab/app/migration/timeline/` | Preserve unique run IDs, event ordering and HTML markers. Check the inspector's explanations against both implementations after edits. |
| Client import graph | Under `retail-lab/`, see `app/boundary/`, `app/migration/imports/`, `lib/migration/import*.mjs` and `migration/verify-imports.mjs` | Keep separate route entry points, one public model and equivalent interactions. The graph displays allowlisted fixture source. Use only synthetic examples and update the mapping for new single-line static imports. Recheck query freshness, transferred props and decoded script totals after each change. |
| Cache inspector | Under `retail-lab/`, see `app/migration/cache/`, `lib/migration/cache-server.js`, `cache-policy.mjs`, `cache-fixture.mjs` and `migration/verify-cache.mjs` | Recheck every shared response dimension against the approved contract. Keep mixed results private. Test two sessions, missing and rotating identity, market partitioning and invalidation. The CDN row describes policy only. |
| SEO response inspector | Under `retail-lab/`, see `app/migration/seo/`, `app/api/migration/inspect/route.js`, `lib/migration/seo.mjs`, `lib/migration/inspect-browser.mjs` and `migration/verify-seo.mjs` | Keep targets local and allowlisted. Update DOM selectors, interaction checks, script samples and tests when adapting the product. Separate simulated user agents from browser visits and real crawler evidence. |
| Graded missions 9–12 | `retail-lab/migration/` contains `starter/`, `workspace/`, `reference/`, `assess.mjs`, `grade.mjs`, `verify-timeline.mjs` and `course-contract.cjs` | Keep the starter runnable and deliberately incomplete. Preserve learner work. A reference run cannot grant course credit. If grading semantics change, review receipt versioning and backup compatibility. |

## First implementation pass

After discovery, this prompt turns the findings into a small reviewable change.

```text
Read the handoff and our internal brief. Implement the highest-priority
exercise supported by confirmed evidence. Use our approved terminology
and visual treatment across the workshop and companion. Keep all training
inputs synthetic and retain a comparable baseline. Update the lesson,
working example, inspector explanation and behavioral checks together
where relevant. Run the applicable verification steps, then update the
brief with decisions, evidence, unresolved assumptions and the next task.
Report the result in engineering terms and in two sentences for leadership.
```

A useful first exercise asks **Can the product render before same-day delivery resolves?** Follow one anonymous session with a missing visitor ID and a returning member with conflicting store hints. Trace which fields must wait. Give the learner the actual internal terms for the steps, using fictional identifiers and products.

- If the page document needs a resolved store for accurate price, availability or content, show the coupled path as the baseline. Label independent reads as a proposed API change unless a source confirms support.
- If public facts are independently available, compare the Pages join with the App Router fulfillment boundary. Include the failure case and identify which actions still need an authoritative check.
- If internal routing differs from both examples, describe that difference and model it explicitly. Routecraft's cookie precedence, timeouts, demo membership and fixture delays are teaching choices.

Use the [request timeline](http://127.0.0.1:3000/migration/timeline) to challenge the explanation. It captures local document requests from the first fixture event through HTML arrival. It excludes client navigation, hydration and paint. Use separate evidence for production latency, conversion or crawler claims.

## Adapting the capstone

See the [Summit Pass contract](../retail-lab/capstone/README.md). Preserve both learner workspaces. Coordinate changes across `dist/summit.js`, `retail-lab/capstone/`, `retail-lab/app/summit/` and `retail-lab/migration/verify-summit.mjs`. The gate definitions and receipt validation live in `retail-lab/migration/course-contract.cjs`. Regenerate the workshop contract and archive with `npm run package:lab`. Check the archive for learner edits before sharing. The report is local, unsigned evidence. A changed rubric may require a new report format.

## Adapting assessments

Use the [mission ledger](PHASE_1_AUDIT.md) to trace the technical claim, example and assessment together. Keep each case under its permanent ID in `dist/checkpoints.js`. Supply one situation, two decisions and three plausible alternatives per decision. Each alternative pairs display text with feedback. The zero-based `answer` selects the strongest choice under the stated assumptions. Give the second decision new evidence or a changed constraint. Review for cues in wording, position and length.

When changing examples, keep `tests/examples.test.mjs` aligned with the omitted application contracts and check the final Copy output. Preserve the distinction between type checks, simulated experiments and runtime evidence. Mission 28 relies on explicit self-review and a peer should challenge its claims.

## Verify the result

Run commands from the repository root. Follow internal dependency and browser installation procedures. The default setup uses Node 22, `npm ci`, `npm --prefix retail-lab ci` and `npx playwright install chromium`. Use `npm start` for live editing. The workshop, companion and local fixture use loopback ports 4100, 3000 and 4191.

| Change | Verification |
| --- | --- |
| Course, terminology or visual updates | Run `npm test` and `npm run test:e2e`. Review the home page, Field Guide, a mission, progress restore, exported brief and mobile layout. Check old terms in accessible labels and feedback. |
| Companion or shared contract | Run `npm run migration:verify` for the isolated reference build, starter rejection, paired timeline, all six Forge exercises including cart replay and product navigation, performance captures, navigation history, configured rendering, cart decisions, client imports, cache and crawler inspections, catalog recovery and product documents without JavaScript. Exercise the workbench with both API modes, two sessions, slow resolution and an outage. Confirm the untouched starter still fails `npm run migration:grade -- --mission=9`. |
| Production parity | Stop the development launcher. Run `npm run build`, then `npm run start:production`. Run `npm run compare` in another terminal. Review the heading, canonical, missing-product status and serialized fields. |
| Companion distribution | Inspect the files under `retail-lab/` before packaging. Run `npm run package:lab`, then `npm run check:package` and review `unzip -Z1 dist/retail-lab.zip`. The script uses the filesystem independently of Git tracking. |

Keep confidential discovery notes outside both app trees. Use synthetic payloads and locally simulated failures. Exclude raw cookies, customer records, internal credentials and production endpoints from exercises, screenshots and archives. Review outbound links, the published workshop transfer instructions, export contents and CI artifacts for the intended audience before sharing an internal build.
