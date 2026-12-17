'use strict'

// Stable mission IDs keep assessments independent of chapter order.
// Each choice pairs the decision with the explanation revealed on submission.
const Checkpoints = {
  'pages-to-app': {
    situation: "A brand pilot uses App Router. Checkout stays on Pages. Crossing into checkout resets the cart badge, but the original cart is still on the server.",
    questions: [
      {
        prompt: "What should own the count across this boundary?",
        answer: 1,
        choices: [
          ["Import the same cart provider into both roots.","The roots instantiate separate providers, even with identical imports."],
          ["Restore the cart from its session at each entry.","Crossing routers loads a new document. Both entries can recover the same authorized cart."],
          ["Persist the badge in the browser until checkout writes.","A locally saved count can outlive a sign-out or a change in another tab."]
        ]
      },
      {
        prompt: "Which test would catch a fix that works only in the original tab?",
        answer: 1,
        choices: [
          ["Return to the brand grid and inspect the restored badge after Back.","History can restore a previous document without exercising checkout entry."],
          ["Open checkout in a new tab with the same session and verify the lines.","A fresh document has no in-memory cart. Check actual line identities and quantities."],
          ["Compare the product and checkout bundles for duplicate cart modules.","Module identity cannot establish which cart each entry reads."]
        ]
      }
    ]
  },
  'segments-and-state': {
    situation: "A brand page has a filter drawer. The drawer should stay open when sort changes and close when the shopper changes brands. The site header must survive both.",
    questions: [
      {
        prompt: "Where should the reset happen?",
        answer: 0,
        choices: [
          ["Key the drawer by the brand slug inside the page.","Changing the slug resets only the local subtree. A sort edit leaves its identity alone."],
          ["Key the shared header and drawer by the full URL.","Every sort change would recreate both controls."],
          ["Keep drawer state above the brand segment in the site layout.","That owner survives brand changes unless you add a separate reset mechanism."]
        ]
      },
      {
        prompt: "A shared layout also displays the active sort. Back changes the URL but leaves its label stale. Which repair fits?",
        answer: 1,
        choices: [
          ["Pass searchParams into the existing server layout on every visit.","Layouts do not receive a fresh searchParams prop for each navigation."],
          ["Read the query in a small client label using useSearchParams.","A subscribed label can follow committed query changes inside a persistent layout."],
          ["Derive sort from the brand segment returned by useParams.","The sort lives in the query string, outside the dynamic path parameters."]
        ]
      }
    ]
  },
  'navigation-prefetch': {
    situation: "A listing exposes 96 product links. Scrolling past the grid generates product traffic and analytics records impressions as product views. Only a few links are opened.",
    questions: [
      {
        prompt: "Which change separates a visit from speculative work?",
        answer: 1,
        choices: [
          ["Count the first product request per session at the origin.","The first request may be a prefetch. This also hides repeat visits."],
          ["Count a product view when its destination commits in the browser.","A prefetched render may never be visited. Define how repeated visits are counted."],
          ["Count link clicks before dispatching the route transition.","A click can be cancelled or fail. It measures intent rather than arrival."]
        ]
      },
      {
        prompt: "You limit prefetch to links with hover or keyboard focus. Which paired measurement would justify rollout?",
        answer: 0,
        choices: [
          ["Origin reads per grid visit and click-to-product latency by device.","The change trades speculative work for possible delay after a real interaction."],
          ["Prefetch hit rate and average response time for prefetched routes.","This excludes the cold taps that may now cost shoppers time."],
          ["Direct-entry LCP and the number of anchors visible on the grid.","Neither captures the latency of a transition from the listing."]
        ]
      }
    ]
  },
  'quick-views': {
    situation: "A grid opens a product dialog through an intercepted route. Refreshing the product URL should show the full page. Navigating from the dialog to another category leaves the old dialog visible.",
    questions: [
      {
        prompt: "Which change addresses the stale dialog on client navigation?",
        answer: 1,
        choices: [
          ["Return null from the slot’s default file on an unmatched hard load.","The failure occurs during soft navigation, where an unmatched slot can retain its UI."],
          ["Match other destinations in the dialog slot with a null catch-all.","A matching null route clears a slot that would otherwise retain its active branch."],
          ["Key the modal by product SKU inside the intercepted product page.","Another category supplies no replacement product to change that key."]
        ]
      },
      {
        prompt: "The team moves @quick under catalog. The product segment p remains beside catalog. Which matcher belongs inside @quick?",
        answer: 1,
        choices: [
          ["Use (.)p to intercept a sibling of the new slot.","That targets a product segment under catalog."],
          ["Use (..)p to reach the parent’s product segment.","The slot adds no URL level. Only catalog needs to be climbed."],
          ["Use (..)(..)p to climb past the slot and catalog.","Counting the slot as a segment climbs one level too far."]
        ]
      }
    ]
  },
  'html-rsc-hydration': {
    situation: "A product heading and size selector appear in the first HTML. On a throttled phone the selector paints before it responds. A later product link changes the heading without a document request.",
    questions: [
      {
        prompt: "Which explanation fits both observations?",
        answer: 2,
        choices: [
          ["The selector ran only on the server and the browser reused its event handler.","The browser must load client code to attach behavior. Event handlers do not travel in HTML."],
          ["The initial response was a client shell and the second visit reused its HTML.","The product-specific heading was already in the initial document. A shell alone cannot explain that."],
          ["The initial preview needs hydration and later visits can merge route data.","HTML can include Client Component markup before handlers attach. Later transitions can reuse or fetch RSC."]
        ]
      },
      {
        prompt: "A change removes 40 KB of scripts but adds 90 KB to the document. What would you inspect first?",
        answer: 1,
        choices: [
          ["Compare script parse times before and after the browser hydrates.","Parse time helps explain interactivity, but cannot account for document bytes."],
          ["Compare embedded RSC props and rendered markup for the same SKU.","Moving code off the client can still increase serialized data and HTML."],
          ["Compare the number of requests made by a warm client transition.","A transition omits parts of the direct document you are investigating."]
        ]
      }
    ]
  },
  'client-boundary': {
    situation: "A markdown library dominates the product page bundle. A drawer needs local open state. Its description is public, stable and already available at render time.",
    questions: [
      {
        prompt: "Which boundary keeps the renderer off the client?",
        answer: 0,
        choices: [
          ["Pass the rendered description from the server page into the drawer.","The server creates the element. The drawer receives a slot and controls visibility."],
          ["Move the markdown import into a helper imported by the drawer.","A runtime import still joins the client graph through that helper."],
          ["Lazy-load the same renderer from the click handler in the drawer.","This defers the client download but still ships the renderer when opened."]
        ]
      },
      {
        prompt: "Now the content is expensive and only 1% of shoppers open it. How would you prove the origin work is deferred?",
        answer: 0,
        choices: [
          ["Trace the content read on unopened visits and again on first open.","A server-created slot can be computed before it is visible. Test the actual read."],
          ["Inspect the closed drawer for an empty section in the hydrated DOM.","Invisible or absent DOM does not establish when the server ran the query."],
          ["Confirm that the renderer is missing from initial JavaScript chunks.","Server code can still run eagerly even when absent from the client bundle."]
        ]
      }
    ]
  },
  'data-access': {
    situation: "Reviews take 360 ms and now require a verified product ID from a 120 ms lookup. Public category copy takes 90 ms using a category already present in the URL.",
    questions: [
      {
        prompt: "Which schedule minimizes the wait without guessing an ID?",
        answer: 1,
        choices: [
          ["Start all three together using the URL slug as the review ID.","The review service now needs the verified ID. A slug cannot satisfy that contract."],
          ["Start product and copy together. Start reviews at 120 ms.","Copy finishes at 90 ms. The lookup and reviews form a 480 ms path. The product can render before reviews."],
          ["Read copy first, then request product and its reviews in order.","Waiting for independent copy extends the critical path from 480 to 570 ms."]
        ]
      },
      {
        prompt: "Two siblings also repeat the same SDK query in one server render. Which change targets only that duplication?",
        answer: 1,
        choices: [
          ["Wrap the SDK separately in each sibling and pass identical primitive values.","Each call to cache creates a distinct memoized function."],
          ["Share one React cache wrapper and pass the same SKU and market primitives.","Both callers now use the same memoized function and matching arguments in this render."],
          ["Share the wrapper and construct a new options object inside each sibling.","Fresh object identities can miss the memoized entry despite matching fields."]
        ]
      }
    ]
  },
  'server-writes': {
    situation: "The add operation committed, but its response was lost. A retry arrives for the same cart after the public price rose. A separate browser tab may submit another add.",
    questions: [
      {
        prompt: "How should the service handle an identical retry?",
        answer: 2,
        choices: [
          ["Recheck the live price and turn the original success into a price hold.","That would tell the shopper a committed add failed. A new intent gets a fresh check."],
          ["Merge requests sharing the same SKU and size during a short time window.","Two deliberate adds can have identical product details. A time window conflates them."],
          ["Verify cart ownership and return the recorded result for the same intent.","A durable cart-scoped operation record distinguishes a retry from a new purchase intent."]
        ]
      },
      {
        prompt: "The retry now carries a different quantity under the original operation ID. What should happen?",
        answer: 0,
        choices: [
          ["Reject the conflict and require a new intent for the revised quantity.","The operation ID binds to the original request. Reuse with different input is ambiguous."],
          ["Return the original receipt and silently ignore the changed quantity.","The caller may mistake a one-unit success for approval of the larger request."],
          ["Update the original line to the new quantity under the existing ID.","That changes a previously committed operation without a new authorization and stock check."]
        ]
      }
    ]
  },
  'retire-get-initial-props': {
    situation: "After sign-in, a shopper has a valid account session and preferred store. The visitor ID rotated and the same-day store cookie expired. The public product is independent of both.",
    questions: [
      {
        prompt: "Which inputs should authorize the cart and determine same-day availability?",
        answer: 0,
        choices: [
          ["Check the account session and resolve delivery for this session.","A verified session anchors access. Preference can inform resolution, while delivery eligibility can change."],
          ["Use the replacement visitor ID and reuse the preferred store.","An analytics identifier cannot authorize a cart. Preference alone says nothing about current capacity."],
          ["Use the verified account and copy its saved store into delivery.","The account is trustworthy for identity, but a saved preference can still be ineligible today."]
        ]
      },
      {
        prompt: "The page API now requires a replacement visitor cookie. Where can the response set it?",
        answer: 1,
        choices: [
          ["In the async Server Component as soon as the missing ID is detected.","Reading cookies during rendering does not grant response mutation rights."],
          ["In a Route Handler reached by the browser before the dependent read.","The handler can issue Set-Cookie and redirect once to a fresh request. Account for the extra trip."],
          ["In an internal fetch to the page API before returning the product model.","A Set-Cookie on a nested server fetch does not automatically reach the browser."]
        ]
      }
    ]
  },
  'configuration-registry': {
    situation: "The single page API returns a new marketing tile and an unfamiliar purchase block. The contract marks the tile optional and the purchase block mandatory.",
    questions: [
      {
        prompt: "How should an older renderer handle this release?",
        answer: 1,
        choices: [
          ["Render known blocks and log both missing variants.","This preserves uptime but silently removes a required part of the purchase contract."],
          ["Skip and report the tile. Fail closed on purchase.","The contract permits dropping decoration. An incomplete purchase flow risks an incorrect order."],
          ["Use the previous buy panel and omit the new tile.","The earlier panel may lack a required consent or eligibility check."]
        ]
      },
      {
        prompt: "The new purchase block includes supplier cost and a quantity control. What should cross into the browser?",
        answer: 0,
        choices: [
          ["A validated set of quantity limits and the public SKU.","Render the rest on the server and validate the submitted quantity again at purchase."],
          ["The parsed purchase block with the cost hidden by the view.","A field sent in props is readable even when the view omits it."],
          ["The original response behind a client registry keyed by block kind.","A client registry moves the envelope and its private fields across the boundary."]
        ]
      }
    ]
  },
  'retire-react-query': {
    situation: "A product read uses React Query for two jobs. Copy is stable until publication, while a reservation count must refresh when a shopper returns to a stale tab.",
    questions: [
      {
        prompt: "Which cut removes hydration work while preserving that behavior?",
        answer: 2,
        choices: [
          ["Render both on the server and give reservations a short revalidation time.","A new server read can see fresher data. An idle tab needs a trigger to request it."],
          ["Keep the full dehydrated product and narrow the view with a selector.","Selection can reduce rerenders while the unused data still travels to the browser."],
          ["Render copy on the server and keep a small live reservation query.","One owner per read lets the interactive feature retain its focus policy while copy leaves the dehydrated cache."]
        ]
      },
      {
        prompt: "The remaining query refetches immediately on mount. Which evidence points to a freshness decision?",
        answer: 0,
        choices: [
          ["Identical keys and hydrated timestamps older than staleTime.","Stale data can refetch on mount under the usual defaults. Choose freshness according to the business requirement."],
          ["A locale present in the server key and missing in the browser key.","Those are different identities. Align the keys before adjusting freshness."],
          ["Two concurrent readers using separate QueryClient instances.","Separate caches explain duplicate reads independently of the age of an entry."]
        ]
      }
    ]
  },
  'retire-product-context': {
    situation: "A shared ProductContext owns title, size selection and delivery quotes. Navigating from boot A to boot B should clear the size but keep the cart drawer open.",
    questions: [
      {
        prompt: "Where should the team move ownership?",
        answer: 1,
        choices: [
          ["Key the containing layout with the cart and size picker by SKU.","That also remounts the drawer and loses unrelated state."],
          ["Render the title on the server and key the size panel by SKU.","Keep the drawer above the keyed panel. A changed SKU then resets only the local purchase state."],
          ["Initialize the retained panel from the new product’s default size.","An initial state value is consumed on mount. Changing props alone does not reset retained state."]
        ]
      },
      {
        prompt: "A late quote for A arrives after B while a shared quote cache stays mounted. Which safeguard applies?",
        answer: 0,
        choices: [
          ["Check quote identity and request generation.","Both the data identity and request order matter when a shopper revisits a combination."],
          ["Discard any response older than the last ten seconds.","A fast stale response can arrive inside that window."],
          ["Invalidate the quote when the old size panel unmounts.","An outstanding request can repopulate a cleared entry."]
        ]
      }
    ]
  },
  'page-data-methods': {
    situation: "Cache Components are off. Product copy is identical across shoppers. Store stock comes from a cookie. Merchandising accepts five minutes of copy reuse across requests.",
    questions: [
      {
        prompt: "Which policy fits the route?",
        answer: 0,
        choices: [
          ["Cache the public fetch for 300 seconds and read stock per request.","A request-rendered route can still reuse an explicitly cached independent public fetch."],
          ["Give the route a 300-second interval and fetch both in one personalized POST.","A route interval does not split the mixed response into public and private fields."],
          ["Wrap the copy loader in React cache and fetch stock separately.","React cache can deduplicate within a render. It cannot provide the requested cross-request reuse."]
        ]
      },
      {
        prompt: "The API now returns copy and loyalty pricing together. What keeps shared storage safe?",
        answer: 2,
        choices: [
          ["Cache the response by SKU and filter the loyalty fields in the component.","Filtering happens after another shopper’s response has already been reused."],
          ["Add a loyalty invalidation tag alongside the product tag.","Labels for eviction cannot partition shoppers."],
          ["Fetch privately and cache only independently verified public data.","Ensure the raw mixed response never enters the shared cache. Reestablish a public contract before reuse."]
        ]
      }
    ]
  },
  'catalog-static-paths': {
    situation: "A catalog has four million products. Only the top 5,000 fit the build budget. A newly launched valid SKU must work before the next build. Cache Components are off.",
    questions: [
      {
        prompt: "Which route plan meets the launch requirement?",
        answer: 2,
        choices: [
          ["Generate the hot set and set dynamicParams to false.","A valid SKU outside the generated list would receive a 404."],
          ["Generate every SKU with a short revalidation interval.","Revalidation does not reduce the initial enumeration and rendering cost."],
          ["Generate hot paths and allow remaining params on demand.","A partial build list limits work. The route must still look up unknown SKUs and handle genuine misses."]
        ]
      },
      {
        prompt: "The first long-tail request succeeds. How would you verify the intended reuse policy?",
        answer: 0,
        choices: [
          ["Correlate repeat production hits with origin traces.","A successful render proves availability. Separate route reuse from reuse of the underlying data."],
          ["Check that the new path appears in the next build’s hot list.","That observes a different build and says little about the current runtime."],
          ["Confirm generateStaticParams ran during the original build.","The build log cannot establish whether a runtime response gets reused."]
        ]
      }
    ]
  },
  'stream-critical-path': {
    situation: "An API returns ordered blocks in 140 ms. Delivery resolution takes 1,000 ms and can start immediately. Only the delivery block needs its result.",
    questions: [
      {
        prompt: "What gets the title out early while preserving order?",
        answer: 1,
        choices: [
          ["Resolve both reads in parallel before mapping blocks into Suspense.","Parallel work shortens the total but still holds the title until the slower read finishes."],
          ["Start both reads and await delivery inside its own Suspense boundary.","The registry can place the fallback in order as soon as configuration arrives."],
          ["Await delivery in the page and wrap the resolved delivery element.","The parent has already paid the wait before React can render the fallback."]
        ]
      },
      {
        prompt: "The API starts waiting for delivery internally. The page still has the boundary. What should change first?",
        answer: 2,
        choices: [
          ["Move the existing boundary one component closer to the page root.","A broader fallback still lacks the title hidden inside the pending response."],
          ["Preload the delivery client bundle alongside the product image.","Earlier JavaScript cannot release bytes held by the upstream service."],
          ["Let the same API return the ordered plan before delivery settles.","React needs access to the title before it can reveal it. Preserve the logical contract while separating readiness."]
        ]
      }
    ]
  },
  'failure-recovery': {
    situation: "A crawler must get an HTTP 404 for an unknown SKU. Stock is slow and sometimes returns a 503 for valid products.",
    questions: [
      {
        prompt: "Which work belongs before the first possible flush?",
        answer: 2,
        choices: [
          ["Stream the product fallback and call notFound after lookup.","Once a successful status has been sent, the missing UI cannot change it to a 404."],
          ["Treat stock lookup failure as evidence the product is missing.","An outage would make valid catalog pages disappear for crawlers."],
          ["Verify existence and distinguish absence from outage.","A definitive miss can produce a 404 before headers commit. Stream slow optional stock separately."]
        ]
      },
      {
        prompt: "A parent loading file flushes earlier than expected. Which test catches the regression?",
        answer: 1,
        choices: [
          ["Verify the missing product heading after hydration on a direct request.","A correct heading can appear in a streamed response with status 200."],
          ["Delay a definite miss and assert the document status on a direct request.","This exercises the race with the earliest fallback. Inspect the body separately for the missing view."],
          ["Assert the retry boundary appears when stock returns a 503.","That exercises dependency recovery for an existing SKU."]
        ]
      }
    ]
  },
  'cache-layers': {
    situation: "A public price feed varies by SKU and market. Two markets return the same cached price. Merchandising wants one purge per SKU across markets.",
    questions: [
      {
        prompt: "Which design supports both isolation and a single purge?",
        answer: 2,
        choices: [
          ["Keep one fetch URL and attach a different cache tag per market.","A tag labels stored data for invalidation. It cannot create the required market identity."],
          ["Use one SKU cache entry and format its amount in the local currency.","Changing the presentation of an amount does not select the correct price book."],
          ["Put market in the fetch URL and tag both entries by SKU.","The request identity partitions values. A shared label groups them for invalidation."]
        ]
      },
      {
        prompt: "The key is fixed. A refresh requests a new RSC payload but the server fetch still hits old data. Where should the team act?",
        answer: 2,
        choices: [
          ["Call router.refresh again when the payload finishes merging.","Repeated client refreshes do not expire the server entry."],
          ["Remount the price component with the market as its React key.","A remount changes local state while the upstream cache remains valid."],
          ["Invalidate the tagged server data at publication.","A fresh route request can still consume a valid server cache entry."]
        ]
      }
    ]
  },
  'cache-components': {
    situation: "With Cache Components enabled, a catalog page has shared copy and a delivery estimate derived from a session cookie. The build should prerender the public copy for a known product URL.",
    questions: [
      {
        prompt: "Which boundary meets that goal?",
        answer: 0,
        choices: [
          ["Cache public copy and read the cookie in a suspended delivery child.","Runtime inputs stay outside the shared scope. The prerender can include a delivery fallback."],
          ["Read cookies at the page root and suspend only the resulting string.","The runtime dependency occurs before the boundary, preventing the intended prerender."],
          ["Read cookies inside the shared cached function and return only copy.","A shared use cache scope cannot read request cookies directly, even if the return value omits them."]
        ]
      },
      {
        prompt: "A custom profile has stale 60, revalidate 300 and expire 3600. A server request arrives at 310 seconds after creation with no intervening refresh. What can happen?",
        answer: 0,
        choices: [
          ["The server can serve the entry and refresh it in the background.","The revalidation interval has elapsed and the entry is still within its expiration window."],
          ["The server must block because the client stale window elapsed.","The client reuse window does not determine server expiration."],
          ["The server waits for hour one before seeking a newer value.","Expiration is the outer limit. Revalidation can begin earlier."]
        ]
      }
    ]
  },
  'cache-invalidation': {
    situation: "An editor changes product copy in a Server Action and must immediately read the committed value. Public readers of webhook updates can tolerate one stale response.",
    questions: [
      {
        prompt: "Which invalidation policy fits these two paths?",
        answer: 2,
        choices: [
          ["Use revalidateTag with max in both paths after the write commits.","The editor could see the prior value while the refresh runs."],
          ["Use updateTag in the webhook and refresh the editor’s client router.","updateTag requires a Server Action. Client refresh alone cannot expire cached server data."],
          ["Use updateTag after commit and revalidateTag with max for the webhook.","An action can expire a tag for the next read. The max profile permits stale-while-revalidate."]
        ]
      },
      {
        prompt: "A recall webhook now requires the next server read to wait for new data. Which change meets that local requirement?",
        answer: 2,
        choices: [
          ["Switch to the single-argument revalidateTag form for future releases.","That legacy immediate-expiry form is deprecated. Choose the supported explicit policy."],
          ["Return a no-store header on the webhook acknowledgment.","The acknowledgment and the catalog entry are separate resources."],
          ["Use revalidateTag with an explicit expire of zero in the handler.","Immediate expiry addresses the next matching read. Check propagation to other caches independently."]
        ]
      }
    ]
  },
  'cdn-delivery': {
    situation: "A CDN returns a component payload on a product document request. Direct origin tests return the right representation. Two app instances sit behind the CDN.",
    questions: [
      {
        prompt: "What is the safest immediate mitigation?",
        answer: 1,
        choices: [
          ["Key by pathname and normalize away framework query strings.","Document and navigation requests can share a pathname while requiring different bodies."],
          ["Bypass edge reuse until variant keys are verified.","Recheck framework variation headers, query parameters and private response rules before restoring reuse."],
          ["Purge the path and refill it with a browser document request.","Priming temporarily chooses one representation. The collision remains."]
        ]
      },
      {
        prompt: "With the CDN bypassed, a tag purge reaches instance A while B serves old data. What should you test?",
        answer: 0,
        choices: [
          ["Trace invalidation delivery and entry versions on both instances.","Local caches can diverge. Verify shared storage or coordinated invalidation with per-instance evidence."],
          ["Compare browser history entries before and after the purge.","Origin responses already disagree without relying on the browser."],
          ["Align the CDN time to live with the server cache interval.","The discrepancy persists while that cache is bypassed."]
        ]
      }
    ]
  },
  'metadata-canonicals': {
    situation: "A legacy slug redirects to the current product. Campaign links add tracking parameters. The parent layout supplies a default social image and site name.",
    questions: [
      {
        prompt: "How should the page choose its canonical URL?",
        answer: 0,
        choices: [
          ["Use the resolved product and market policy.","Aliases and tracking links should converge on the intended indexable URL for the selected market."],
          ["Use the request URL after dropping its campaign parameters.","A cleaned URL can still contain an obsolete alias."],
          ["Use the site root from the parent layout’s metadataBase.","The base resolves relative URLs. It cannot identify an individual product."]
        ]
      },
      {
        prompt: "The page now supplies an Open Graph title and loses the site image. Which repair survives metadata composition?",
        answer: 1,
        choices: [
          ["Move the parent image declaration to a higher shared layout.","A later Open Graph object can still replace the earlier one."],
          ["Include the intended parent image in the page’s Open Graph object.","A child defining the same nested field replaces that object. Carry forward the desired fields explicitly."],
          ["Set the canonical URL to an absolute address on the product page.","URL resolution cannot restore a missing metadata field."]
        ]
      }
    ]
  },
  'bot-rendering': {
    situation: "Slow metadata appears late for a browser. A social preview crawler reads only the initial head. The CDN is enabled.",
    questions: [
      {
        prompt: "Which comparison isolates the cause of a missing card?",
        answer: 1,
        choices: [
          ["Compare the hydrated DOM from two browser viewport widths.","Hydration can conceal the position of metadata in the response a crawler received."],
          ["Capture raw responses for both agents at origin and edge.","Compare head placement, timing and cache variation. HTML-limited agents may receive blocking metadata."],
          ["Fetch the final body twice with the same browser user agent.","Repeated requests exercise cache warmth while leaving agent handling untested."]
        ]
      },
      {
        prompt: "The HTML-limited agent gets a complete head at origin but a cached browser response at the edge. What should change?",
        answer: 2,
        choices: [
          ["Add the agent to the framework’s blocking list at origin.","Changing an already correct origin classification misses the edge collision."],
          ["Update the title with a client effect when the route mounts.","An agent without JavaScript will never run that effect."],
          ["Bypass or partition the conflicting response variants at the edge.","Origin behavior is already correct. Verify both cache fill orders before re-enabling reuse."]
        ]
      }
    ]
  },
  'product-variants': {
    situation: "Blue and red boots have distinct indexable URLs and different public prices. Signed-in shoppers may also see a private discount.",
    questions: [
      {
        prompt: "Which structured data policy matches these pages?",
        answer: 2,
        choices: [
          ["Publish the lowest member price on both pages under a shared SKU.","That price may be unavailable to a crawler or to the shopper viewing a specific variant."],
          ["Canonicalize both colors to blue and publish the full range there.","That conflicts with the decision to index both variant URLs independently."],
          ["Group the variants and describe each public offer on its matching page.","Use stable variant identifiers and group relationships. The public offer should agree with visible content."]
        ]
      },
      {
        prompt: "A supplier name contains a closing script tag. What should the regression test verify?",
        answer: 2,
        choices: [
          ["JSON.parse accepts the serialized product before it enters the page.","Valid JSON can still terminate an HTML script element."],
          ["The hydrated title displays the original name as escaped text.","The visible title and embedded JSON use different rendering contexts."],
          ["Check for raw < characters and round-trip the name.","Escaping the delimiter in serialized JSON protects the HTML context while preserving the original string."]
        ]
      }
    ]
  },
  'crawl-surface': {
    situation: "A category has infinite scroll and millions of sort and filter combinations. Search should discover every product and a curated set of facet pages.",
    questions: [
      {
        prompt: "Which change provides a bounded discovery path?",
        answer: 2,
        choices: [
          ["Put the next cursor on the scroll event and list every sort in the sitemap.","Scrolling may never occur and redundant sort URLs multiply the crawl surface."],
          ["Canonicalize every numbered page to page one and link only the first batch.","Later pages contain distinct products. Collapsing them weakens discovery."],
          ["Expose linked page URLs and allowlist indexable facet combinations.","Crawlers can follow ordinary links. Stable pagination and intentional facets constrain the crawl space."]
        ]
      },
      {
        prompt: "A market has 120,000 canonical URLs, each small enough for the byte limit in equal shards. What should release checks require?",
        answer: 0,
        choices: [
          ["Check three or more shards for size and coverage.","Each file is limited to 50,000 URLs and 50 MB uncompressed. Verify the union against the catalog."],
          ["Two equal shards with compression and one index file.","Compression cannot raise the per-file URL count limit."],
          ["One sitemap per router containing 60,000 distinct URLs each.","Router ownership does not affect sitemap limits."]
        ]
      }
    ]
  },
  'shopper-performance': {
    situation: "Mobile TTFB improved by 400 ms. The hero remains the LCP element. Its request starts after hydration, and tapping a size triggers a long main-thread task.",
    questions: [
      {
        prompt: "Which change directly targets the observed LCP delay?",
        answer: 2,
        choices: [
          ["Extend the copy cache lifetime to reduce server work further.","The measured gap is between receiving the page and discovering the resource."],
          ["Preload the carousel script to accelerate client image creation.","Earlier script delivery keeps discovery dependent on execution and adds competition."],
          ["Expose the hero in early HTML with accurate responsive sizing.","Reduce discovery delay first. Check the waterfall and the resulting candidate before adding priority hints."]
        ]
      },
      {
        prompt: "LCP recovers but field INP still regresses. What evidence should guide the next cut?",
        answer: 0,
        choices: [
          ["Trace input delay, processing and presentation.","Profile the long task and the next paint to identify the work affecting responsiveness."],
          ["Compare server render times for warm and cold image requests.","Those timings cannot attribute an interaction’s main-thread delay."],
          ["Compare total JavaScript bytes between the two release bundles.","Bytes are a useful budget. They cannot isolate which task delayed this paint."]
        ]
      }
    ]
  },
  'migration-instrumentation': {
    situation: "The App cohort includes mostly desktop shoppers arriving via prefetched links. Pages receives more mobile document loads. Overall p75 LCP favors App.",
    questions: [
      {
        prompt: "What comparison would support an architectural decision?",
        answer: 1,
        choices: [
          ["Average daily p75 values after dropping low-volume days.","Percentiles do not combine correctly by averaging daily cutoffs."],
          ["Recompute p75 within matched device and entry cohorts.","Compare equivalent populations and use route-transition metrics separately from document LCP."],
          ["Weight the two overall p75 values by total visits.","A single summary per router cannot recover the hidden cohort distributions."]
        ]
      },
      {
        prompt: "Origin reads double while completed navigations hold steady. What should instrumentation distinguish first?",
        answer: 2,
        choices: [
          ["Signed-in users by raw visitor ID across every event.","An unstable identifier adds privacy risk and cannot classify speculative traffic."],
          ["Counts of rendered product components per successful order.","Renders can repeat or be abandoned. They do not identify the source of extra network work."],
          ["Trace prefetch, navigation and repeated work.","Separate speculative work from real visits and correlate upstream spans without logging raw identity."]
        ]
      }
    ]
  },
  'canary-rollback': {
    situation: "A canary serves one product family across both routers. Returning shoppers report alternating implementations. Support needs a reversible rollout and comparable cohorts.",
    questions: [
      {
        prompt: "Which assignment strategy best supports the pilot?",
        answer: 1,
        choices: [
          ["Randomize at the edge for each request to balance sample counts.","The same journey can cross variants and contaminate attribution."],
          ["Use stable cohort routing with a tested override to Pages.","Keep routing consistent across entry paths, check cache separation and rehearse the override."],
          ["Assign on hydration after both implementations render their shells.","The document and crawler have already received a response by then."]
        ]
      },
      {
        prompt: "Rollback works for new visits but old tabs still submit a previous action. What should the drill cover?",
        answer: 2,
        choices: [
          ["Purge all cached HTML and rerun the new-visitor smoke test.","Open tabs retain code and form references even after an HTML purge."],
          ["Lower the rollout percentage and check aggregate error rate.","A smaller exposed population can hide the same failure."],
          ["Test old-tab writes during a rolling deployment.","Handle version mismatch, safe recovery and duplicate protection while the previous client is still active."]
        ]
      }
    ]
  },
  'architecture-review': {
    situation: "A pilot improves mobile p75 LCP by 350 ms. Confirmed wrong-store orders exceed the agreed stop threshold. Revenue is flat and the rollback path has been rehearsed.",
    questions: [
      {
        prompt: "Which recommendation belongs in the executive review?",
        answer: 0,
        choices: [
          ["Roll back the affected cohort and investigate transaction validation.","The correctness guardrail was agreed in advance. Preserve the performance evidence for a later pilot."],
          ["Keep exposure fixed until revenue shows a statistically reliable drop.","A financial aggregate cannot overrule a confirmed order correctness breach."],
          ["Expand to signed-in shoppers because their store preference is stable.","A preference alone cannot prove eligibility or consistent selection at commit."]
        ]
      },
      {
        prompt: "What evidence would justify reopening the pilot?",
        answer: 0,
        choices: [
          ["Verify the race is blocked at commit and rerun a capped pilot.","Assign an owner and retain stop criteria. Verify both the causal fix and its behavior under exposure."],
          ["Show that median delivery resolution now finishes before the buy panel loads.","A median leaves tail races possible, including a store change after render."],
          ["Present a larger mobile speed gain and a lower average cart error rate.","An aggregate can hide the precise cohort and failure that triggered rollback."]
        ]
      }
    ]
  }
}
function gradeDecisions(questions, selections) {
  return questions.map((question, i) => selections[i] === question.answer)
}

