# Enterprise context: location, cookies and visitor identity

The migration track must teach how to reason about expensive request context. The motivating example is a retail site whose preferred store and session same-day-delivery (SDD) store have different lifetimes, whose resolution path differs for anonymous and signed-in visitors, and whose visitor ID is sometimes missing or changes. These are representative constraints, not a specification of company-specific selection rules.

## What the course should help an engineer decide

1. **What must wait?** Draw cookie parsing, verified account context, location resolution and the page API as explicit dependencies. Reading a cookie and resolving a store through a slow upstream service have very different costs. Awaiting the resolver in a root layout can hold up a large subtree. Request-scoped reuse can remove duplicate work, but it does not make the first call faster.
2. **Which facts are independent?** If the existing page API requires a resolved store before returning its ordinary JSON document, its product blocks and metadata still wait. Suspense can reveal independent shell UI. Earlier product content requires a contract that can provide correct product facts earlier, or a genuine reduction in resolution latency. The course must preserve the single configuration API as the migration baseline and label alternative contracts explicitly.
3. **What does each cookie mean?** Preferred store, session SDD store, visitor attribution and authenticated account identity are separate inputs. Validate cookie hints, keep their provenance and lifetime visible, and resolve business precedence through an application-owned policy. Do not turn a visitor ID into authorization. Do not treat an absent cookie as evidence of product absence or unavailability.
4. **Who establishes missing identity?** Server Components can read request cookies but cannot set them while rendering. Cookie mutation belongs in a supported HTTP/action flow before the relevant response headers commit. Choose one identity for the current request and reuse it; avoid independent ID generation in page, metadata and resolver consumers. Persistence to a later request is a separate guarantee. See [Next.js cookies](https://nextjs.org/docs/app/api-reference/functions/cookies).
5. **What can be shared?** Keep mixed member/session results out of a public shared cache. A bounded public store or market may be a legitimate dimension for a public inventory cache; its key must include all response-affecting inputs and its freshness must match the business promise. Request reuse, cross-request caching and browser state have different lifetimes. An unstable visitor ID can fragment caches and attribution without adding correctness.
6. **How does the UI behave while unresolved?** Model pending, resolved, unavailable and timed-out outcomes explicitly. A neutral delivery placeholder must not imply that a product is out of stock. If location changes commercial facts, reconcile the correct snapshot before enabling dependent actions. Purchase services still validate current eligibility, price and stock.
7. **How do we prove improvement?** Measure parsing, account lookup, resolver latency, page API latency, duplicate calls, time to useful product content and time to a reliable fulfillment promise separately. Segment by cold/warm path, authentication class and presence of hints. Use approved low-cardinality diagnostics rather than logging visitor IDs or cookies.

## Phase 3.1 · Location and identity lab

The [interactive graph](http://127.0.0.1:3000/migration/location) models five scheduling decisions and compares them with real Next.js visits. Follow the [controlled experiments](../retail-lab/README.md#location-and-identity-lab) to distinguish a scheduling delay, an upstream contract dependency and a browser startup delay. Use the store hints to investigate identity separately from catalog caching. The demo resolver validates and prioritizes hints. It cannot reproduce a real network’s eligibility or capacity rules.

## Conditional architecture exercise

This is now implemented as a synthetic exercise in the [executable migration sequence](../retail-lab/migration/README.md). It is not an implementation of the organization's resolver. The original product comparison remains a public one-market fixture.

```mermaid
flowchart TD
    Request[Incoming request] --> Snapshot[Validated cookie and account snapshot]
    Snapshot --> Decision{Can correct public facts be read without resolved location?}
    Decision -->|No| ResolveFirst[Resolve location before the one page API]
    ResolveFirst --> Gated[Product-dependent content waits]
    Decision -->|Yes| Product[Public configuration and product facts]
    Decision -->|Yes| Fulfillment[Request-specific fulfillment resolution]
    Product --> Render[Render product and metadata]
    Fulfillment --> Panel[Reveal delivery result with pending and failure states]
```

The second branch assumes a supported contract. It must not be presented as an automatic result of adopting App Router. With Cache Components off, cookie reads make the route dynamic; with Cache Components on, runtime work needs appropriate boundaries to preserve a reusable shell. This is a separate cache-mode decision. See [cookies and rendering behavior](https://nextjs.org/docs/app/api-reference/functions/cookies).

## Scenario coverage and remaining extensions

| Scenario | Evidence the learner should produce |
| --- | --- |
| No location hints | Explicit unresolved state; no invented delivery promise; one resolution path per controlled render |
| Preferred store but no session SDD hint | Separate provenance and lifetimes; documented policy rather than implicit equivalence |
| Signed-in visitor | Verified account context; no member result reused by another session |
| Missing or changing visitor ID | A consistent request identity and explicit persistence path; attribution is separate from authorization |
| Slow resolver | A trace showing the actual blocking dependency, plus an honest comparison of which content can appear earlier |
| Resolver timeout | Bounded wait and useful recovery; no false 404 or false out-of-stock result |
| Store or identity changes during navigation | Stale responses cannot replace the newer selected context; dependent facts reconcile together |
| Cache reuse | Two-session/store fixtures that detect cross-context contamination and demonstrate correct public reuse |

Missions 9–12 execute cookie-policy, request reuse, projection, observer removal, streaming, timeout and cross-session checks. The [cache inspector](../retail-lab/README.md#cache-inspector) adds an isolated persistent-cache experiment across two sessions and two public markets. The inspector exercises a separate public configuration contract alongside a mixed response. Whether production can separate these facts depends on the upstream API. In-flight location changes and transaction-time eligibility remain future extensions.
