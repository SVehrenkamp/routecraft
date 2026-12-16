# One API, two routers

A companion to App Router Odyssey, chapters 2–6. Compare a simulated Northstar storefront on Next.js 16.5.2, React 19 and TanStack Query v5. Cache Components is off. The original comparison uses synthetic public products, one market, a read-only selection control and a local fixture API. It has no real accounts, checkout or external service credentials.

## Executable migration sequence

Start at [The Crossing](http://127.0.0.1:3000/migration) and follow [migration/README.md](migration/README.md). Missions 9–12 now use editable files, real slow-location and cookie scenarios, and an isolated production/browser grader. Workspace runs produce versioned evidence to import into the course. Reference runs are comparison-only. The further exercises below remain available after the sequence.

## Run locally

Use Node.js 22 or 24 and npm. Extract the folder and run the following in its root.

```sh
npm ci
npm test
npm run build
```

In terminal A run `npm run fixture`. Leave it running. In terminal B run `npm start`, then open [the lab](http://127.0.0.1:3000). Run `npm run compare` from a third terminal to inspect decoded response sizes, headings, status, canonical URLs and surplus text. Stop the fixture and site with Ctrl+C. During edits, replace npm start with `npm run dev`. Rebuild before comparing production behavior.

The fixture listens on 127.0.0.1 port 4191. The two server renderers call it directly. Browser requests from the older implementation use a same-origin rewrite. A query observer, page component, request-scoped memoized function and a persistent server data cache have different lifetimes. Look for evidence of each before making performance claims.

## Run the workshop

### 1. Trace a direct visit and client navigation

Visit `/legacy/atlas`. Open the browser's Network panel and preserve logs. Switch products using the link. Visit `/p/atlas` directly and switch products again. Compare the page service’s numbered log with the browser trace. Separate document, code, route payload, and page API requests. In the legacy tab wait more than 15 seconds, switch away and focus it again. Compare the result with the target. Prefetch is disabled on these demonstration links to isolate navigation.

The old route prefetches in `pages/legacy/[sku].jsx`, dehydrates a query and renders a context provider. Its observer may revalidate on focus. The target shares `lib/load.js` between metadata and the page using React cache. It has no product provider, query hydration or client query observer in the App branch. The two paths coexist for comparison. A production cutover would keep a single public URL.

### 2. Add a module

Extend `lib/fixture.mjs` with a block shaped like `{ id: 'care', kind: 'care', label: 'Wash cold' }`. Write a test first. Limit label length, normalize the block into a small model and implement it in the server switch. Give the legacy renderer equivalent behavior. Confirm the new text is in both documents and does not require another fetch. Describe the release order if the CMS deploys separately from both renderers.

### 3. Deliberately break the contract

| URL | Observation |
| --- | --- |
| `/p/optional` | Omits an unsupported optional campaign and emits a warning. |
| `/p/invalid` | Missing buy block fails validation and shows recovery UI. |
| `/p/missing` | An authoritative miss returns a 404 before streaming. |
| `/p/outage` | The fixture returns 503. The page follows the error path. Its HTTP status need not match the upstream status. |
| `/p/slow` | The whole response takes about 1.3 seconds. |

Use a production build. Development overlays can obscure the fallback. Try adding `app/p/[sku]/loading.jsx`. Repeat the missing and slow tests. Inspect status before assuming the missing UI still means 404. The compare assertion for a pre-stream 404 is designed to expose this contract change. A shell may arrive earlier, but the page cannot show an API-derived heading until the JSON resolves.

### 4. Replace a context consumer

Introduce a size guide driven by the selected size. Keep the user interaction in the buy panel. Leave public copy in the server registry. Switch from Atlas to Alpine and check the selection resets. Explain when a variant belongs in the URL and what the ordering service must recheck before accepting a purchase.

### 5. Challenge the caching policy

Inspect the repeating string in `merchandising.unusedCopy`. The legacy query sends it to the browser. The server projection discards it. Measure both routes, then repeat with the field removed from the fixture. A synthetic field was intentionally chosen to make payload movement visible. Decoded document length does not measure compressed transfer, JS execution, user latency or revenue.

Add a second market in a branch. Update the fixture and contract, pass a validated market through every loader key, and test cross-market contamination. Do not persist a mixed user-specific response in a shared cache. Specify whether your target loses any useful focus, offline or retry behavior from the previous browser observer.

### 6. Prepare the review

Complete the decision record in the course notebook. State the pilot scope, control, measurements, failure budget, rollback owner and evidence that would reverse the decision. Use actual service and device baselines where available. A local fixture establishes behavior, not the performance effect in your production stack.

