# One API, two routers

A companion to App Router Odyssey, chapters 2–6. Compare a simulated Northstar storefront on Next.js 16.5.2, React 19 and TanStack Query v5. Cache Components is off. The original comparison uses synthetic public products, one market, a read-only selection control and a local fixture API. It has no real accounts, checkout or external service credentials.

## Summit Pass · Integrated capstone

Use the [capstone brief and rubric](capstone/README.md) with the [local scenario builder](http://127.0.0.1:3000/summit). Your editable project lives in `capstone/workspace/`. Run `npm run capstone:grade` and import `evidence/summit.json` into the workshop for the final defense.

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

## The Forge

### 01 · Break the waterfall

Open [Break the waterfall](http://127.0.0.1:3000/migration/forge) from the workbench or the Field Guide for missions 12, 15 and 25. Install the current companion dependencies with `npm ci` before starting the app. The Forge works with both development and production builds.

1. Replay the starter at a 1,000 ms location delay. Its page API starts after location finishes, so the jacket first appears at 1,140 ms.
2. In `page.tsx`, remove the first `await` and pass the promise to Delivery. The page read now finishes at 140 ms. Scrub to that point. Why is the storefront still waiting?
3. Check the read-only `store.tsx` tab. Give Delivery its own Suspense boundary with DeliverySkeleton as fallback. Keep Product outside. At 140 ms choose **Show starter** to compare the two storefronts. Try a 40 ms lookup and a timeout.
4. Select an objective to jump to its source line. **Get a hint** offers progressive guidance, an intermediate example and a solution. Loading examples and resetting replace the draft. Editor undo restores the prior code in the current session.

The browser stores one local draft under `routecraft.forge.waterfall.v1` when storage works. It stays separate from workshop backups and mission evidence. Use synthetic code only. A browser worker parses up to 6,000 characters of TSX with Babel. The [analyzer](lib/forge/analyze.mjs) recognizes a default async page, named fixture imports, const bindings, direct reads, await, a two-item Promise.all join and a small JSX tree. It models dependencies without executing draft code, resolving imports or checking TypeScript types. Unsupported shapes pause checks and leave the last valid simulation visible.

The [simulator](lib/forge/exercise.mjs) assumes a store-independent public page API, immediate HTML release when dependencies settle, and a timeout handled inside the delivery service. It omits transport, buffering, React scheduling, hydration and paint. Practice has no effect on XP or the local workspace. Use [the measured timeline](http://127.0.0.1:3000/migration/timeline) for real HTML captures and [mission 12](migration/README.md) to verify your own implementation.

Run `node --test tests/forge.test.mjs` for analysis and timing checks. The production browser path runs in `npm run migration:verify`.

### 02 · Retire React Query

Open [Retire React Query](http://127.0.0.1:3000/migration/forge/query) from The Forge or the Field Guide for missions 6, 11 and 12. Use the production build with the fixture running. Split view shows the editable server page and client entry together. Select a file tab for more space.

1. Inspect **Query observer** and **View source**. The fixture deliberately requests the snapshot again on mount. Identify the freshness behavior that will disappear with the observer.
2. Replace prefetch with the named `load` import from `./load`. Await `load('atlas')` once, pass the model to Entry and remove PageQuery and its callback from the entry. Keep the context provider for this comparison. Watch browser re-reads and decoded JS.
3. Replace the provider and consumer with a default BuyPanel import from `./buy-panel` receiving SKU and sizes. Move Registry into the server page, passing the picker through the purchase slot. Once Entry is disconnected, changes there cannot affect the graph.
4. Compare the starter with **Server load**, **Direct props** and **Picker only**. Each example replaces both drafts. Restore the previous pair while still on the page. The current pair persists at `routecraft.forge.query.v1` in this browser. The waterfall exercise uses separate storage.
5. Open **Inspect all eight routes** to explore the same selection. Explain how to refresh the page after a store change and validate price and stock at cart time.

The [analyzer](lib/forge/query-analysis.mjs) checks the supported TSX shapes and import aliases in the [exercise](lib/forge/query-exercise.mjs). It runs locally with a 6,000-character cap per file. A mismatch keeps the last valid graph visible with a diagnostic. The graph, script sizes and size-selection test come from the corresponding prebuilt [client import fixture](#client-import-graph). No draft is compiled or sent for execution. Only the starter and selected configurations are measured, with captures reused until remeasured. This is practice. Use the workspace grader for mission evidence.

Run `node --test tests/forge-query.test.mjs` to check route matching and `npm run migration:verify` to exercise the editor and measurements.

### 03 · Fix the cache leak

Open [Fix the cache leak](http://127.0.0.1:3000/migration/forge/cache) from The Forge or the Field Guide in missions 17, 19 and 20. The browser replays eight synthetic requests against a new in-memory cache after each valid edit. The inspector and the exercise use the same catalog fixtures, cookie precedence and delivery policy.

1. Inspect request 2, then jump to the request that populated its entry. Switch the first shopper between guest and member. Which incoming values did the JSX spread overwrite?
2. Load **Visitor key** and inspect request 3. The member's identity survives the session change while the SDD cookie expires. Compare delivery with the profile preference. Try **Bypass** to see the cost of eight independent reads.
3. Load **Public only**. Compare North and South prices, then try leaving SKU out of the key instead. Explain why this exercise needs exactly three origin reads.
4. Edit the key and callback in page.tsx. Use store.tsx for the fixture contract. Keep visitor identity, preferred store and session delivery out of both keys and values. Changing prop order can hide an incorrect value while the shared entry still retains it.
5. Choose **Run safe reference** with the fixture and production app running. A fresh cache inspector run performs four Atlas requests using temporary path-scoped demo cookies and clears those cookies afterward. Expect one North miss, two hits and a South miss. Each request should perform one private location lookup. The inspector exposes visitor **source** and synthetic store names, never raw visitor cookies.

The [worker analyzer](lib/forge/cache-analysis.mjs) checks a limited TSX subset. It recognizes a key array or null for bypass, the fixture's shared callback, and the final server component props. The [replay](lib/forge/cache-exercise.mjs) uses synthetic values, no expiration and a teaching helper named `shared`. Real cache behavior is exercised separately with the [trusted implementation](lib/migration/cache-server.js). A public fetch includes SKU and market in its URL. The cache tag groups entries for invalidation. The cookie-dependent result stays request-specific. A mixed response containing private fields must bypass shared storage unless the contract provides a safe public projection.

Only use synthetic data in the draft. It stays in browser storage under `routecraft.forge.cache.v1`, separate from mission evidence. The safe reference never accepts draft code or proposed cache keys. Run `node --test tests/forge-cache.test.mjs` for policy checks and `npm run migration:verify` for the editor, trusted requests and cookie cleanup.

### 04 · Build a server registry

Open [Build a server registry](http://127.0.0.1:3000/migration/forge/config) from The Forge or the Field Guide in missions 6, 10, 12 and 15. Run the companion with its local fixture. Compare the hero and delivery times and choose a size after each edit.

1. Start with ClientRegistry. Page reads one validated document and passes the projected model and server-rendered slots across the client boundary.
2. Try **Server map**. Map `model.blocks` in API order with `key={block.id}`. Block selects a renderer from a fixed allowlist. The browser still receives the six-field model through the picker.
3. Give BuyPanel just `sku={model.sku}` and `sizes={model.sizes}`. The server renders the price. The picker owns selection state.
4. Pass the pending store lookup into `makeSlots(model, store)`. Both location blocks share the lookup. With the slow resolver, the hero should appear before delivery. This assumes a location-independent page API.
5. Expand the CMS controls. Move delivery above the picker, try an optional banner and then remove the required buy block. A bad document withholds the product. A store outage alone should leave size selection available.

The [analyzer](lib/forge/config-analysis.mjs) recognizes the exercise's TSX structure and selects a [compiled renderer](app/composition/) and wait strategy. No draft source runs or goes to the server. Use synthetic examples only. The browser saves the draft under `routecraft.forge.config.v1`. Code objectives measure the draft independently of CMS failures and mission credit.

Each new preview navigation resets local picker state. Counts come from the fixture trace and timestamps record the first visible DOM sample for each block. The client prop list describes the matched route, not a measurement of network bytes. Use the [configuration lab](http://127.0.0.1:3000/migration/config) to compare a location-dependent API. Run `node --test tests/forge-config.test.mjs` from this directory for parser checks and `npm run migration:verify` for production browser coverage.

### 05 · Protect the cart

Open [Protect the cart](http://127.0.0.1:3000/migration/forge/cart) from The Forge or from the Field Guide in missions 8, 11 and 19. Run the companion with the fixture service. A new session begins with a rendered $89 Atlas Jacket at North. Since render, pickup moved to West, the price rose to $99 and West sold out.

1. Click **Add to cart** with the starter draft. The local prediction allows the add. The actual [Server Action](app/migration/cart/[lab]/actions.js) blocks it. Expand the submitted intent and find the offer revision, quantity and operation ID. A dash in the Submitted column means the service looks up the field itself.
2. Edit the three checks in `actions.ts`. Compare the price in cents and pickup store with the server-held offer. Include units already in this cart at the current store when checking quantity. The inspector applies each valid draft to the displayed facts without submitting a second mutation. Expand the ten cases to find a counterexample.
3. Set West stock to two. Review the latest offer, then add one jacket. Set stock to zero and replay the request. The receipt still shows the original inventory at the time of the decision. Check that the subtotal stays at $99. A fresh add should fail.
4. Open the same run in another tab and change pickup. Submit from the first tab without syncing. The service checks the current session and records the mismatch.

The [analyzer](lib/forge/cart-analysis.mjs) recognizes boolean expressions inside a fixed teaching scaffold. It never executes or submits the draft. The live [cart fixture](lib/migration/cart-fixture.mjs) independently enforces its policy in a single local process. It writes synthetic cart lines only. It does not reserve inventory or place an order. Production systems need durable atomic enforcement, idempotency and checkout validation.

Reloading opens the original offer with the current session cart. **New run** starts a separate cart. Synthetic drafts persist locally under `routecraft.forge.cart.v1`, independently of mission credit. Run `node --test tests/forge-cart.test.mjs` here for parser and policy coverage and `npm run migration:verify` for the browser checks.

### 06 · Navigate between products

Open [Navigate between products](http://127.0.0.1:3000/migration/forge/navigation) from The Forge or the Field Guide for missions 2, 3, 12 and 17. Use the production build and keep a single tab per run. The editor and comparison list live in a shared layout. A client component in that layout reads the active SKU segment. This fixture starts with a shared size picker so you can reproduce state carrying over to another product.

1. Add Atlas to Compare. Select M and open Alpine. Both values follow you. Edit `tools.tsx` to key Picker by SKU. Changing the key remounts the picker immediately. Select another size, switch products and confirm that only Compare survives.
2. Change the store to West. Compare the cookie with displayed delivery and press the browser’s Back button. Inspect the product request, server render, page API read and private location counts. A restored result can show an earlier store. Back can also cause a new request.
3. Call `router.refresh()` after awaiting the store write. Switch stores again. A render can resolve delivery again while reusing the cached product. Price is independent of store in this fixture.
4. Publish a $1 price increase. Refresh alone can leave the old revision visible. Add `await expireProduct(sku)` after publishing and before refreshing. Publish again. The [Route Handler](lib/migration/navigation-control.js) expires the current SKU tag for this run. Look for an origin read and matching revisions.
5. Select any completed task to inspect its evidence. The four live tasks use the most recent 30 observations. The three code objectives cover the active draft. New run starts a new journal, catalog and cookie. Reload recreates the layout and picker but keeps the run.

The [local analyzer](lib/forge/navigation-analysis.mjs) accepts the documented handler calls and an optional SKU key in the exercise scaffold. Only fixed application behaviors run. Synthetic drafts are stored under `routecraft.forge.navigation.v1` and never sent to the server. Practice is independent of mission credit. The [navigation inspector](#navigation-lifecycle-inspector) describes request sampling and its limits. Run `node --test tests/forge-navigation.test.mjs` in this directory for policy and evidence checks and `npm run migration:verify` for actual browser history and cache behavior.

## Location and identity lab

Open [Location & identity](http://127.0.0.1:3000/migration/location) from the migration workbench, Summit Pass or the Field Guide for missions 9, 15, 17, 18 and 25. Use the production build for meaningful comparisons. The interactive graph is a dependency model. Change the strategy, select a node for its prerequisites and scrub or play the request. Arrows show which inputs each step needs. Select a comparison row to change strategy without changing shopper inputs.

### Three experiments

1. Keep the default independent API, cold public catalog and 1,000 ms resolver. Choose **Parallel join**, run a live request and pin it. Switch to **Stream delivery** and run again. Which task finished earlier, the page or the resolver? Compare the two DOM marks and inspect service events.
2. Change only the API to **Requires location**. Predict whether warming the public catalog or moving delivery to the browser can remove the wait. Try the 503 outage under both contracts. Distinguish a rejected page from a product with temporarily unavailable delivery.
3. Select **Hint + verify**, an independent warm catalog, Member B, no preferred cookie, East SDD and a missing visitor ID. Run and pin. Change the SDD hint to invalid. Explain the fallback to South, why attribution still comes from the account and why the same cache hit can accompany different delivery results. Repeat anonymously with no store hints. A completed unresolved decision prompts for a store.

### Reference model

With the defaults, time starts after request context creation. The public catalog takes 140 ms and the resolver takes 1,000 ms.

| Strategy | Product HTML | Delivery UI | What changes |
| --- | ---: | ---: | --- |
| Resolve first | 1,140 ms | 1,140 ms | Serialize both reads. |
| Parallel join | 1,000 ms | 1,000 ms | Start together, wait for both. |
| Stream delivery | 140 ms | 1,000 ms | Reveal independent public facts first. |
| Hint + verify | 140 ms | 1,000 ms | A validated session hint can label a provisional fallback. Do not offer commercial guarantees from a hint. |
| After hydration | 140 ms | 1,440 ms | Assume 300 ms to the browser effect, then start delivery. With scripts disabled it stays pending. |

The [model](lib/migration/location-plan.mjs) uses the shared demo cookie policy and fixture delays. Coupled reads force resolution first, bypass public reuse and refuse product facts on resolver failure. The controlled warm case primes one isolated upstream Atlas record before navigation. The fixture appends diagnostics after cache lookup. The picker’s location, visitor and account identity never participate in this public key. Next.js Cache Components remain off.

**Run live request** loads a real App Router [document](app/location-preview/%5Brun%5D/page.jsx) in an iframe. A setup POST writes separate synthetic HttpOnly cookies scoped to `/location-preview`. The persistent preference and visitor cookies last a day in this lab. SDD and the demo account use session cookies. Launching again replaces this lab’s visit. The workbench’s cookies are untouched. The browser strategy resolves through a second HTTP request after hydration. A separate server request may generate its own request-only visitor ID. This demo does not authenticate real accounts or authorize an order.

The parent samples visible DOM every 16 ms, skipping hidden streamed markup. Service events use their own clock. The browser measures actual client startup, with no injected 300 ms delay. Times include local scheduling and transfer. They cannot establish field LCP, indexing, checkout consistency or CDN behavior. For real Pages Router traffic use the [paired timeline](http://127.0.0.1:3000/migration/timeline). Run `node --test tests/location-plan.test.mjs` in the companion for modeled cases and `npm run migration:verify` for production browser checks.

## Performance engineering lab

Install the browser once with `npx playwright install chromium` from the companion directory after `npm ci`. Use the production commands above and open [Performance engineering](http://127.0.0.1:3000/migration/performance) for missions 15, 25 and 26. The preview models configured service waits. **Run comparison** launches real local Chromium visits. A development build includes compilation and development tooling.

### Test one change at a time

1. Select three paired samples. Start with 4G, 1,000 ms location, a store-independent API, cold catalog and fresh assets. Compare the product heading, picker mount and resolved delivery. Inspect individual pairs to see the server overlap.
2. Change only **Page API** to **Requires location**. Predict which part of the streaming advantage survives. A fast public cache still has to wait for the location decision under this contract.
3. Restore the first capture. Warm the public catalog, then also select repeat browser visits. Check origin reads, zero-transfer scripts and location calls separately. The repeat uses a primed browser context and a new document.
4. Restore the baseline and try 40 ms location, then compare network profiles at fixed location. Explain any difference between product DOM, paint and usable controls. Export the raw pairs as JSON before leaving. History holds ten completed captures in memory.

### What the two routes measure

The [Pages entry](pages/bench/pages.jsx) keeps getInitialProps, React Query and ProductContext. It trims the page before dehydration, skips mount refetch and overlaps independent reads. The [App entry](app/bench/app/page.jsx) uses a server registry, a client size picker and a Suspense boundary for delivery. They share the same configured blocks, priority image, selector, price, anonymous store hints and single page API. Both resolve West once per measured visit. The existing legacy lesson still demonstrates oversized props separately.

The [runner](lib/performance/runner.mjs) accepts fixed local targets only. Each pair uses a fresh browser and separate contexts per router, alternating the first router across pairs. Presets use Chromium network shaping between browser and storefront, with minimum latency and throughput limits. Service delays run on loopback. The viewport is 390 × 844 with host CPU speed. A warm catalog uses a per-side fixture service cache for public Atlas data (5 ms hit, 140 ms origin). The private delivery result stays request-specific. A primer uses fast location and is excluded. An independent browser-assets control keeps or discards its context, and an independent cache namespace keeps or discards its catalog read. Next.js Data Cache and CDN policy stay unchanged.

Browser marks start at navigation. A mutation observer skips hidden streamed nodes. Picker mount records an effect and the runner tests a size change after sampling. LCP is the last candidate observed by 300 ms after load and required marks, before the first input. External JS transfer includes estimated headers. Document and script bodies use encoded bytes. Service spans use a separate clock starting at request-context creation. Each metric uses its own median, with App minus Pages shown as the difference. A missing metric yields a dash. These small synthetic samples support hypotheses about direct entry. Validate deployed streaming, conversion, p75 and interaction latency with field data.

Run `node --test tests/performance.test.mjs` for presets, aggregation and cache isolation. Use `npm run migration:verify` to exercise captures, export and the size control in production.

## Navigation lifecycle inspector

Open a [new navigation run](http://127.0.0.1:3000/migration/navigation) for missions 2, 3, 12 and 17. Use a production build and a single tab per run. The lab uses real product URLs and disables link prefetch so you can compare each committed visit with the server work it caused.

1. **Choose the state owner.** Save Atlas to Compare and select M. Follow the Alpine link. Compare lives in the shared layout. The picker lives under the SKU. Select an event to inspect before and after values and the component IDs.
2. **Change the session.** Switch to West on Alpine. The control writes a run-scoped HTTP-only store cookie without refreshing the product. Use your browser’s Back button. Compare the store shown on Atlas with the cookie. An earlier server result can return with a newly mounted picker.
3. **Refresh the route.** Select a size, click **Refresh route** and compare the picker ID, store, public reads and location calls. A warm public entry can serve a new render while the private lookup runs again. Try Forward before and after refreshing. Observe the actual traffic on your build.
4. **Change the origin.** Publish a $1 price increase. Refresh the route, then expire the SKU tag and refresh again. Compare displayed and origin revisions. The public page document uses a five-minute revalidation interval per run and SKU. This exercise assumes price is independent of store.
5. **Reload the document.** Compare the new layout and picker with the previous event. The session cookie and server cache can survive. Only the last 30 observations are kept in session storage for review. They never initialize product selection or Compare.

The [client trace](app/migration/navigation/[lab]/use-trace.js) samples completed product fetches carrying `_rsc` in Resource Timing. Its first event marks document entry. The [local fixture](lib/migration/navigation-fixture.mjs) independently counts product renders, public API reads and location requests. Counts start from the run total and then show deltas. Diagnostics and control writes are excluded. Concurrent visits can combine counts, and browser timing entries may be missing. A repeated render marker alone cannot identify a particular cache. The in-lab Back and Forward buttons require adjacent entries visible through the browser Navigation API. You can also use the browser toolbar.

Run `node --test tests/navigation.test.mjs` for state comparisons and fixture isolation. Run `npm run migration:verify` to compare the inspector with Chromium traffic, exercise native history and verify freshness after tag expiry.

## Configuration-driven rendering

Open the [rendering lab](http://127.0.0.1:3000/migration/config) for missions 6, 10, 12 and 15. Use a production build for timing experiments. Each change navigates the storefront preview to a new request. Its server renderer calls the existing page service once for Atlas and starts one location lookup. The CMS controls block IDs and order. Application code owns the allowed components, validation and placement of Suspense.

1. **Isolate the delay.** Start with the slow resolver and pin the default run. Use **Before last reveal** to inspect the product while two store slots are pending. Return to live and move Delivery above the hero. Check the manifest and try selecting a size.
2. **Separate two causes of waiting.** Choose **Before rendering**. The page document can finish early, but the parent holds every block. Restore **Inside each slot**, then set the page API to **Requires location**. The service trace should show the API waiting to start. One ordinary JSON document cannot release selected fields before it arrives. A resolver outage now blocks the product. Compare with the independent contract.
3. **Move the client boundary.** Restore the slow, independent setup and switch to the client registry. Inspect the projected model and rendered slots. Delivery and the local offer still use one server promise. With a server registry, the interactive size picker receives only SKU and sizes. Compare script sizes in the separate [import graph](http://127.0.0.1:3000/migration/imports).
4. **Challenge the contract.** Try a missing store, a preferred store and the workbench cookies. The other presets use synthetic inputs without writing cookies. Try the optional banner deployment, then remove the buy block, duplicate a block ID or change the schema. The teaching preview reports invalid configurations without presenting a purchase control. This exercise does not model production error status codes.

The [renderer](app/composition/_parts/render.jsx) starts the location resolver once. Its independent mode assumes public price, sizes, copy and block order can be correct before the store is known. Only the two store slots use the result. If a real price or layout depends on store selection, preserve that dependency until the upstream contract can safely change.

The [observer](app/migration/config/observe.js) samples the same-origin preview about every 16 ms and reads a separate diagnostic trace. Gold ticks show captured fallbacks. Replay reconstructs visibility from those samples without another request. Browser scheduling, buffering and background tabs can affect observations. The fixture clock starts with request context. DOM appearance uses the frame navigation clock. Neither measures paint, hydration or production latency.

Run `node --test tests/composition.test.mjs` for projection, configuration order and version checks. Run `npm run migration:verify` for production browser checks across both registry entries.

## Transaction consistency lab

Open a [new cart run](http://127.0.0.1:3000/migration/cart) for missions 8, 11 and 19. The product panel holds a rendered Atlas Jacket offer for size M. The controls change the synthetic services behind it. **Sync services** updates only the inspection data and cart. **Refresh offer** also updates the shopper's price, pickup and stock.

1. Raise the price from $89 to $99 and click **Add to cart**. Inspect the rendered and current prices in the decision. The subtotal stays at zero. Refresh the offer to review the new price.
2. Open the same run URL in another tab of the same browser. Change pickup to West in that tab and set West stock to zero. Add in the original tab without syncing. Both the store and inventory checks should fail.
3. Restore two units at West, refresh the offer and select quantity two. Add again. Expect $198. Set stock to zero and **Replay same request**. The original success returns, and the cart stays at two units. A fresh add must check stock again.
4. Start a new run. Reduce North inventory from three to one. Adding one still succeeds. A second add exceeds availability because the cart already holds one North unit.

The five challenges track outcomes in this run, independently of course XP. Expand **Inspect the add request** to see the version, quantity and operation key. In [the service](lib/migration/cart-fixture.mjs), prices use integer cents and each version refers to a server-held offer. The cart accepts a price change in either direction only after review. Pickup follows the synthetic session, independently of visitor attribution or delivery cookies. Existing lines retain their pickup and add-time price. No stock is reserved and no order is placed. A checkout would have to validate all lines again.

The [Server Action](app/migration/cart/[lab]/actions.js) uses a run-specific HTTP-only cookie. A separate browser session cannot load the cart from its URL alone. Runs live in a single local fixture process, bounded to 64 runs, 200 offers and 100 distinct attempts per run. The cookie lasts an hour. Production needs real authorization and durable atomic enforcement of the business rules and operation key. The lab controls deliberately allow editing synthetic service data.

Run `node --test tests/cart.test.mjs` here for stale offers, invalid inputs, concurrent requests, isolation and retry conflicts. Run `npm run migration:verify` for the production browser exercise.

## Client import graph

Open the [client import graph](http://127.0.0.1:3000/migration/imports) in a production build for missions 6, 11 and 12. Eight separate App Router entry points render the same Atlas Jacket from the same configuration API. Keeping the router constant lets you isolate each change. The Pages implementation remains available at [/legacy/atlas](http://127.0.0.1:3000/legacy/atlas).

1. Select **Block registry** in the diagram and open **View source**. Follow the imports to the read-only blocks. Switch the boundary to **Size picker** and check which modules remain reachable by the browser.
2. Pin that selection as the baseline. Remove **React Query** and check the external scripts and mount re-reads. This fixture deliberately sets `refetchOnMount: 'always'`. With a server registry, only the purchase slot observes new query data. Consider how to keep sizes and the server-rendered price consistent when the product changes.
3. Remove **ProductContext**. Inspect the props crossing the boundary and try the size control on the selected route. With both dependencies gone, the picker receives just the SKU and sizes. **Change one thing** compares each edit with your current selection. The headline metrics compare against your pinned baseline.

The diagram follows static imports in the exercise files. It collapses TanStack Query into one node and omits framework internals. The browser loads each route in a separate frame and exercises its size selector. Resource Timing reports encoded and decoded external Next.js script bodies, including shared runtime and cached files. Inspect the file list for transfer estimates. Inline RSC bytes count UTF-8 script text containing the Flight queue, including wrappers, within the HTML. These measurements depend on the build and browser. They cannot establish per-module costs, CPU time or cold transfer savings.

Run `npm run migration:verify` to exercise all eight routes and independently compare the two endpoint totals against script response bodies in Chromium.

## Cache inspector

Open [a fresh cache run](http://127.0.0.1:3000/migration/cache) in production mode for missions 17, 19 and 20. Each run has a separate URL, cookie path and catalog namespace. To test two browsers against the same public entries, open the resulting URL in a private window. Take turns making requests so the counters can attribute each read.

1. **Warm the public key.** Select **Refresh route**. The hero and buy panel share one request-scoped loader result. The public catalog should need zero new reads on a warm request, while the delivery service still receives a call. Select a layer for its evidence.
2. **Switch shoppers.** Choose **Guest · West**, then **Apply & refresh**. Repeat with **Member · East**. Try rotating the guest visitor ID, then removing the same-day delivery hint. Compare visitor source, store and actual upstream counts. Every profile uses synthetic cookies. The market cookie selects a public price list independently of location.
3. **Change the contract.** Choose **Mixed response** and apply. This API returns the selected delivery store in the product configuration, so every request bypasses shared storage. Repeat the request. Compare the result with **Public + private**, where only public configuration is reusable.
4. **Find a collision.** Use **Would this key collide?** to replay recent samples. A mixed response can expose a different shopper’s store. Switch public markets and test a SKU-only key against two prices. This simulation never writes unsafe entries.
5. **Find the stale layer.** With public configuration enabled, choose **Publish revision**. Compare the open view with the origin. **Refresh route** requests a new render, which can still reuse the older document. **Expire tag** calls `revalidateTag(tag, { expire: 0 })` in a Route Handler. Refresh again to fetch the new revision. The tag targets just this run, SKU and market. The 300-second time-based revalidation policy is separate.
6. **Test Back navigation.** Visit the static size guide and inspect its production document headers. Go Back and compare render markers. The same marker means the earlier render was restored. It does not prove a new Data Cache lookup.

The live experiment uses Next.js with Cache Components off. The CDN row shows policy only. The public fetch URL includes the run, SKU and market. It receives no cookies or authorization. The fast request-only resolver uses the workbench’s synthetic precedence rules. Prices change by one dollar per publish. Only the last 64 runs live in fixture memory. A fixture restart expires old runs. Choose **New run** to start over. Development hot reload, concurrent requests and background revalidation can affect counts.

## SEO response inspector

Open the [inspector](http://127.0.0.1:3000/migration/seo) in production mode for missions 21–22. Every scenario or profile change captures a new pair. Switching views reuses that pair. Expand any row for its parsed tags and first detection time. The panel below the comparison shows selected headers, framework data and raw response text by read.

1. **Slow metadata** adds 700 ms after the catalog read in Pages `getInitialProps` and App `generateMetadata`. Start with the browser. Find the H1, title and canonical in **Initial HTML**. Open **Streamed content**, change **Through read** and check which tags arrive in the body. Compare their final placement in **Hydrated DOM**. Repeat with Googlebot and Twitterbot. Which request waits for title data before sending HTML?
2. **Slow delivery** uses the timeline’s independent page API and reference implementation. Find the pending section and its hidden replacement in the completed stream. Look for the section that remains after JavaScript runs.
3. **Missing product** compares two 404s. Inspect the robots directive, fallback and heading. Find “Product not found” inside the App Router scripts. Does it exist as an H1 at the same stage?
4. **Standard product** removes the artificial metadata delay. Compare public facts and look for redundant merchandising text in the Pages data script.

Each renderer receives an anonymous request from a loopback-only handler with an allowlisted User-Agent. Read times start at each fetch and measure decoded response reads. One read can include several server flushes or part of a tag. The inspector parses cumulative HTML without running its scripts. It labels elements under a `hidden` ancestor. This does not measure paint or CSS visibility.

The DOM comes from **separate same-origin browser navigations** using the current lab cookies, even when a crawler profile is selected. The inspector exercises and resets the size control or waits for a client commit on the missing view. Store hints can change the delivery result. The simulated profiles establish local response behavior only. Verify real crawling, previews and indexing separately. See the [Next.js metadata streaming guide](https://nextjs.org/docs/app/api-reference/functions/generate-metadata#streaming-metadata).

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
| `/recovery` | A new Atlas run fails its first read and serves valid product data on the next read. |
| `/p/slow` | The whole response takes about 1.3 seconds. |

Use a production build. Development overlays can obscure the fallback. Try adding `app/p/[sku]/loading.jsx`. Repeat the missing and slow tests. Inspect status before assuming the missing UI still means 404. The compare assertion for a pre-stream 404 is designed to expose this contract change. A shell may arrive earlier, but the page cannot show an API-derived heading until the JSON resolves.

The lab caps a successful page response at 256 KiB of decoded bytes before parsing JSON, including chunks with no declared length. The public model requires nonblank names, SEO titles and copy, unique size choices and unique, nonblank block IDs of at most 128 UTF-16 code units. These limits are fixture policy. Try changing a value in `lib/fixture.mjs` and compare the resulting error with a missing SKU. The negative cases live in `tests/contract.test.mjs`.

#### Mission 16 · Which action reaches the catalog?

1. In production mode, open [a fresh recovery run](http://127.0.0.1:3000/recovery). Check the product document status in Network. The trace shows the upstream catalog status. A 503 leaves price and size controls unavailable.
2. Choose **Reset boundary**. Watch the trace refresh time. The same single 503 remains. Reading the trace calls a separate endpoint and costs no catalog read.
3. Choose **Retry server request**. Look for the new route payload in Network, a second catalog read returning 200, and an enabled size selector. The product fetch uses `no-store`. Repeat with `/p/outage` to see why recovery needs a safe exit.

Every visit to `/recovery` creates a new run. Reloading the resulting product URL issues another read in that run. The fixture keeps the latest 100 runs in memory. The exercise uses fixed, non-indexable metadata so an error document cannot consume the second read while fetching product metadata. Ordinary product URLs still share the product loader with metadata. Run `npm run migration:verify` to exercise recovery and check ordinary Atlas and missing-product documents with JavaScript disabled.

### 4. Replace a context consumer

Introduce a size guide driven by the selected size. Keep the user interaction in the buy panel. Leave public copy in the server registry. Switch from Atlas to Alpine and check the selection resets. Explain when a variant belongs in the URL and what the ordering service must recheck before accepting a purchase.

### 5. Challenge the caching policy

Inspect the repeating string in `merchandising.unusedCopy`. The legacy query sends it to the browser. The server projection discards it. Measure both routes, then repeat with the field removed from the fixture. A synthetic field was intentionally chosen to make payload movement visible. Decoded document length does not measure compressed transfer, JS execution, user latency or revenue.

Add a second market in a branch. Update the fixture and contract, pass a validated market through every loader key, and test cross-market contamination. Do not persist a mixed user-specific response in a shared cache. Specify whether your target loses any useful focus, offline or retry behavior from the previous browser observer.

### 6. Prepare the review

Complete the decision record in the course notebook. State the pilot scope, control, measurements, failure budget, rollback owner and evidence that would reverse the decision. Use actual service and device baselines where available. A local fixture establishes behavior, not the performance effect in your production stack.

