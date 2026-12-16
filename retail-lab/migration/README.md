# The Crossing: executable migration sequence

Edit real source, run the application, and bring behavioral evidence back to missions 9–12. All data and cookie names are synthetic. The original `/legacy/atlas` and `/p/atlas` comparison remains available.

## Start

From the full Routecraft project root:

```sh
npm ci
npm --prefix retail-lab ci
npx playwright install chromium
npm start
```

Open [the workbench](http://127.0.0.1:3000/migration). The workshop is at port 4100. If you downloaded the standalone `retail-lab.zip`, run `npm ci` and `npx playwright install chromium` inside its extracted `retail-lab` folder, then use `npm run fixture` and `npm run dev` in separate terminals.

`migration/workspace/` is your editable implementation. It begins with deliberately flawed but runnable code. `migration/starter/` preserves the original exercise; `migration/reference/` contains a completed solution for comparison. Use the workbench to select **My editable workspace** or **Reference**. Reference runs cannot unlock workshop labs.

## Trace the wait

Open the [request timeline](http://127.0.0.1:3000/migration/timeline) for a fresh pair of Atlas document requests using the current synthetic cookies. To choose different hints, set the persona and stores in the workbench and choose **Compare these conditions on the timeline**. Select **Reference** for the completed App Router solution. **My workspace** runs your actual edits, including any remaining cookie or rendering bugs.

1. Start with the slow resolver and independent page API. Drag the playhead between the two product diamonds. Select **Product HTML** in each lane to inspect the dependency and its source file. The Pages implementation starts the calls in parallel but returns both through `getInitialProps`. The reference streams product HTML while delivery waits inside Suspense.
2. Select **Requires location**. In both implementations the configuration read now depends on the location decision. Look for the purple bar moving to the right of the amber one.
3. Try **Fast** with the independent contract. If the location result beats the page read, the Pages join adds no extra wait. Compare a timeout or a service failure under both contracts. An independent product can survive a delivery outage.
4. Compare your workspace before and after mission 12. Play and pause reuse the captured samples. Changing a setting or choosing **Run again** records a fresh pair.

Each lane starts at its first fixture event after cookie parsing. The browser and fixture must run on the same machine. Stripes show the resolver duration for a coupled read, or the remaining resolver wait after the independent Pages configuration is ready. This is a dependency interval measured at the fixture. Other waits in editable code require inspection. Diamonds mark when the browser reads actual HTML tags from the response stream. Compilation, compression, buffering and scheduling can affect arrival. The capture excludes hydration, paint, focus refetches and client navigation.

The timeline opts into location work on `/legacy/atlas?timeline=1` and compares it with `/migration/reference/atlas` or `/migration/workspace/atlas`. Ordinary `/legacy/atlas` and `/p/atlas` retain their public catalog comparison. Both timeline lanes share the fixture operations in `lib/migration/operations.mjs`. The Pages join lives in `lib/migration/pages-comparison.mjs`.

## Declared fixture policy

This small policy illustrates the class of problem; it does not reproduce your organization's resolver or authenticate users.

| Input | Meaning and policy |
| --- | --- |
| `rc_lab_preferred` | A validated persistent hint. Allowed stores are `store-north`, `store-south`, `store-east`, `store-west`. An explicit valid cookie wins over the demo profile preference. |
| `rc_lab_sdd` | A separate session hint. It chooses the delivery store when valid, without overwriting the preferred store. It has no persistent Max-Age. |
| `rc_lab_demo_session` | An allowlisted fixture selector: `member-a` or `member-b`. These local personas have account attribution IDs and profile preferences. This cookie is not production authentication. |
| `rc_lab_visitor` | Attribution only. Accept the bounded `lab-...` format. The demo account's ID wins for a member persona; otherwise reuse a valid cookie or generate a request-only ID. A visitor ID never creates membership. |

Cookie writes happen in the workbench's POST session route before a redirect. A direct visit without a visitor cookie uses a request-only ID and does not pretend it persisted it. A missing store hint yields an unresolved delivery state, not invented inventory or a product 404. The simulated service takes 1,000 ms; the server's request budget is 1,500 ms. The timeout scenario exceeds that budget, and the unavailable scenario returns 503.

## 9: own the request snapshot

Edit `workspace/context.mjs` and `workspace/request-context.js`.

- Validate the two store hints independently using `lib/migration/policy.mjs`.
- Reconcile the declared account/cookie/request visitor sources without treating attribution as authorization.
- Export one module-level React `cache` wrapper. Metadata, the page and the loader call the same function with the same primitive run ID. Do not use a process-wide cache for private context.
- Inspect the actual request trace: a successful controlled render should create one snapshot and make one page API read. The diagnostic HTTP event is local instrumentation, not a production observability prescription.

```sh
npm run migration:grade -- --mission=9
```

## 10: project the configuration document

Edit `workspace/model.mjs`. The existing `lib/page-contract.mjs` normalizer can be reused.

Reject incompatible envelopes, wrong product identity, duplicate block IDs and missing required purchase blocks. Preserve supported API order and tolerate the known optional campaign. Discard internal diagnostic and unused merchandising fields before crossing a client boundary. The fixture includes a synthetic sentinel to make a leak observable in the real HTML/RSC response.

```sh
npm run migration:grade -- --mission=10
```

## 11: retire the browser snapshot and product provider

Replace `workspace/product-view.jsx` with a server-rendered allowlist of normalized blocks. Use `app/migration/ui/buy-panel.jsx` as the narrow client leaf and key it by product identity. Keep only SKU and size options in that client control.

The starter really creates a QueryClient, dehydrates/restores its snapshot, mounts an observer, and distributes the model through ProductContext. Remove that ownership path together. The grader observes actual mount/focus requests and navigates from Atlas to Alpine after selecting a size. The query observer's endpoint exists to expose the old behavior, not as a recommended target API.

```sh
npm run migration:grade -- --mission=11
```

Review the imports and the server/client boundary yourself as well: behavioral checks cannot prove that every unused library or provider has been removed. Explain what replaces background freshness checks and where a real cart service must verify price, stock and eligibility.

## 12: move only the supported fulfillment wait

Edit `workspace/experience.jsx`. The starter awaits fulfillment before returning product UI. Move the unresolved wait to an async child under Suspense, with the supplied neutral fallback and explicit terminal states. Keep public product facts outside that boundary.

Compare both contracts in the workbench:

- **Independent:** the configuration API can supply public facts before store resolution. Product markup can arrive early, then the private delivery result.
- **Coupled:** the same configuration endpoint requires a completed location decision. Its product response still waits. Suspense cannot undo this service dependency.

Both modes retain one configuration document. The independent mode uses the existing separate location operation for delivery; allowing the page API to operate without its result is an explicit contract change. The fixture always keeps page reads no-store. Cache Components and a persistent public data cache are separate experiments.

```sh
npm run migration:grade -- --mission=12
```

The grader verifies actual streamed HTML ordering, the coupled service trace, timeout/503 recovery and two different session contexts using the same URL and visitor attribution ID. These local arrival times are not LCP, field latency, compressed transfer or business results. Proxies can buffer streams; repeat the experiment through your real delivery path before claiming an improvement.

## Bring back evidence

Grading includes the preceding stages. The runner builds `.next-migration`, starts its own loopback fixture and Next server on temporary ports, and cleans them up. It leaves the normal dev/production app and your source files alone. Avoid editing during grading; rerun after changes.

Only fully checked stages produce receipts in `evidence/mission-9.json` through `mission-12.json`. In the matching workshop Lab, choose **Import workspace evidence**, then complete the checkpoint. The receipt includes a timestamp and digest of the five editable files. Evidence survives progress backup/export.

These are local, self-paced behavioral receipts, not signed credentials. They attest to a checked snapshot, not future edits. Reference receipts, failed checks, wrong mission IDs and incompatible suite versions are rejected by the course.

To verify the teaching harness without solving your workspace:

```sh
npm run migration:verify
```

That command verifies the reference and confirms that the original starter fails key checks. It never writes importable workspace evidence. To start over, back up your work and copy the corresponding files from `starter/`; the grader never resets files for you.
