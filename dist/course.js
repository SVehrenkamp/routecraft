'use strict';
const chapters = [
 ['App Router Foundations','The Trailhead','Map the old storefront to a new route tree.', 'Pathfinder'],
 ['Server & Client Components','The Signal Tower','Trace a render, draw the client boundary and protect the data layer.', 'Boundary Keeper'],
 ['Rendering & Streaming','The Aqueduct','Design the critical path for a real product page.', 'Stream Weaver'],
 ['Caching & Revalidation','The Crystal Vault','Choose what can be shared, for how long and with whom.', 'Cache Keeper'],
 ['SEO & Crawler Behavior','The Beacon','Protect discovery, status codes and product identity.', 'Beacon Keeper'],
 ['Production Architecture','The Citadel','Prove performance, rehearse rollback and defend the design.', 'Route Architect']
];
const D = {
 migrate:['App Router migration','https://nextjs.org/docs/pages/guides/migrating/app-router-migration'],
 upgrade:['Next.js 16 changes','guides/upgrading/version-16'],
 layout:['Layouts','api-reference/file-conventions/layout'],
 folder:['Project structure','getting-started/project-structure'],
 template:['Templates','api-reference/file-conventions/template'],
 parallel:['Parallel routes','api-reference/file-conventions/parallel-routes'],
 intercept:['Intercepting routes','api-reference/file-conventions/intercepting-routes'],
 nav:['Navigation','getting-started/linking-and-navigating'],
 router:['useRouter','api-reference/functions/use-router'],
 search:['useSearchParams','api-reference/functions/use-search-params'],
 rsc:['Server & Client Components','getting-started/server-and-client-components'],
 fetch:['Fetching data','getting-started/fetching-data'],
 secure:['Data security','guides/data-security'],
 mutations:['Mutating data','getting-started/mutating-data'],
 bff:['Backend for frontend','guides/backend-for-frontend'],
 handler:['Route Handlers','getting-started/route-handlers'],
 proxy:['Proxy','api-reference/file-conventions/proxy'],
 params:['generateStaticParams','api-reference/functions/generate-static-params'],
 stream:['Streaming','guides/streaming'],
 loading:['loading.js','api-reference/file-conventions/loading'],
 errors:['Error boundaries','api-reference/file-conventions/error'],
 missing:['Not found','api-reference/file-conventions/not-found'],
 oldcache:['Caching without Cache Components','guides/caching-without-cache-components'],
 cache:['Cache Components','api-reference/config/next-config-js/cacheComponents'],
 usecache:['use cache','api-reference/directives/use-cache'],
 life:['cacheLife','api-reference/functions/cacheLife'],
 tag:['revalidateTag','api-reference/functions/revalidateTag'],
 update:['updateTag','api-reference/functions/updateTag'],
 path:['revalidatePath','api-reference/functions/revalidatePath'],
 prefetch:['Partial Prefetching','api-reference/config/next-config-js/partialPrefetching'],
 cdn:['CDN integration','guides/cdn-caching'],
 hosting:['Self-hosting','guides/self-hosting'],
 meta:['generateMetadata','api-reference/functions/generate-metadata'],
 bots:['HTML-limited bots','api-reference/config/next-config-js/htmlLimitedBots'],
 schema:['JSON-LD','guides/json-ld'],
 map:['generateSitemaps','api-reference/functions/generate-sitemaps'],
 variant:['Google · Product variants','https://developers.google.com/search/docs/appearance/structured-data/product-variants'],
 canon:['Google · Canonicals','https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls'],
 pages:['Google · Pagination','https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading'],
 facets:['Google · Facets','https://developers.google.com/crawling/docs/faceted-navigation'],
 block:['Google · noindex','https://developers.google.com/search/docs/crawling-indexing/block-indexing'],
 maps:['Google · Sitemaps','https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap'],
 image:['Image optimization','api-reference/components/image'],
 metrics:['useReportWebVitals','api-reference/functions/use-report-web-vitals'],
 vitals:['Web Vitals','https://web.dev/articles/vitals'],
 trace:['Instrumentation','guides/instrumentation'],
 cookies:['cookies','api-reference/functions/cookies'],
 reactCache:['React · cache','https://react.dev/reference/react/cache'],
 test:['Playwright','guides/testing/playwright']
}
const missions=[];
function lesson(uid,title,min,story,concepts,file,code,read,experiment,lab,q,insight,refs){
 const id=missions.length
 missions.push({uid,id,c:Math.floor(id/4),title,min,story,concepts,file,code,read,experiment,lab,q,insight,refs:refs.split(' ')})
}
const board=(title,goal,...rows)=>({type:'board',title,goal,rows})
const patch=(title,goal,source,...rows)=>({type:'patch',title,goal,source,rows})
const sim=(key,title,goal)=>({type:'sim',key,title,goal})
lesson('pages-to-app','From Pages to App Router',13,
'Northstar Outfitters is six weeks from a holiday launch. Its product pages are fast and profitable. You own the migration. What can you change without gambling the checkout?',
[
'Start with a request|A shopper opens ~/p/atlas~. Today ~pages/p/[sku].tsx~ selects a React page. Its ~getInitialProps~ reads a single page API for layout, content and product data on direct entry. On Pages client navigation the hook can also run in the browser. A React Query cache and a product provider distribute the snapshot. The server sends HTML, then React connects browser behavior in a process called hydration. That first view is your baseline.',
'Change the unit of work|In ~app~, folders describe URL segments. A ~page.tsx~ supplies the leaf UI and shared layouts wrap it. Server Components can load data close to where it is used. You can still serve HTML on a direct visit. Moving files alone guarantees neither faster rendering nor less JavaScript.',
'Draw the migration boundary|Next.js 16 can run ~pages~ and ~app~ side by side. Give each public path one owner per build. Moving between routers triggers a document load, so a cart held only in React state can vanish. Preserve it through an authoritative session. Start with a small, representative route and keep the prior deployment routable.',
'Write the contract first|For each pilot URL record the status and redirects, canonical, raw HTML, structured data, analytics events, cache headers, p75 mobile paint and conversion. Compare cold and warm requests from shoppers and crawlers. A fast page that loses a canonical or records two purchases fails the migration.'
],
'Pilot route tree',
`pages/
  _app.tsx
  _document.tsx
  checkout.tsx             // /checkout
  p/[sku].tsx              // /p/atlas
app/
  layout.tsx               // new document
  (store)/
    brands/
      [slug]/
        page.tsx           // /brands/summit
        _components/
          BrandHero.tsx    // private UI`,
'The pilot moves the brand route. Remove its equivalent Pages file in the same change. The route group ~(store)~ organizes code without adding a URL segment. The private folder starts with an underscore. Keep the Pages document and app wrapper until their consumers are gone.',
'In a local branch, open the brand page directly, then follow a link to checkout with Preserve log enabled in DevTools. Find the new document request. Confirm the cart count survives a refresh and exactly one page view fires.',
board('Assign the pilot routes','Migrate only the brand page. Pick the file that owns each responsibility.',
['/brands/summit','app/(store)/brands/[slug]/page.tsx','app/brands/[slug].tsx','pages/brands/[slug].tsx','The App Router needs the page convention at the leaf. Retire the old owner.'],
['/p/atlas','pages/p/[sku].tsx','app/p/[sku]/page.tsx','Both product files','The product family stays on Pages during this pilot.'],
['The pilot’s <html> and <body>','app/layout.tsx','pages/_document.tsx','app/(store)/page.tsx','The new tree needs its own root layout.']),
['A cart count resets when a shopper enters checkout. The cart still exists on the server. What do you change?',
['Restore the cart from its session on each router’s entry.','Document navigation discards in-memory providers. Both trees can recover the same authorized cart.'],
['Wrap both pages with the same context component.','The same component code creates different instances across documents.'],
['Prefetch the checkout link earlier.','Earlier fetching does not keep React state alive across a document load.']],
'Give each URL one owner, preserve session-backed state across routers and measure a reversible pilot against a written baseline.','migrate upgrade folder')
lesson('segments-and-state','Segments, layouts & state',12,
'The brand pilot works. Now a shopper selects a pickup store, browses another brand and sees the old brand’s filter still applied. Which state should survive?',
[
'Read the tree from the URL|~[slug]~ matches one dynamic segment, ~[...slug]~ matches one or more and ~[[...slug]]~ can also match zero. Catch-alls yield arrays. A folder alone does not publish a page. Keep route-specific components close by and put common navigation in the lowest shared layout.',
'Separate document and interaction|A root layout defines ~html~ and ~body~. Move relevant global styles, fonts, providers, consent and early scripts out of the old wrapper into the new tree. A client provider can wrap server-rendered children. Multiple root layouts introduce full page loads between them.',
'Choose the lifetime|A shared layout persists on client navigation while its segment is reused. It does not receive fresh ~searchParams~. Read filters in the page or a client hook. A template remounts its subtree when its own segment key changes. Query-only changes do not reset it. For one control, a React ~key~ is often cheaper.',
'Respect the 16 contract|App Router page ~params~ and ~searchParams~ and dynamic layout ~params~ are promises. Await them in async Server Components. Query values can repeat. Validate them before using them in cache keys or passing them to a service.'
],
'app/(store)/brands/[slug]/page.tsx',
`type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    sort?: string | string[]
  }>
}

export default async function Page(props: Props) {
  const [{ slug }, query] = await Promise.all([
    props.params, props.searchParams
  ])
  const sort = query.sort === 'price' ? 'price' : 'popular'
  return <Brand key={slug} slug={slug} sort={sort} />
}`,
'The pickup provider belongs above the brand segment. This page chooses one safe default for a missing, unknown or repeated sort value. Reading the query makes this view depend on the request. The example uses the default model with Cache Components off.',
'Instrument the pickup provider and filter with mount and cleanup logs. Change the slug, then only the sort order. Compare production navigation with a hard refresh. Development Strict Mode can add extra effect runs.',
patch('Repair the brand route','Complete the v16 page so filter changes come from the URL. Fill each gap with one expression.',
`export default async function Page(props: Props) {
  const { slug } = ___
  const { sort } = ___
  return <Filters key={___} sort={sort} />
}`,
['Read the dynamic segment','await props.params','App Router params are asynchronous.'],
['Read the query','await props.searchParams','This is a page prop, distinct from path parameters.'],
['Reset only when the brand changes','slug','Use the brand identity as the React key.']),
['Which change should reset a template mounted at the [slug] segment?',
['Navigating from /brands/summit to /brands/cove.','The dynamic segment value changes its key. State below this template is recreated.'],
['Changing ?sort=price to ?sort=popular.','Search parameters alone do not change this template key.'],
['Opening a deeper child of the same slug.','An unchanged higher segment keeps its template instance.']],
'Locate state by lifetime. Keep shared store selection above the changing segment and derive shareable filters from the URL.','layout template folder upgrade')
lesson('navigation-prefetch','Navigation & prefetching',14,
'A listing shows 96 product cards. Your team wants instant taps, but the origin is already busy before anyone clicks a product.',
[
'Follow the link|Use ~next/link~ for real destinations. It renders an anchor that supports keyboard navigation, copy and crawl discovery. Within the App Router it can fetch route data in advance and merge changed segments while preserving shared UI. Use ~useRouter~ from ~next/navigation~ for imperative flows.',
'Replace router.query deliberately|Use ~usePathname~ for the path, ~useParams~ for dynamic values and ~useSearchParams~ for a read-only query. Clone it before editing. During coexistence handle nullable compatibility results. On a statically rendered page isolate a query-reading client subtree behind Suspense. Observe committed URL changes in an effect for analytics.',
'Read the network cost|In the baseline model, production Link prefetch typically warms a static route in full. Dynamic routes can be skipped or warmed through a ~loading.tsx~ boundary. Disabling low-intent links saves work but may slow a real tap. Rendering a prefetched destination must not log a purchase or a page view.',
'Know the minor version|With Cache Components and ~partialPrefetching: true~ on supporting 16.3+ releases, default links can share one URL-independent shell per route. ~prefetch={true}~ requests additional per-link work. Inspect your lockfile and production trace before using either model to forecast traffic.'
],
'app/ui/product-link.tsx',
`'use client'
import Link from 'next/link'
import { useState } from 'react'

export function ProductLink({ sku, name }: Product) {
  const [intent, setIntent] = useState(false)
  return (
    <Link href={'/p/' + encodeURIComponent(sku)}
      prefetch={intent ? null : false}
      onFocus={() => setIntent(true)}
      onMouseEnter={() => setIntent(true)}>
      {name}
    </Link>
  )
}`,
'Null restores automatic behavior. Intent on focus includes keyboard users. Touch-only shoppers may navigate cold. Price that trade-off against mobile click latency. A real anchor remains available even without JavaScript.',
'Run a production build with a static catalog. Compare automatic, disabled and intent prefetch on a cold load followed by a scroll and one tap. Filter Network for RSC requests. Report both unused bytes and click-to-content time.',
sim('prefetch','The 96-link budget','For a static grid, warm at least 8 likely destinations while staying under 200 KB of speculative transfer. Compare all three strategies.'),
['A dashboard reports product views as soon as the grid scrolls into view. Where should you investigate?',
['A tracking call in the product’s server render.','Prefetch can render before a visit. Record a committed view with consent and deduplicate it.'],
['The product anchor’s accessible name.','Naming a link does not distinguish a render from a committed view.'],
['The category layout remaining mounted.','Reuse can explain a missing effect, but speculative renders explain views before a tap.']],
'Budget speculative requests and measure the latency they save. Record impressions on committed views, independently of rendering.','nav router search prefetch')
lesson('quick-views','Quick views & deep links',13,
'A shopper opens a jacket in a quick-view dialog and texts the URL. The recipient should land on a complete product page. Back should return the first shopper to the same grid.',
[
'Two entries, one identity|An intercepted route changes what renders during client navigation without inventing a second public product URL. A fresh request still resolves the canonical product page. Use this only if the address bar, history and deep links are part of the experience.',
'Render two branches|A parallel route such as ~@quick~ supplies a named prop to its parent layout alongside ~children~. Slots are not URL segments. On soft navigation an unmatched slot can retain the previous active UI. A hard reload cannot recover that state, so define ~default.tsx~ for a named slot that may be unmatched.',
'Count route segments|~(.)~ intercepts the same level and ~(..)~ goes up one segment. Ignore slot folders when counting. The example puts the slot beside ~p~, so ~(.)p~ is correct. A catch-all returning null clears stale UI on other soft navigations. Cover the root with an explicit null page if needed.',
'Keep the interaction accessible|Place focus in the dialog, trap it while open, label the dialog and restore focus on close. For a known intercepted transition, Back closes it. A direct visitor needs normal page navigation. A local client modal is simpler if the URL should never change.'
],
'app/(store) · route tree',
`layout.tsx                // renders children and quick
catalog/page.tsx
p/[sku]/page.tsx          // direct entry
@quick/
  default.tsx             // return null on hard entry
  page.tsx                // clear on /
  [...rest]/page.tsx      // clear on other routes
  (.)p/[sku]/page.tsx     // dialog on soft navigation`,
'Keep the preview and the full page on the same server-side product loader. An unmatched quick slot should render nothing. The canonical product page still owns the full document on refresh. Gate rollout to this App Router subtree.',
'Open a preview via Link. Tab through it and press Escape. Reopen, copy the URL into a new tab, refresh, then try Back and Forward. Check the focus target and whether scroll and applied filters survived.',
board('Trace the dialog','Predict the visible destination for each entry into the product route.',
['Link from the grid in this tree','Grid plus dialog','Full product page','Grid only','A soft navigation can activate the intercepting slot.'],
['Paste /p/atlas into a new tab','Full product page','Grid plus dialog','Empty shell','Hard entry uses the canonical route and null slot.'],
['Link from preview to another category','Category with cleared slot','Dialog stays forever','Browser error','The catch-all renders null on an unmatched soft destination.']),
['A developer moves @quick directly under catalog while p remains a sibling of catalog. What matcher reaches p?',
['(..)p','Count one real segment up from catalog. The slot itself does not count.'],
['(.)p','That would look for a product branch at the catalog level inside catalog.'],
['(..)(..)p','Two levels incorrectly count the slot as a segment.']],
'Use interception for a history-aware preview, retain an independent direct-entry page and test both paths with keyboard and refresh.','parallel intercept nav')


lesson('html-rsc-hydration','HTML, RSC & hydration',14,
'The brand pilot passes. A reviewer sees HTML for a Client Component and concludes the client boundary failed. Trace a product visit before changing the code.',
[
'Separate three questions|Where does component code execute? When does the route render? What travels to the browser? A Server Component can run at build time or on a server during a request. Server-side rendering (SSR) describes producing HTML on the server. It can include a preview of Client Components.',
'Follow a cold document|React produces a Server Component payload, often called RSC or Flight. It contains rendered server output, references to client modules and the props crossing that boundary. Next.js uses the result and client component definitions to produce initial HTML. The browser can paint it before it can run event handlers.',
'Finish the first view|React reconciles the trees using the embedded payload. The browser needs client code to hydrate interactive parts. A server-only markdown renderer can stay out of the client bundle, yet its rendered content and serialized data still cost bytes. Count transfer and main-thread work separately.',
'Compare a soft navigation|For an in-app transition, the browser can use cached or newly fetched RSC data for changed segments, without downloading a new HTML document. A prefetched click can show no network request at all. Distinguish a cache hit from a component that never rendered.'
],
'app/p/[sku]/page.tsx',
`import AddButton from './add-button'
import { productBySku } from '@/lib/catalog'

export default async function ProductPage({
  params
}: { params: Promise<{ sku: string }> }) {
  const { sku } = await params
  const product = await productBySku(sku)
  return <article>
    <h1>{product.name}</h1>
    <p>{product.description}</p>
    <AddButton sku={product.sku} />
  </article>
}`,
'Assume the catalog loader handles missing products. The page has no client directive. Only the button requires client state. The initial HTML can contain a button even though its click handler is not ready. Never send the full internal product just because it is convenient.',
'Open a direct product URL with JavaScript disabled. Find its name and the visible control. Enable JavaScript, navigate from a listing and inspect the response content type. Compare View Source with the live DOM and identify the request that brought the product text.',
board('Read the network trace','Match each observation to the layer that explains it.',
['The product is readable with scripts disabled.','Initial HTML','Hydration','Client Router Cache','The server emitted a useful document before browser scripts.'],
['A client transition updates only the product branch.','RSC payload','New HTML document','CSS download','Navigation can reconcile the changed server tree with client references.'],
['The favorite toggle starts responding.','Client hydration','HTML parsing','Server module import','JavaScript attaches behavior to the initial interactive markup.']),
['A report says client JavaScript fell 40 KB while document bytes rose 90 KB. Is that impossible?',
['No. Inspect serialized props and repeated output in the embedded RSC payload.','Moving computation off the device can increase rendered or serialized bytes. Check total transfer and interaction time.'],
['Yes. Every Server Component removes bytes from the document.','Its implementation can stay on the server while the result still travels.'],
['Yes. Client Components never contribute HTML.','They can contribute a noninteractive preview on the first load.']],
'Report initial HTML, serialized RSC data and executable client code separately. Compare hard entries with warm and cold client transitions.','rsc stream nav')
lesson('client-boundary','Draw the client boundary',14,
'The product page now ships a carousel, a size picker and a 74 KB markdown library. Marketing wants an interactive drawer around the description. How much has to cross the boundary?',
[
'Follow imports, not nesting|~"use client"~ marks a module entry point. Its runtime imports join the client graph, including helpers that never call a hook. A Server Component can import a Client Component. A client module cannot import a server-only data loader. Move interaction to small leaves.',
'Pass UI through a slot|A server parent can render a description and pass it to a client drawer as ~children~. This keeps the renderer on the server. The drawer controls visibility. The description may already have been computed and serialized even if the drawer starts closed. For truly rare content, consider an on-demand request.',
'Keep the interface narrow|Pass only React-serializable values that the client needs. Functions normally cannot cross unless they are Server Function references. Keep secrets and cost fields in a module guarded with ~import "server-only"~. Provide client context as deep as practical to keep static parts independent.',
'Handle the first render|Browser globals do not exist during server rendering. Read storage after mount or create a deterministic initial state from a safe server prop. Comparing random values, local time zones or stored preferences on first render can cause hydration differences and layout shifts.'
],
'app/ui/details-drawer.tsx',
`'use client'
import { useState, type ReactNode } from 'react'

export function Drawer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return <>
    <button aria-expanded={open}
      onClick={() => setOpen(!open)}>Details</button>
    {open && <section>{children}</section>}
  </>
}

// In the server page, pass an element as the slot
// <Drawer><Description sku={sku} /></Drawer>`,
'The client entry imports React. The page imports both Drawer and Description, so the drawer never pulls the markdown implementation into its own module graph. This avoids one cost, while the bytes of the rendered slot still matter.',
'Move a heavy formatter behind the server boundary. Compare client chunks before and after a production build. Add a server log to the hidden content, open the page and check whether work occurs before the drawer opens.',
sim('bundle','Trim the client graph','Keep the drawer interactive, render the rich description on the server and ship at most 20 KB of feature JavaScript. Use the import and slot controls.'),
['A client drawer receives server-rendered children. Does hiding them until a click defer the server query?',
['No. The parent can render the slot before the drawer is opened.','To defer the work, choose a real later request or navigation boundary.'],
['Yes. React waits for the browser state to turn true.','The server does not know how the user will toggle local state.'],
['Yes, if you add server-only to the loader.','That marker guards imports. It does not create a schedule.']],
'Treat a client boundary as an import and data contract. A server-rendered slot can reduce browser JavaScript without deferring its query.','rsc secure')
lesson('data-access','Data access without waterfalls',15,
'Keep the single page API for the migration. In a design exercise, a proposed alternative splits its work into three nested async components. First paint is slower even though each service is healthy.',
[
'Sketch dependencies first|A product lookup and a reviews lookup can both start from a SKU. Recommendations that need the resolved category must wait. Start independent reads before awaiting them. ~Promise.all~ joins them and rejects if one fails. Do not put an optional slow dependency on the critical path.',
'Distinguish reuse from storage|Within a React server render, equivalent GET fetches with matching options can be memoized. For a database or SDK use a shared module-level ~cache~ function from React. Call the same wrapper with the same primitive arguments. Fresh object references defeat identity-based memoization. This reuse is scoped to a render request.',
'Use a server data layer|Prefer calling an authorized data access layer from a Server Component. Calling your own HTTP Route Handler can add a round trip and may fail during a build with no listening server. Keep web endpoints for clients that need HTTP. Check ~response.ok~ because fetch resolves for HTTP errors.',
'Project the result|Read the authenticated session on the server for private operations. Use a small data transfer object (DTO) at the boundary. A TypeScript type or spread operation alone does not strip runtime fields. If reads can be separated, cache public descriptions separately from contract prices and loyalty state.'
],
'lib/catalog.ts',
`import 'server-only'
import { cache } from 'react'
import { db } from './db'

export const productBySku = cache(async (
  sku: string, market: string
) => {
  const p = await db.product.findFirst({
    where: { sku, market, published: true },
    select: { sku: true, name: true, category: true }
  })
  return p
})

// In one server tree, share the same import
// const [item, reviews] = await Promise.all([
//   productBySku(sku, market), topReviews(sku)
// ])`,
'The query limits fields at the source. Reuse this wrapper in metadata and the page where appropriate. Treat an absent product, a rejected call and a slow response differently. React cache can memoize an error for matching arguments in this request too.',
'Count SDK invocations while two sibling components read one SKU and market. Repeat with an inline object as the argument to an object-taking wrapper, then request the route again. Compare request-scoped deduplication with a persistent cache hit.',
board('Schedule the product reads','The product takes 120 ms, reviews take 360 ms and related items take 90 ms after category lookup. Ignore network overhead.',
['Earliest reviews start, given only a SKU','0 ms','120 ms','210 ms','No product fields are needed for reviews.'],
['Earliest related items finish','210 ms','90 ms','570 ms','Category arrives at 120 ms. Add 90 ms to fetch related items.'],
['Everything ready with independent reads overlapped','360 ms','570 ms','210 ms','Take the slower of the reviews branch and the 210 ms dependent path.']),
['Two sibling Server Components call cache(load) separately inside each component. Why are there duplicate SDK calls?',
['Each call creates a separate memoized wrapper. Export and reuse one instance.','React shares matching calls through the same memoized function.'],
['SDKs can only be deduplicated through an HTTP endpoint.','React cache can wrap a database driver or SDK directly.'],
['The client bundle needs to include the SDK.','A browser copy would add exposure and would not unify server calls.']],
'Start independent reads together, isolate optional failures and share a narrow server data layer. Request memoization is distinct from cross-request caching.','fetch reactCache bff secure')
lesson('server-writes','Server Actions & Route Handlers',16,
'A customer submits Add to Cart twice over a slow connection. Separately, a supplier posts inventory updates. Design the two write paths and the guarantees each needs.',
[
'Choose the interface|An async function marked ~"use server"~ is a Server Function. Use it as a Server Action for a form mutation and React can return updated UI with the response. A Server Component form supports submission before JavaScript loads. Use ~route.ts~ with Request and Response for external webhooks or an explicit API.',
'Authorize at the write|A Server Action can receive a direct POST. Hiding the button or checking a layout does not authorize it. Validate the input shape and range, resolve the cart from the session, check ownership, and re-read the authoritative price and stock inside the write. Treat bound arguments and hidden fields as input.',
'Design for retries|A pending state improves interaction but cannot guarantee exactly-once writes. Give each intended operation a key. Enforce uniqueness with the cart identity in a transaction and reject conflicting reuses. Return the original result on a true retry. Reconcile optimistic UI when the server declines.',
'Return meaningful errors|Use typed results and ~useActionState~ for expected validation failures. Throw unexpected errors to the boundary. Revalidate after commit. A Route Handler can return explicit HTTP statuses. Authenticate a webhook against its raw body, validate replay freshness and deduplicate its event ID before acknowledging.'
],
'app/cart/actions.ts',
`'use server'
import { revalidatePath } from 'next/cache'
import { requireCart, parseLine, commitLine } from '@/lib/cart'

export async function addLine(form: FormData) {
  const cart = await requireCart()
  const line = parseLine(form)
  if (!line.ok) return { error: 'Check size and quantity.' }
  const result = await commitLine(cart.id, line.value)
  if (!result.ok) return { error: 'Stock changed.' }
  revalidatePath('/cart')
  return { added: true }
}`,
'This is a pattern with application helpers. The transaction inside commitLine must check rights, price, stock and the operation key. A form using useActionState would wrap this function with a previous-state argument. Avoid broadly catching redirect or notFound control flow.',
'Write an integration test for duplicate concurrent adds with the same operation ID, a conflicting quantity, and a valid second add with a new ID. Expect one first write, one conflict, then a second legitimate write. Check that no client price is trusted.',
board('Choose a write contract','Route each requirement to the layer that can enforce it.',
['HTML cart form with progressive enhancement','Server Action','Server Component render','GET Route Handler','Mutations belong in an explicit action, never a speculative read.'],
['Supplier POST with a signed raw body','Route Handler','Layout effect','Metadata function','External clients need a stable, explicit HTTP contract.'],
['Two simultaneous submissions, same operation','Database uniqueness in a transaction','Disable the submit button','Short cache lifetime','Pending UI cannot coordinate concurrent requests or prevent replays.']),
['A cart total in another shared component stays stale after a write. Which response is defensible?',
['Trace its read key, invalidate the right consumers after commit, then verify the returned UI.','Refreshing a path may leave other consumers of cached data unchanged. Confirm the actual dependency.'],
['Trust a hidden total field and set the new number optimistically.','The backend must calculate trusted prices and totals.'],
['Move writes into the page render so navigation always updates it.','Rendering can be repeated or prefetched. Writes must follow intent.']],
'Keep UI writes in authorized actions and external HTTP contracts in handlers. Enforce retry safety and authoritative prices at commit time.','mutations handler secure path')


lesson('page-data-methods','Compare page data methods',14,
'Your route used getInitialProps. Another team proposes copying a getServerSideProps pattern for the whole page response. Compare the alternatives before changing your API.',
[
'Translate responsibilities|Unlike getInitialProps, ~getServerSideProps~ runs only on the server. It combined request inspection, fetching and response policy. In App Router, async Server Components do reads, ~cookies()~ and ~headers()~ expose request context, and ~notFound()~ or ~redirect()~ interrupt rendering. Use a Route Handler or an upstream HTTP layer for explicit response semantics the component cannot express.',
'Separate static from dynamic|With Cache Components off, a route that can prerender may reuse its output. Reading session cookies or using a ~no-store~ fetch makes work request-dependent. Individual public reads can still use an explicit persistent data cache inside a dynamic route. A Server Component by itself does not promise per-request execution.',
'Replace getStaticProps thoughtfully|In the baseline model use a static route with explicit cacheable reads and revalidation for public content. Incremental Static Regeneration (ISR) lets cached route output refresh after deployment. The interval allows refresh on demand, not a scheduled job. The first visitor after a window may see older data.',
'Split the product contract|A public jacket description can tolerate an editorial delay. A signed-in discount depends on identity. A local pickup estimate depends on a store. Keep all three lifetimes explicit. Confirm price and availability again in the cart service before accepting a purchase.'
],
'app/p/[sku]/page.tsx · Cache Components off',
`import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'

export default async function Page({ params }: Props) {
  const { sku } = await params
  const url = catalogURL(sku)
  const res = await fetch(url, { next: { revalidate: 900 } })
  if (res.status === 404) notFound()
  if (!res.ok) throw new Error('Catalog unavailable')
  const item = await res.json()
  const session = (await cookies()).get('sid')?.value
  const offer = await authorizedOffer(sku, session)
  return <Detail item={item} offer={offer} />
}`,
'This alternative requires independently retrievable data. For a single mixed payload, keep the request-scoped loader from The Crossing. The document depends on cookies. The public read has its own 15-minute policy. The offer helper must validate the session and avoid shared personalized results. This first translation still blocks the page on the offer. The next missions shorten that path.',
'Record the response headers, origin calls and rendered price for an anonymous visit and two users with different discounts. Confirm public content reuse and session isolation. Run in production mode because development caching differs.',
patch('Translate a Pages request','Complete the three expressions. The catalog returns a Response. Only an authoritative 404 means missing.',
`const jar = ___
const response = await fetch(url, { cache: 'no-store' })
if (response.status === 404) ___
if (___) throw new Error('Unavailable')`,
['Resolve the cookie store','await cookies()','Request APIs became fully async in 16.'],
['Terminate a missing route','notFound()','Use the next/navigation helper.'],
['Detect other non-success statuses','!response.ok','HTTP errors do not automatically reject fetch.']),
['An anonymous description can be shared but every page reads a session cookie. What can still be reused?',
['The explicitly cached public fetch, independently of the personalized route output.','A dynamic document can consume public cached data in the baseline model.'],
['The complete user-specific HTML for every session.','A shared discount could leak between shoppers.'],
['Nothing. All cached reads are erased when cookies are read.','Request dependence of the route and the lifetime of a particular read are separate.']],
'Translate page methods into data dependencies, response rules and freshness policies. Keep personalized offers outside shared output.','migrate upgrade oldcache')
lesson('catalog-static-paths','Static paths at catalog scale',13,
'Northstar has two million SKUs, a 12-minute build budget and new inventory arriving all day. The top 5,000 products account for most direct entries.',
[
'Map getStaticPaths|~generateStaticParams~ supplies build-time samples for dynamic segments. Return objects using the actual segment names. It runs ahead of page generation and is not a catalog poller during ISR. In the baseline model leave ~dynamicParams~ true to allow paths beyond the list, or use false for a deliberately closed set.',
'Bound the build|Choose popular stable paths from a dated snapshot, budget upstream QPS and cap concurrency. Prebuild selected public combinations and handle the long tail on demand. Multiple dynamic segments can multiply work. Expanding 5,000 products across 12 locales already creates up to 60,000 outputs.',
'Decide how new SKUs appear|With Cache Components off, an empty array can defer public path generation to runtime. Request-specific work can still make the route dynamic. For a closed collection, new paths may require a redeploy. Distinguish an unknown SKU from a valid one absent from the initial list.',
'Recheck after opting in|With Cache Components, remove the old route segment switches. If supplying ~generateStaticParams~, provide a real nonempty sample and exercise representative runtime branches. A successful build only validates paths it visits. Test a long-tail and a never-before-seen SKU.'
],
'app/p/[sku]/page.tsx · public baseline',
`export const dynamicParams = true
export const revalidate = 1800

export async function generateStaticParams() {
  const popular = await topProducts({ limit: 5000 })
  return popular.map(item => ({ sku: item.sku }))
}

// page.tsx also default-exports the public page.
// Its loader decides whether an unknown SKU exists.`,
'The route configuration applies to the baseline model only. A new product is allowed to resolve on demand. A real missing result still needs an explicit response. Avoid warming the full long tail after every deployment.',
'Build with two fixture products, then introduce a third without rebuilding. Visit it twice and inspect origin logs. Repeat with dynamicParams false and record the behavior. Try a genuinely missing product as a separate case.',
sim('build','Fit the build window','Prebuild at least 5,000 SKUs in each of 4 markets within 12 minutes. Use the highest coverage that fits. Allow unseen products to resolve.'),
['A new catalog SKU stays unavailable after an ISR interval. The build lists 200 SKUs and dynamicParams is false. Why?',
['The allowlist is closed and ISR does not rerun generateStaticParams.','Deploy new parameters or intentionally support on-demand paths.'],
['ISR always regenerates the entire parameter set overnight.','There is no scheduled full path refresh.'],
['The page needs a Client Component to accept a new SKU.','Client state cannot override route matching.']],
'Bound prerendering by measured build time and upstream capacity. Keep new and long-tail SKU behavior explicit and tested.','params oldcache cache')
lesson('stream-critical-path','Stream the critical path',16,
'The jacket image and title are ready at 140 ms. Reviews need 920 ms. The old page waits for both, and an intermediary sometimes buffers the entire response.',
[
'Place boundaries where value changes|A single JSON response read with ~res.json()~ makes every data-dependent block wait for the body. Suspense can still reveal independent shell UI. Separate boundaries around already resolved fields cannot accelerate that upstream response. To expose a hero earlier, the service must return its facts earlier, for example through a separate resource or a stream with independently usable records. Put essential product identity and the image outside the slow reviews boundary. The same principle applies to slow SDD-store resolution: public product facts can appear independently only if their API contract does not require that store first. If the one page response needs resolved location, all of its dependent blocks still wait. Rendering boundaries alone cannot remove that dependency. A segment’s ~loading.tsx~ automatically wraps the page and descendants below the layout. It cannot rescue an await in the parent layout itself.',
'Start early, wait late|Start independent requests as soon as their inputs exist. Await the primary product where it is needed. Let the reviews component suspend below its own boundary. Waiting for everything with ~Promise.all~ can remove a waterfall while still delaying the first useful result.',
'Give fallbacks a job|Reserve the final dimensions. A skeleton that moves the purchase control causes layout shift. Use meaningful accessible loading text, keep keyboard focus stable and isolate optional error handling. Too many small boundaries can add overhead and distracting reveals.',
'Measure the whole path|Time to first byte (TTFB) can improve while the largest contentful paint (LCP) gets worse if the hero image is discovered late. Compression, proxies, server adapters and some browsers can buffer small chunks. Test the public hostname and origin with timing traces. Keep status checks before a flush when required.'
],
'app/p/[sku]/page.tsx · baseline',
`import { Suspense } from 'react'

export default async function Page({ params }: Props) {
  const { sku } = await params
  const reviews = loadReviewsSafely(sku)
  const product = await requireProduct(sku)
  return <>
    <Hero product={product} />
    <Suspense fallback={<ReviewSkeleton />}>
      <Reviews result={reviews} />
    </Suspense>
  </>
}

async function Reviews({ result }: ReviewProps) {
  const reviews = await result
  return <ReviewList entries={reviews} />
}`,
'This comparison assumes a changed API. The reviews helper handles optional failures and yields a safe result, including when the product is missing. Starting it speculatively costs work on invalid requests. If it needs a confirmed product ID, wait for the lookup and accept that dependency.',
'Run curl -N with --trace-time and --trace-ascii on a public test fixture without credentials. Compare chunk arrival at the origin and CDN. Throttle reviews and inspect the image request start and layout shifts in a browser trace.',
sim('stream','Find the streaming limit','First test the single JSON response. Then model a service that can release data independently. Deliver the hero within 200 ms and finish reviews by 950 ms.'),
['A loading.tsx is present but navigation still waits for a store lookup awaited in its layout. What is the useful change?',
['Move the lookup into a child behind an explicit Suspense boundary.','The automatic boundary is below that layout. Place the wait inside the subtree it covers.'],
['Wrap the already resolved value in Suspense after the await.','The time was spent before React reached the boundary.'],
['Set every Link to prefetch true.','That may spend more work speculatively without fixing this request dependency.']],
'Stream optional sections around an early, stable product hero. Verify actual chunk arrival and image discovery through the delivery path.','stream loading fetch cookies')
lesson('failure-recovery','Failures, redirects & recovery',13,
'A merchandising outage makes 3% of product lookups time out. An initial implementation turns every failure into a missing page. Search teams notice thousands of disappearing products.',
[
'Model domain outcomes|A known missing item can call ~notFound()~. An out-of-stock item may still be a useful 200 with accurate availability. A timeout says nothing about existence. Use a recoverable state, a safe public fallback within policy, or a temporary failure response where your HTTP layer permits it.',
'Place error boundaries|~error.tsx~ is a Client Component wrapping the route segment’s children. Errors in that same segment’s layout bubble to a parent boundary. A root ~global-error.tsx~ replaces the root layout and supplies its own html and body. Handle expected form validation as data rather than unexpected exceptions.',
'Respect committed headers|Before streaming, a missing resource can return a real 404. Once a success response starts, the server cannot rewrite that status. A later notFound renders missing UI and adds noindex. Likewise, streaming redirects may need client-side handling. Put permanent URL moves before the stream for reliable HTTP redirects.',
'Make recovery observable|Correlate the production error digest, route template, deploy ID and dependency trace without exposing sensitive messages. Resetting a boundary clears its error state. On newer minors ~retry~ can request fresh content as well. Match the API to the installed minor and limit retries on persistent failures.'
],
'app/p/[sku]/error.tsx',
`'use client'
import { useEffect } from 'react'

export default function ErrorUI({ error, reset }: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    recordFailure({ route: '/p/[sku]', digest: error?.digest })
  }, [error])
  return <section role="alert">
    <h2>We could not load this product.</h2>
    <button onClick={reset}>Try rendering again</button>
  </section>
}`,
'This example uses the reset interface for rerendering. It does not guarantee a fresh server read. Record sanitized diagnostics via an existing telemetry client. Give the user another destination if a retry cannot restore the product.',
'Inject a catalog timeout, an empty reviews response and a render exception in the surrounding layout. Verify which fallback appears, whether the rest of the product is usable and which layer recorded the error. Compare HTTP status with rendered content.',
board('Triage three incidents','Choose a response that preserves the meaning of each result.',
['Published jacket, zero units today','200 with accurate availability','Erase from catalog','Permanent redirect home','A temporary stock state can still have a useful product page.'],
['Authoritative absence before a flush','404 and missing UI','200 with product schema','Retry forever','An early missing decision can still set HTTP status.'],
['Catalog timed out, existence unknown','Recoverable service failure','Call notFound()','Return an empty Product offer','Treat an outage separately to avoid false removals and misleading offers.']),
['The nearest error.tsx never catches an exception thrown by the layout next to it. Why?',
['The boundary wraps children below the layout. Add a parent boundary.','Root layout failures require the global error UI.'],
['The error component must be a Server Component.','Error boundaries use a client entry point.'],
['Suspense only works for 404 responses.','Suspense covers waiting. Error boundaries cover thrown failures.']],
'Distinguish absence, availability and dependency failure. Locate recovery above the failing subtree and decide HTTP semantics before streaming.','errors missing loading')


lesson('cache-layers','Find the stale layer',14,
'The catalog team fixed an image. The origin API returns the new URL, a hard refresh sometimes shows it, and Back still shows yesterday’s jacket. Which cache is responsible?',
[
'Name the reused object|With Cache Components off, distinguish request memoization of repeated reads, a persistent Data Cache for opted-in data, the Full Route Cache for static HTML and RSC output, and the browser Router Cache for visited or prefetched segments. A separate CDN, HTTP cache or service worker can add another lifetime.',
'Understand the defaults|Next.js 16 does not persist every fetch by default. A statically prerendered route can still reuse the result in its output. Set ~cache: "force-cache"~ or a positive ~next.revalidate~ for intentional persistent reuse. Use ~cache: "no-store"~ for a per-request read in this model. Avoid contradictory cache options.',
'Follow invalidation direction|An invalidated data dependency can require dependent static output to be regenerated. Discarding a client entry does not purge the server data. ~router.refresh()~ requests a new server render for the current page and merges it while preserving unaffected client state. That render can still read cached data.',
'Debug from the outside in|Tag a public fixture with a revision ID. Compare an old tab, a new document, an uncached origin route and the source service. Inspect Age and Cache-Control where available. Compare HTML and RSC. A changed image behind an unchanged image URL can also be stuck in image optimization or browser caches.'
],
'lib/public-product.ts · Cache Components off',
`export async function publicProduct(sku: string, market: string) {
  const address = productURL({ sku, market })
  const result = await fetch(address, {
    next: {
      revalidate: 600,
      tags: ['product:' + sku, 'market:' + market]
    }
  })
  if (!result.ok) throw new Error('Product read failed')
  return result.json()
}`,
'This example requires a public-only response. Do not share an envelope containing session-specific blocks. The URL includes the market. The tags group entries for invalidation and do not substitute for the identity of the read. The TTL is a refresh policy. It does not guarantee a maximum age if regeneration fails or an independent cache serves a copy.',
'Change a public product revision behind the cache. Compare a client refresh with a tag invalidation followed by an origin request. Inspect which layer logged a new read. Repeat via the CDN. Keep these tests outside development hot reload.',
board('Locate the old revision','The source is v8. Diagnose the most likely location given each controlled observation.',
['Origin v8, public edge v7 with Age 420','Independent CDN','Request memoization','Component state only','A warm edge response can outlive the origin cache.'],
['Fresh tab v8, Back v7 with no request','Browser route or history state','Fresh database query','New SSR document','The click made no request. Inspect retained state and browser history.'],
['New dynamic origin renders reuse v7 with no upstream read','Persistent data cache','One React render only','Client context','Sharing across separate origin requests points beyond React request memoization.']),
['A developer adds a different tag for each market while leaving the fetch URL and request identical. Is that sufficient isolation?',
['No. Encode the public market in the read identity and verify the upstream response.','Tags describe what to invalidate, not how to select the correct price.'],
['Yes. A tag is always the data cache key.','The same data request can be associated with invalidation tags.'],
['Yes, if the page is dynamic.','A dynamic render can still use explicitly cached data.']],
'Identify the cached object, its key, owner, lifetime and invalidation path at every layer. A refreshed browser can still read stale server data.','oldcache router cdn')
lesson('cache-components','Cache Components & the static shell',16,
'Leadership wants near-instant category chrome and a personal pickup promise on the same screen. The platform team proposes enabling Cache Components across the app.',
[
'Make a second migration decision|Cache Components is opt-in in Next.js 16. It changes how Next builds a reusable shell and resolves request work. Use the Node.js runtime. Audit route segment exports such as ~dynamic~, ~revalidate~, ~dynamicParams~, ~fetchCache~ and ~runtime~ before enabling. Test with a separate build so router gains are distinguishable from cache changes.',
'Build the shell intentionally|Synchronous UI and suitable cached work can be prerendered. Place uncached request-time work beneath Suspense so the shell can include a fallback. Read cookies and headers outside ordinary ~"use cache"~ scopes. A fallback is a real part of what early shoppers see. Reserve the final space.',
'Make inputs visible|~"use cache"~ can mark an async function or component. Its identity includes the function and serialized arguments and can include captured values. Use stable public inputs such as SKU, market and locale. High-cardinality session identifiers produce poor reuse and increase privacy risk. Keep private reads dynamic. Do not make an unstable ~visitorId~ the identity of a public cache entry. A validated store ID can partition public inventory only when response dimensions and freshness rules are explicit. Session SDD decisions and member eligibility remain request-specific.',
'Read three clocks|For ~cacheLife~, stale controls client reuse without contacting the server, revalidate allows background server refresh on a later read and expire bounds reuse before a blocking fresh read is required. Values are seconds. A separate CDN and a tab that never navigates are outside those clocks.'
],
'lib/copy.ts · Cache Components on',
`import { cacheLife, cacheTag } from 'next/cache'

export async function copyFor(
  sku: string, locale: string, market: string
) {
  'use cache'
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 })
  cacheTag('product:' + sku)
  return catalog.copy({ sku, locale, market })
}

// next.config.ts on 16.3+
// export default {
//   cacheComponents: true, partialPrefetching: true
// }`,
'Render the pickup promise as a sibling under Suspense. It reads the session at request time. On earlier 16.x versions omit partialPrefetching if unsupported. A cache hit still serializes output. Check server memory, key count and cache hit rate under realistic market distribution.',
'Create a branch that enables the option. Move a cookies read inside the ordinary cached function and observe the diagnostic. Restore the boundary, request two different sessions, inspect the shell and confirm only the private section varies.',
sim('cache','Run the three clocks','A server entry was generated at second 0. Probe fresh reuse, background refresh and blocking expiry with independent reads. Then find a client reuse window of one minute.'),
['Where should a cookie-derived personal pickup estimate be resolved?',
['In a request-time child under Suspense, separate from cached product copy.','The shell remains reusable while the child reads the authorized session.'],
['In ordinary use cache, reading cookies internally.','Ordinary shared cache scopes cannot directly read request APIs.'],
['Once at build time, then hide it with CSS.','Hidden HTML and RSC data can still be delivered to the wrong visitor.']],
'Adopt Cache Components behind its own measured change. Cache bounded public inputs, stream private work and budget the actual shell.','cache usecache life prefetch cookies')
lesson('cache-invalidation','Invalidate after a write',15,
'A merchant renames a jacket. The product page updates, the category card keeps the old name and the merchant sees the wrong confirmation. Three readers need different freshness promises.',
[
'Trace every consumer|A product lookup, a materialized category list and search results can be different cached values. Attach a shared tag to every relevant cached dependency or maintain an explicit product-to-collection invalidation map. A category that stores its own copy will not update just because the product route changed.',
'Match the guarantee|~revalidateTag(tag, "max")~ marks data stale. A later reader may see the old value while a refresh runs. This smooths public editorial updates. ~updateTag(tag)~ expires immediately for read-your-own-writes from a Server Action. In a webhook Route Handler use ~revalidateTag(tag, { expire: 0 })~ when the next read must block.',
'Scope a path deliberately|~revalidatePath("/p/atlas")~ targets a concrete path. A pattern such as ~/p/[sku]~ needs a type like ~"page"~. In a Route Handler the path is marked for the next visit. A path-only operation cannot express every shared data dependency. Avoid deprecated single-argument revalidateTag.',
'Order the distributed work|Commit the source change first. Durable event delivery can then invalidate the app cache and purge separately managed CDN variants. Deduplicate repeat events and handle out-of-order versions. Open tabs do not receive push updates from a webhook. Financial correctness still belongs in the transaction.'
],
'app/api/catalog/route.ts',
`import { revalidateTag } from 'next/cache'
import { verifyCatalogEvent } from '@/lib/events'

export async function POST(req: Request) {
  const event = await verifyCatalogEvent(req)
  if (!event) return new Response(null, { status: 401 })
  const tag = 'product:' + event.sku
  if (event.urgent) {
    revalidateTag(tag, { expire: 0 })
  } else {
    revalidateTag(tag, 'max')
  }
  return Response.json({ accepted: true })
}`,
'The helper authenticates the signed event, validates the schema and checks replay policy. In production, coordinate durable retries and external purges separately. The response acknowledges the invalidation request. It makes no promise that every cache or open tab has refreshed.',
'Warm a product and category. Rename the product and invalidate only its path. Record the category revision. Repeat with a shared data tag. Compare the first and later reads under max to a blocking expiry after a new revision.',
board('Dispatch the right invalidation','Choose the narrowest operation that satisfies each contract.',
['Merchant must read the new value in a Server Action','updateTag(tag)','revalidateTag(tag, "max")','router.refresh()','Immediate expiry gives the action read-your-own-writes behavior.'],
['Public editorial webhook, stale copy allowed','revalidateTag(tag, "max")','updateTag(tag)','Purge every route','A background refresh on a later hit avoids blocking every public reader.'],
['Webhook, stale value forbidden on next server read','revalidateTag(tag, { expire: 0 })','revalidatePath("/")','updateTag(tag)','A Route Handler cannot call updateTag. Expire the shared dependency immediately.']),
['The application reports an invalidation success, yet a regional CDN still returns the previous document. What did the webhook omit?',
['Coordinate the external CDN purge for affected HTML and RSC variants.','A downstream cache may have its own lifetime. Check the edge after the origin is fresh.'],
['Reload every open browser with router.refresh from the webhook.','The webhook cannot invoke a client router in unrelated tabs.'],
['Use updateTag inside the webhook.','That API is restricted to Server Actions and cannot purge an independent CDN.']],
'Choose invalidation by consistency requirement and caller. Track denormalized consumers and external caches, then confirm revisions end to end.','tag update path cdn')
lesson('cdn-delivery','CDN keys & multi-region delivery',17,
'An edge optimization drops query parameters to raise hit rate. Direct product loads look fine, but client navigation occasionally receives HTML when React expects route data.',
[
'Preserve the representation|The same pathname can participate in document, RSC navigation and prefetch requests. Forward the RSC and router headers required by your release, honor ~Vary~ and retain ~_rsc~ in the cache key when present. Interception can involve ~Next-Url~. Segment-prefetch paths also need routing. Avoid implementing a private protocol from memory.',
'Keep the cache honest|A CDN that ignores a meaningful query, locale or market can collapse incompatible responses. Respect private and no-store. If a downstream proxy chooses a personal or experimental response, bypass shared caching or partition on a bounded, validated public variant before lookup. Start with pass-through when correctness is uncertain.',
'Coordinate instances|A local cache on one pod is not a global data layer. Test invalidation propagation across regions. Distinguish ~cacheHandler~ for the traditional server cache from ~cacheHandlers~ for use cache backends. Model cold starts, herd behavior at expiry, failures and replication lag. Monitor hit ratio alongside correctness.',
'Plan rolling deployments|Serve a coherent build and assets. Instances of one release need compatible Server Action encryption keys managed through deployment secrets. Use a deployment identity for version skew handling, retain prior assets during cutover and exercise old tabs. Verify that proxies do not buffer streams.'
],
'Request matrix · conceptual trace',
`Document
  GET /p/atlas?market=US
  Accept: text/html
  Content-Type: text/html

Client transition (illustrative)
  GET /p/atlas?market=US&_rsc=<variant>
  RSC: 1
  Next-Router-State-Tree: <router state>
  Content-Type: text/x-component

Never collapse both into the key /p/atlas`,
'The illustration pairs request fields with the expected response type. Capture actual production requests for your version. A hardcoded one-header split misses prefetch and interception variants. If your edge cannot respect the contract, bypass HTML and RSC caching until it can.',
'Use a test distribution. Alternate cold and warm document, navigation, preview and prefetch requests in both orders across two regions. Compare status, content type, market, revision and cache headers. Send a catalog update and measure regional convergence.',
sim('edge','Eliminate cache collisions','Reuse identical public reads, but isolate document, navigation and market variants. Bypass private requests. Run the replay until every response matches.'),
['Every node works alone. During a rolling deploy, old tabs sometimes fail a Server Action. What do you inspect first?',
['Build and asset skew, action key consistency, and how old clients reach compatible code.','Cross-version clients can refer to functions or chunks absent from another release. Matching keys alone cannot recreate removed actions.'],
['Only the browser image cache.','Images cannot explain a mismatched Server Action reference.'],
['The product title template.','Metadata composition is separate from action routing.']],
'Validate document, RSC, prefetch, market and private variants at the edge. Rehearse multi-instance invalidation and old-tab behavior during rollout.','cdn hosting usecache')


lesson('metadata-canonicals','Metadata & canonical parity',14,
'The old product page used next/head, an SEO wrapper and a merchandising override. A migration preview now emits two titles and loses its social image on some products.',
[
'Establish ownership|Use a static ~metadata~ export for invariant values or a server-only ~generateMetadata~ for a dynamic segment. Do not export both in the same segment. A root ~metadataBase~ can resolve relative URLs. Keep the trusted production host in configuration, especially behind proxies and preview domains.',
'Understand composition|Metadata resolves from parent to leaf. Child fields override earlier ones and nested objects such as ~openGraph~ are replaced as a unit. Extend needed parent fields intentionally. A layout title template formats descendant page titles. Check file-based metadata too because it can take precedence.',
'Define product identity|Map each indexable product to a stable, absolute canonical. Tracking parameters usually do not change identity. A genuinely distinct regional page deserves a deliberate canonical and reciprocal language alternates. Align links, redirects and sitemaps. Canonical selection is a search engine decision, not a command.',
'Share facts without a waterfall|Reuse the same public product loader used by the page. Identical fetches or a shared React cache wrapper can avoid duplicate work. Use the same market, locale and public title. Compare the final DOM, initial response and social preview before retiring the legacy head code.'
],
'app/p/[sku]/page.tsx',
`import type { Metadata, ResolvingMetadata } from 'next'

export async function generateMetadata(
  { params }: Props, parent: ResolvingMetadata
): Promise<Metadata> {
  const { sku } = await params
  const [item, base] = await Promise.all([
    requirePublicProduct(sku), parent
  ])
  const url = new URL('/p/' + encodeURIComponent(item.sku),
    'https://shop.example')
  return {
    title: item.name,
    alternates: { canonical: url },
    openGraph: {
      ...base.openGraph, title: item.name, url,
      images: [item.image]
    }
  }
}`,
'The canonical is derived from the resolved product identity. In a multi-locale store include the correct locale path and host. The example shares parent social fields. Validate they apply to this product before carrying them forward.',
'Capture a baseline for a clean product URL, tracking alias and locale sibling. Compare canonical, title, description, image, language links and robots in both builds. Ensure duplicate tags from a legacy client script do not appear after hydration.',
patch('Rebuild the canonical','Use the trusted origin and resolved SKU. Keep inherited social fields while replacing the title.',
`const { sku } = ___
const url = new URL('/p/' + encodeURIComponent(sku), ORIGIN)
return {
  alternates: { canonical: ___ },
  openGraph: { ...___, title: item.name }
}`,
['Resolve params','await params','Use the asynchronous segment input.'],
['Provide the clean canonical URL','url','Use the trusted URL, excluding tracking noise.'],
['Inherit resolved parent OG fields','base.openGraph','Merge the parent nested object explicitly.']),
['A child defines openGraph.title and its parent supplies only openGraph.images. Why did the preview image disappear?',
['The child replaced the nested object. Carry forward the image explicitly.','Nested objects do not deep merge across route segments.'],
['Images are never allowed on dynamic pages.','Dynamic metadata can supply social images.'],
['Adding a canonical disables Open Graph.','Canonical and social tags serve separate purposes.']],
'Define one source of public product identity, explicitly compose metadata and diff the raw and rendered head against the existing route.','meta canon rsc')
lesson('bot-rendering','Bot rendering & HTTP status',16,
'The shopper trace looks fast. A link preview has no image and the crawl dashboard shows a jump in successful requests for retired SKUs. Reproduce both before changing global settings.',
[
'Know what the client can read|For dynamic pages, Next.js can send the UI first and stream metadata later in the body. A DOM-capable crawler such as Googlebot can use streamed metadata. An HTML-limited preview client such as Twitterbot needs tags in the initial head. Next.js matches known limited clients and waits for metadata for them.',
'Treat an override as a replacement|~htmlLimitedBots~ replaces the built-in match list. A custom pattern for one partner can regress existing previews. Matching everything trades latency for blocking metadata. With Cache Components a limited client can bypass the prerendered shell and require runtime access to catalog dependencies. Exercise both execution paths.',
'Find the point of no return|Before response bytes commit, ~notFound()~ can produce HTTP 404. After a 200 starts, the missing UI can arrive with 200. Next adds noindex in both cases. With Cache Components even an empty shell can commit early. For a strict 404 contract, decide known absence before streaming, potentially in a fast upstream lookup.',
'Test behavior, not identity|Use a matrix of real and simulated user agents at both edge and origin. Compare first head, final DOM, status, timing and public product facts. A user-agent string can be imitated. Do not grant authorization from it or show a crawler a materially different product. Keep verified crawl traffic separate in analytics.'
],
'Terminal · test fixture',
`for client in 'ExampleBrowser' 'Googlebot' 'Twitterbot'
do
  curl -sS -N -A "$client" -D "$client.headers" \\
    'https://shop.example/p/atlas' \\
    -o "$client.html" -w '%{http_code} %{time_starttransfer}\\n'
done

# Compare </head> boundaries, full DOM and timing.`,
'Replace the example host with an authorized staging fixture. curl saves the raw stream and cannot show the hydrated DOM. Use browser inspection and a supported crawler testing tool as separate evidence. Check reverse-proxy caching in both request orders.',
'For a known removed product, compare an existence check before any flush with one beneath loading UI. Confirm status and robots. Delay metadata by 240 ms and repeat as an ordinary browser and a limited preview client.',
sim('bot','Inspect the first response','First compare a shopper and a limited preview client for a live item. Then return a true 404 for a missing product before its shell commits.'),
['A new regex matches only PartnerPreview and existing social cards break. What changed?',
['The custom expression replaced the built-in list. Restore defaults or test the full required set.','Adding one name does not extend built-in coverage. Preserve the existing contract.'],
['All client transitions stopped using RSC.','The option affects metadata timing for matched users.'],
['Every bot must receive a different product description.','Keep the same public facts across render paths.']],
'Validate initial head, rendered DOM and real HTTP status by client class. Preserve default bot coverage and make strict status decisions before flush.','bots loading missing stream')
lesson('product-variants','Product variants & structured data',15,
'A customer opens a red jacket variant. The page shows $89, the feed reports $89, but JSON-LD says $109 and marks the item unavailable. Which data won?',
[
'Choose a stable entity|For one selectable product page, give the group a canonical URL and each selectable variant a URL that preselects the right image, price, stock and cart SKU. For genuinely separate variant pages, make each page self-contained with correct identity and links. Avoid blindly collapsing independently valuable pages.',
'Describe the relationship|Use ~ProductGroup~ with a stable ~productGroupID~, dimensions in ~variesBy~ and related ~Product~ variants via ~hasVariant~ where appropriate. A variant has its own SKU and offer. Tie currency, price, condition, availability and URL to the same market snapshot as visible public content.',
'Serialize safely|Render a server-produced ~application/ld+json~ script in the page. Validate inputs and use a serializer safe for inline JSON. Plain JSON.stringify can include a literal closing script tag in merchant text. Escaping less-than characters prevents markup from breaking out in this context. Keep private loyalty values out of public data.',
'Align freshness|A stale public offer can come from separate page, metadata, feed and structured data refresh schedules. Compare a revision identifier in diagnostics. Validate with Rich Results Test and URL Inspection. Passing syntax checks does not guarantee rich results or business correctness.'
],
'app/p/[sku]/product-schema.tsx',
`export function ProductSchema({ item }: { item: PublicItem }) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product', name: item.name, sku: item.sku,
    image: [item.image],
    offers: {
      '@type': 'Offer', url: item.variantUrl,
      price: item.publicPrice, priceCurrency: item.currency,
      availability: item.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock'
    }
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json"
    dangerouslySetInnerHTML={{ __html: json }} />
}`,
'This shows a single variant projection. For a group page place the projected variants in a ProductGroup and include their variation attributes. Use a validated, public DTO. Include the additional properties required by your chosen search feature and market.',
'Load the red variant directly with JavaScript disabled. Compare image, public price, currency, SKU and availability across HTML, JSON-LD and product feed. Switch variants, reload and check which item Add to Cart selects.',
board('Audit the red jacket','The default jacket is $109. Red is $89 USD and in stock. Gold members see $79. This store uses one product group with optional color selection.',
['Canonical for /p/atlas?color=red','/p/atlas','/p/atlas?utm=feed','/p/atlas?user=gold','This single-page group uses a clean canonical and separate selectable variant URLs.'],
['Offer for the red SKU','89 USD · InStock','79 USD · InStock','109 USD · OutOfStock','The public offer matches the selected variant, excluding loyalty personalization.'],
['Offer URL for a direct red selection','/p/atlas?color=red','/p/atlas?color=blue','/checkout','The offer should resolve straight to the correct variant.']),
['The page and JSON-LD are valid but show different prices during a sale. Which architectural change helps most?',
['Project both from the same public revision and check it against the feed.','Schema validation cannot detect a mismatched commercial fact.'],
['Render JSON-LD only after the shopper selects a color.','That delays discovery and still permits divergent reads.'],
['Mark the lower member-only price as the public offer.','It misrepresents eligibility to anonymous shoppers.']],
'Derive visible facts and structured data from the same public variant revision. Check direct selection, offer eligibility and feed consistency.','schema variant canon')
lesson('crawl-surface','Facets, pagination & sitemaps',14,
'The new category UI lets shoppers combine color, width, size, price and delivery. Its generated links turn a few hundred indexable pages into millions of crawlable combinations.',
[
'Define a finite crawl surface|Choose valuable landing pages with search and merchandising partners. Keep normalized filter order, stable URLs and useful internal links. Reject invalid combinations and nonexistent pagination with a real 404 where appropriate. Avoid redirecting all empty results to an unrelated category.',
'Separate crawl from index|Robots exclusions can reduce crawling of low-value parameter spaces. A blocked crawler cannot read a page’s noindex. A canonical is a preference for duplicate content, not a hard crawl budget. Choose the control that matches the desired result and plan cleanup separately for URLs already indexed.',
'Preserve product discovery|Offer sequential anchor links with real hrefs even if the UI appends products on scroll. Use distinct URLs and self-canonicals for legitimate pages of results. A button requiring interaction alone can strand deeper inventory. Audit the raw link graph and count products reachable from a category.',
'Shard with stable keys|Submit absolute canonical URLs only. Keep each sitemap within 50,000 entries and 50 MB uncompressed. Split large catalogs by stable product ranges or buckets with headroom. Use material changes for lastModified. In Next.js 16 the sitemap receives ~id~ as a promise of a string.'
],
'app/p/sitemap.ts',
`import type { MetadataRoute } from 'next'

export async function generateSitemaps() {
  return (await activeBuckets()).map(id => ({ id }))
}

export default async function sitemap({
  id
}: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const products = await publishedInBucket(await id)
  return products.map(p => ({
    url: new URL('/p/' + encodeURIComponent(p.sku),
      'https://shop.example').href,
    lastModified: p.contentUpdatedAt
  }))
}`,
'Precompute bucket ranges that satisfy both limits. Check for duplicates, non-200 destinations and unexpected gaps before advertising shard URLs. Expose a sitemap index or list shards via your discovery mechanism. Revalidate on meaningful catalog changes.',
'Crawl a staging category using only anchors. Compare discovered SKUs with published SKUs and sitemap URLs. Add a sort alias, page 2 and an impossible size pair. Confirm that your policy chooses discovery, consolidation or rejection deliberately.',
board('Control crawl demand','Choose the policy for each URL. The catalog has five genuine result pages.',
['/boots?page=2','Self-canonical with real links','Canonical to page 1','Block every page','This page contains distinct products that deserve a discovery path.'],
['/boots?page=900','HTTP 404','Redirect to home','200 with empty Product markup','Do not multiply nonexistent pagination URLs.'],
['Remove an indexed alias via noindex','Allow crawling while noindex is read','Block in robots immediately','Put it in every sitemap','A crawler has to retrieve the page to see its directive.']),
['A sitemap has 42,000 URLs and weighs 58 MB uncompressed. Is it within the published limits?',
['No. Split the shard even if gzip makes it small.','The count and uncompressed size limits both apply.'],
['Yes. Only the URL count matters.','The file also has an uncompressed byte limit.'],
['Yes, if every entry has a lastModified date.','Dates do not change sitemap limits.']],
'Constrain crawlable filters, preserve sequential product discovery and validate sitemap size, canonical identity and coverage.','facets pages block map maps')


lesson('shopper-performance','Performance that shoppers feel',16,
'The new page has a faster origin response, but low-end mobile shoppers wait longer to see the jacket and tapping a size feels sticky. Decide what to investigate first.',
[
'Follow the largest element|Break image LCP into document TTFB, resource discovery delay, download time and render delay. A fast skeleton can still hide an expensive hero. Make the image discoverable early. Use ~next/image~ with intrinsic dimensions or a reserved fill container and accurate sizes. Check which resource mobile actually selected.',
'Spend priority narrowly|In 16 the older Image priority prop is deprecated in favor of preload. For a single predictable hero, evaluate preload. Otherwise consider eager loading or fetchPriority high where justified, without stacking conflicting hints. Preloading an entire carousel competes with critical CSS, fonts and the actual LCP candidate.',
'Profile the interaction|Interaction to Next Paint (INP) reflects input delay, handler processing and presentation delay. Trace a real variant switch. Look for hydration, analytics, synchronous parsing, large rerenders and layout thrashing. Use focused client leaves, split noncritical scripts and reserve moving space to protect Cumulative Layout Shift (CLS).',
'Set two kinds of budgets|Good Core Web Vitals targets at the 75th percentile are LCP at most 2.5 s, INP at most 200 ms and CLS at most 0.1, split by mobile and desktop. Set tighter regression budgets against your existing performance. A pass against a public threshold can still represent a material loss.'
],
'app/p/[sku]/hero.tsx',
`import Image from 'next/image'

export function Hero({ item }: { item: PublicItem }) {
  return <Image
    src={item.image} alt={item.name}
    width={1200} height={1500}
    sizes="(max-width: 720px) 100vw, 50vw"
    preload
  />
}`,
'This store has one predictable above-the-fold hero. Match sizes to actual CSS breakpoints, configure a narrow remotePatterns allowlist for remote assets and verify an appropriate srcset candidate. Inspect any duplicate transfers before and after changing hints.',
'Record a throttled direct-entry trace and a separate variant tap. Identify the LCP element, image request start, long tasks and layout shifts. Repeat several times with the same hardware profile. Validate the resulting hypothesis with real-user measurements.',
sim('paint','Recover the mobile budget','Tune a modeled product page for LCP at most 2,200 ms, INP at most 180 ms and CLS at most 0.08. Inspect all four LCP phases.'),
['TTFB drops by 200 ms, but a client-only carousel now discovers the LCP URL 700 ms later. What should the team do first?',
['Expose the primary image in the server output and verify its request start.','The discovery regression outweighs the document gain even before download and render costs.'],
['Add preload to every carousel image.','Excess competition can push the critical resource back.'],
['Declare success based on TTFB.','Response start is only one part of visible loading.']],
'Track the actual LCP resource and interaction trace. Protect mobile field performance relative to the optimized site, not just public thresholds.','image vitals metrics')
lesson('migration-instrumentation','Instrument the migration',15,
'The App Router cohort appears to convert better. You notice it gets more desktop traffic and half the old page-view events. Before celebrating, prove the measurement is comparable.',
[
'Start with a denominator|Assign eligible sessions consistently before exposure. Keep a contemporaneous control. Check expected allocation, comparable device and region mix, duplicate events and missing consented telemetry. Separate crawlers, synthetic traffic and speculative fetches from shopper visits. Use a stable purchase identifier to deduplicate conversions.',
'Instrument each layer|Use ~instrumentation.ts~ for server observability setup. Correlate request timing, upstream spans, cache outcome, route template and build. In a small client entry use ~useReportWebVitals~ with a stable callback and capture attribution permitted by your organization. Do not send raw searches, sessions or full product URLs unnecessarily.',
'Distinguish navigations|Document-level Web Vitals and client transitions answer different questions. Record click-to-meaningful-product for soft transitions separately, including warm prefetch state. A pathname effect records a committed change and may still precede streamed reviews. Define completion explicitly and avoid counting render attempts.',
'Interpret the evidence|Compare p75 distributions within route and device cohorts. Never average percentiles to construct an overall percentile. Report error rates, origin CPU, calls per view, cache hits, organic coverage and orders per eligible session. Predefine uncertainty and minimum sample windows before labeling a change causal.'
],
'app/ui/vitals.tsx',
`'use client'
import { useReportWebVitals } from 'next/web-vitals'

type Report = Parameters<typeof useReportWebVitals>[0]
const send: Report = ({ id, name, value }) => {
  if (!consentAllowsMetrics()) return
  const body = JSON.stringify({
    id, name, value, build: releaseId(), cohort: cohortId()
  })
  navigator.sendBeacon('/telemetry/vitals', body)
}

export function Vitals() {
  useReportWebVitals(send)
  return null
}`,
'Mount once near the root. Supply consent and cohort helpers and a same-origin collection endpoint. Account for delivery failures and repeated reports of the same metric ID. Join to route templates using an approved attribution scheme, not an unbounded URL dimension.',
'For a location-dependent route, separate cookie parsing, account lookup, store resolution, page API time and render time. Record resolved, pending, timed-out and unavailable outcomes without raw cookie values. Compare anonymous and signed-in cold and warm paths, including a missing or changed visitor ID. Compare analytics from a direct product view, prefetched link with no click, clicked link and back navigation. Define the expected events first. Use a test purchase to confirm deduplication across routers and inspect sample-ratio mismatch before reading conversion.',
board('Read the rollout report','A randomized pilot was designed for 50/50 assignment. The measured cohort is 68% App Router, including speculative traffic.',
['First interpretation of conversion lift','Pause inference and audit assignment','Declare App Router the winner','Average both conversion rates','Different denominators can manufacture a lift.'],
['A prefetched link with no committed visit','Record network work only','Record a product view','Record a conversion','Resource work and user exposure are different events.'],
['Measure a soft transition','Click to useful product content','Reuse initial document LCP','Use only the origin span','Measure the experience that actually changed.']),
['Mobile p75 is 2.1 seconds and desktop p75 is 1.3. Can we average them for the all-traffic p75?',
['No. Use the underlying population or mergeable distributions.','Percentiles do not compose by averaging. Preserve device-specific views too.'],
['Yes, as long as both cohorts have equal counts.','Equal counts do not reveal the shape of either distribution.'],
['Yes, if the measurement came from production.','Production measurements still obey the same statistical constraints.']],
'Make assignment and analytics trustworthy before interpreting business outcomes. Pair device-level field metrics with server cost and route-transition measures.','trace metrics vitals')
lesson('canary-rollback','Canary, cutover & rollback',16,
'You have one chance to pilot before a seasonal freeze. Traffic must stay on the same release during a session. Search needs stable public URLs and operations needs a fast way back.',
[
'Choose a reversible unit|Within one build migrate disjoint URL families. For the same URL under experiment, direct a stable cohort to separate compatible deployments at the delivery layer. Avoid duplicate route files. Include document, prefetch, RSC, assets, Server Actions and legacy data requests in the routing plan. Isolate caches by release or bypass until proven safe.',
'Check platform constraints|Version 16 uses Turbopack by default. Validate custom webpack behavior, tracing, image loaders, CSP, redirects and headers in a production build. The middleware convention is deprecated in favor of ~proxy.ts~ with a Node runtime. Do not mechanically port Edge-dependent code without checking hosting and runtime constraints.',
'Promote with evidence|Replay representative fixtures before traffic. Compare status, canonical, schema, critical HTML, consent, performance and writes. Ramp in bounded cohorts with a holdout and enough exposure. Define who can stop, what triggers an immediate rollback and what merely holds promotion. Keep crawler content equivalent and measure crawl impact separately.',
'Practice the reverse path|Keep old assets and deployment capacity warm. Maintain backward-compatible session and database schemas through the overlap. A flag flip cannot reverse a destructive migration. Exercise checkout with an old tab after rollback. Recheck cache isolation, invalidate bad public copies and reconcile analytics.'
],
'tests/product-contract.spec.ts',
`import { test, expect } from '@playwright/test'

test('product entry survives a reload', async ({ page }) => {
  const res = await page.goto('/p/atlas')
  expect(res?.status()).toBe(200)
  const canonical = page.locator('link[rel="canonical"]')
  await expect(canonical).toHaveCount(1)
  await expect(canonical).toHaveAttribute('href',
    'https://shop.example/p/atlas')
  await expect(page.getByRole('heading', {
    level: 1, name: 'Atlas Jacket'
  })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('button', {
    name: 'Add to cart'
  })).toBeEnabled()
})`,
'Configure baseURL for each deployment and run against production builds. Add an HTTP client suite for headers and raw markup, a JS-disabled project for basic content, and a second browser suite for soft navigation, Back, and a cross-router cart. A final DOM assertion alone misses a bad initial status.',
'Write the rollback runbook before ramping. In staging, send a test cohort to the new deployment, retain an old tab and switch routing back. Verify the cart, old asset URLs, preview status and action submission. Measure minutes until the last bad response.',
sim('canary','Run the release gate','Triage three independent canary snapshots using the supplied sample, regression and correctness rules. Decide whether to hold, promote or roll back.'),
['The two deployments share a URL and the CDN looks up by path before cohort assignment. What is the safest initial move?',
['Bypass shared response caching or assign and partition before lookup.','Otherwise warm responses can cross cohorts and invalidate the experiment.'],
['Set a cohort cookie after the cache hit.','The wrong representation has already been chosen.'],
['Add both page implementations to the same filesystem path.','Each build must have one route owner.'],
],
'Pilot a reversible route family with coherent release routing, compatible schemas, explicit stop conditions and a rehearsed return to the previous deployment.','upgrade proxy hosting test')
lesson('architecture-review','The architecture review',22,
'The VP of digital asks for a recommendation. Engineering wants to know where the server boundary lives. Search wants proof. You have five minutes to defend a rollout or recommend holding it.',
[
'State the decision|Lead with a customer constraint and a falsifiable hypothesis. A smaller browser graph and earlier product visibility may improve interaction and discovery. Extra server capacity, RSC transfer, cache complexity and a dual-router period are real costs. Keeping a well-optimized Pages route is a legitimate comparator.',
'Draw the target|Keep one page endpoint behind a typed server loader and closed block registry. Remove the legacy page hook, hydrated query and product provider only after tracing all consumers. For a new store start with a document layout for consent and theme, a storefront layout for persistent navigation and a separate checkout boundary. Put public catalog reads behind a server data layer, personal data behind authorized request-time reads, and small interactive controls at the leaves. Route writes through transactional services.',
'Plan the migration delta|For an existing store keep the public URL, data services and analytics contract stable. Move one representative family, then retire compatibility code as owners move. Adopt Cache Components separately if evidence warrants it. Delay quick views or a new design until parity is measurable. Keep exceptions and review dates explicit.',
'Make a decision people can act on|Give leadership an expected outcome, downside, cost ceiling, next decision and owner. Give engineering a request trace and invalidation matrix. Give search a URL and bot fixture set. Say what would change your mind. Separate measured facts from targets and model assumptions.'
],
'Example architecture decision record',
`Decision    Pilot brand pages on App Router, Cache Components off.
Context     Product and checkout optimization must survive.
Alternative Retain Pages and split the existing client bundle.
Hypothesis  Server-rendered copy may reduce interactive JS.
Boundary    One validated page API read per matching render.
            No shared storage of mixed member and public data.
Retire      getInitialProps, page query hydration, product context.
Evidence    Paired production builds, then a stable 5% pilot.
Stop        Any price leak, checkout break or canonical mismatch.
Recovery    Delivery lead restores the prior origin and checks cart.
Review      Check cost per view and mobile p75 before expanding.`,
'These are example decisions, not measurements from your company. A strong proposal includes a credible simpler alternative, baseline numbers or a plan to collect them, and a time-boxed next decision. If evidence is inconclusive, hold the ramp.',
'Rehearse three answers aloud. Explain to an engineer why an interactive control can have HTML, to search why a missing SKU might return 200, and to an executive why the pilot could cost more even if the browser does less. Export your brief and revise it with actual owners.',
sim('review','Build your decision record','Choose a rollout and complete all four review prompts. Use the sample as a starting point or write your own. Your decisions travel with the exported brief.'),
['The pilot cuts JavaScript, but cost per visit exceeds the agreed ceiling and organic product coverage is inconclusive. What do you recommend?',
['Hold expansion, trace server work and gather enough search evidence before another decision.','A technical improvement is evidence for one hypothesis. It cannot override unresolved business guardrails.'],
['Expand to checkout because the browser bundle improved.','A high-risk next route needs more than one favorable metric.'],
['Declare that App Router cannot scale in retail.','A scoped pilot reveals bottlenecks to investigate, not a universal conclusion.']],
'Recommend the smallest reversible change that tests the customer benefit. Present the alternative, operational costs, owners and conditions for expansion.','migrate hosting cdn vitals')


// A vertical migration slice between component fundamentals and rendering strategy.
D.initial=['Pages · getInitialProps','https://nextjs.org/docs/pages/api-reference/functions/get-initial-props']
D.app=['Pages · Custom App','https://nextjs.org/docs/pages/building-your-application/routing/custom-app']
D.query=['TanStack Query · Advanced SSR','https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr']
D.hydrate=['TanStack Query · Hydration','https://tanstack.com/query/latest/docs/framework/react/guides/ssr']
chapters.splice(2,0,['Configuration-Driven Storefronts','The Crossing','Retire getInitialProps, React Query and product context around one page API.','Storefront Builder'])
lesson('retire-get-initial-props','Retire getInitialProps',16,
'Your product route calls one page API for layout, content and product data. The existing SSR path works. Preserve that contract while moving the read out of the Pages lifecycle.',
[
'Trace both entry paths|A page-level ~getInitialProps~ runs on the server for a direct entry. It can also run in the browser during Pages client navigation. Find code paths that depend on ~ctx.req~, ~ctx.res~, ~ctx.query~ or browser-only values. If a custom App owns it, audit that separately. For a destination using getServerSideProps the custom App hook runs server-side.',
'Inventory hidden responsibilities|Search for ~App.getInitialProps~, page statics and higher-order wrappers. Log a request ID at the page service and count calls on direct load, Link, Back and focus. Record how market, locale, visitor state, experiments, headers, redirects and errors are derived. A preferred-store cookie and a session same-day-delivery (SDD) store hint have different lifetimes. Read and validate one request snapshot. An unstable ~visitorId~ is attribution data, not proof of authentication. Avoid repeating slow store resolution from metadata, the page and a layout. Do not copy privileged headers into client props or logs.',
'Replace it with a route adapter|Call a server-only loader from an async page. Await path and query input. Derive approved context from the request and validate it. A Next.js server navigation can now request an RSC result without a browser call directly to the page service. Share a request-scoped loader with metadata. Avoid a new HTTP hop through your own API route.',
'Delete in the right order|Remove getInitialProps for the migrated route and its browser fetch path together after parity checks. Leave the wrapper in place for legacy consumers. A custom App hook disables Automatic Static Optimization on Pages routes without getStaticProps. Revisit that cost when the final dependency is removed. A persistent layout is a poor home for per-product reads.'
],
'lib/page-model.ts · request-scoped',
`import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'

export const loadPage = cache(async (
  sku: string, market: string, locale: string
) => {
  const session = await verifiedSession(await cookies())
  const res = await fetch(PAGE_API, {
    method: 'POST', cache: 'no-store',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      sku, market, locale, customer: session?.subject
    })
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error('Page service unavailable')
  return parsePage(await res.json())
})`,
'The HTTP method, auth helpers and shape are illustrative. Use your existing authenticated service client. A bundled response may contain member data, so default it to no shared storage until proven public. A single exported React cache wrapper coalesces identical calls in a render, including an idempotent read via POST. Different prefetches or requests still count separately. If a visitor cookie is absent, establish it through an appropriate HTTP entry or action flow; do not set cookies during Server Component rendering or generate unrelated IDs in each consumer. Keep the identity chosen for this request consistent.',
'Compare the same SKU across a hard entry and a Pages soft transition before moving it. Afterward instrument generateMetadata and page with the same primitive arguments. Assert one upstream read per matching server render, no browser page-service call, correct market and identical public output. Repeat a missing product and a service timeout.',
board('Move the legacy responsibilities','Route the old context and page API work to its new owner.',
['ctx.query.sku from the pathname','(await params).sku','useEffect in the root','Read document.location on server','A dynamic segment belongs in the server page’s promised params.'],
['Session-dependent page configuration','Request-scoped server loader','Global QueryClient singleton','Static shared JSON file','Validate session identity on the server and isolate its response.'],
['Two consumers of the same POST read in one render','One shared React cache wrapper','Rely on automatic GET reuse','Separate loaders per component','The identical GET mechanism is insufficient for this POST-based page read.']),
['A Pages link transition worked even when ctx.req was absent. Why would a literal server-only port miss behavior?',
['The old page hook could run in the browser and use a different source for market or identity.','Capture both paths and make that input explicit in the new request adapter.'],
['getInitialProps always ran on the server for every navigation.','This is a key difference from getServerSideProps.'],
['A root layout automatically receives the same context object.','App Router layouts follow segment lifetimes and use different APIs.']],
'Replace getInitialProps with one validated request-scoped page loader. Check both legacy entry paths and keep the old wrapper only while a Pages consumer needs it.','initial app migrate reactCache cookies')
lesson('configuration-registry','Render one configuration safely',18,
'The page API returns an ordered list of content and product modules. A new CMS block ships on Thursday. Older app deployments must still render a valid product on Friday.',
[
'Make the response a versioned contract|Model the envelope as schemaVersion, page identity, public SEO facts, product data and ordered blocks with stable IDs. Verify the SKU and market against the request. Validate shape, count, nesting, text lengths, safe URL schemes and known destinations at runtime. TypeScript alone cannot check JSON. Keep authorization and money logic outside editable configuration.',
'Use a closed renderer registry|Map known discriminators to imported components. A TypeScript discriminated union plus an exhaustive switch is a small, auditable registry. Render server-capable blocks on the server and pass narrow props to client controls. Avoid loading a module named by an API string or executing CMS markup as code.',
'Define compatibility behavior|Validate the envelope first, then each block. An unknown optional campaign can be skipped with a metric and a stable fallback. A missing primary product, incompatible schema or broken price block needs a controlled failure or a compatible renderer. Never turn it into a false 404 or an enabled purchase button with guessed terms.',
'Own ordering and identity|Keep CMS order for supported blocks and use stable block IDs as React keys. Reject duplicate IDs and duplicate purchase controls when the contract allows only one. Validate the required module set after normalization. Use real fixture snapshots in CI and support the previous schema throughout a rollback window.'
],
'app/p/[sku]/blocks.tsx',
`type Block =
  | { id: string, kind: 'hero', heading: string }
  | { id: string, kind: 'copy', body: string }
  | { id: string, kind: 'buy', sku: string }

function renderBlock(b: Block) {
  switch (b.kind) {
    case 'hero': return <h1 key={b.id}>{b.heading}</h1>
    case 'copy': return <p key={b.id}>{b.body}</p>
    case 'buy': return <Buy key={b.id} sku={b.sku} />
    default: return assertNever(b)
  }
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map(renderBlock)}</>
}`,
'Only normalized, validated blocks reach this switch. The parser decides optional versus critical failures using an application-owned policy. Buy is a small client entry. A server renderer can import it without converting the entire registry to a client module. Never spread a raw block into an interactive component.',
'Test six payloads against the same renderer. Use a valid page, an unknown optional banner, an unsupported schema, duplicate IDs, a mismatched product and an absent buy block. Assert stable order, telemetry and a safe response for each. Run against both versions you intend to serve.',
sim('registry','Ship a resilient renderer','Run the page contract against four fixtures. Preserve supported blocks in API order, tolerate an optional unknown module and stop a broken purchase path.'),
['A CMS editor inserts an unfamiliar optional block ahead of the hero. What keeps selection state and product integrity intact?',
['Skip and record the unknown block, validate required content and retain stable IDs.','This tolerates additive changes without remounting every known module or inventing a purchase state.'],
['Use array indexes and pass the entire response to a dynamic client renderer.','Reordering can move state, and raw props increase exposure and transfer.'],
['Fail every route with notFound().','An unknown optional module does not prove that the product is missing.']],
'Keep the single page API. Validate a versioned envelope, render through an allowlist on the server and fail safely on incompatible purchase data.','rsc secure errors')
lesson('retire-react-query','Remove React Query hydration',18,
'The legacy route prefetches the page model on the server. The browser restores the query cache, mounts useQuery and sometimes calls the page endpoint again. You want the entire read path gone from React Query.',
[
'Draw the old lifecycle|A common TanStack Query SSR path creates a request-scoped QueryClient, prefetches a key, dehydrates state and hydrates it into a browser client. Exact names vary by version. Inspect query keys, staleTime, retries, enabled conditions, refetch on focus, invalidation, polling and optimistic writes before deletion. A stale observer may refetch on mount.',
'Replace capabilities explicitly|Let the server page loader own the route snapshot. Pass projections to server blocks and narrow values to client controls. Route selection changes through a shareable URL and server navigation. After a write, reconcile the authoritative action result and invalidate the actual server reads. React cache deduplicates reads in one render. It does not watch windows, poll or retry for you.',
'Remove both producers and observers|For the migrated key remove its server prefetch and dehydration, the consuming useQuery hook and obsolete invalidations together. Avoid keeping both the RSC snapshot and a live query as authorities for the same price. Scope any temporary provider to remaining legacy consumers. Delete the provider and dependency only once all keys and call sites have owners.',
'Prove the new freshness contract|Compare initial document bytes, RSC bytes, browser requests, mount and focus behavior, stale stock after idle, Back and cart mutations. For volatile inventory, explicitly recheck on selection or submit, or implement a small cancellable refresh for the one truly live widget. Document the lost background behavior and guarantee correctness at the server write.'
],
'Before and after · product read',
`// Before · representative Pages integration
await queryClient.prefetchQuery({
  queryKey: ['page', sku, market], queryFn: getPage
})
return { dehydratedState: dehydrate(queryClient) }
// Browser observer also reads ['page', sku, market]

// After · async Server Component
const model = await loadPage(sku, market, locale)
if (!model) notFound()
return <>
  <Blocks blocks={model.blocks} />
  <StockNotice checkedAt={model.stockCheckedAt} />
</>`,
'These are two alternative excerpts. No dehydrated query state or QueryClient is needed for this read in the target. The server still serializes any data handed to client leaves. Keep telemetry for the precise SKU and market combination, using privacy-safe identifiers.',
'In a controlled session, load, focus after the stale window, select another variant, return via Back and submit a cart mutation. Count upstream calls and browser API reads separately. Compare with the query version. Verify the replacement behavior for each removed refetch trigger.',
sim('query','Retire a query end to end','Keep the page snapshot server-owned. Remove the redundant hydration path and browser observer while preserving an authoritative stock check at cart commit.'),
['After removing useQuery, stock no longer refreshes when an idle shopper returns. Does React cache replace this behavior?',
['No. Implement an explicit freshness rule for the widget and recheck at purchase.','Request memoization has no browser focus subscription. The replacement must address the former observer’s responsibilities.'],
['Yes. Add a longer revalidate interval.','A server interval cannot cause a sleeping browser to request data.'],
['Yes. Put the entire model in a new context.','Context distributes a value but provides no refetch behavior.']],
'Retire page-query prefetch, dehydration and observers together. Assign replacements for focus, retries, optimistic changes and stock validation before deleting the provider.','query hydrate reactCache router')
lesson('retire-product-context','Dismantle ProductContext',16,
'Twenty descendants read ProductContext. The description, breadcrumbs and JSON-LD need stable product facts. A selector, gallery and buy button share the shopper’s active variant. Remove the global dependency without creating a second store.',
[
'Classify every consumer|Build a table of read fields, writes, owner and lifetime. Product copy, structured data and breadcrumbs are projections of the same server snapshot. Render them as server blocks with explicit inputs or a shared request loader. A Server Component cannot read a browser context provider. Do not pass the whole page through every layer.',
'Separate identity from interaction|Put a shareable selected color or SKU in the URL. Derive its initial value in the server page. Co-locate transient size or gallery state in the smallest client ancestor that needs it. Pass values and callbacks among those client descendants. Reset at a true product identity change using a key. A shared app layout can survive a SKU navigation.',
'Protect consistency|If a variant changes price or eligibility, use a navigation or explicit action to obtain the authorized next snapshot. Show pending feedback and reject a late response for an older selection. If state is local, synchronize the active offer, image and submitted identifier atomically. Validate the final combination again on the server.',
'Plan a safe removal|Migrate read-only blocks first. Bridge remaining legacy consumers with a provider restricted to that branch if necessary. Assign one source of truth for each field during overlap. Remove the bridge and the old client query for the migrated subtree. Use an import check to prevent the old context from returning.'
],
'app/p/[sku]/buy-panel.tsx',
`'use client'
import { useState } from 'react'

export function BuyPanel({ sku, sizes }: {
  sku: string, sizes: string[]
}) {
  const [size, setSize] = useState('')
  return <form action={addToCart}>
    <input type="hidden" name="sku" value={sku} />
    <SizePicker sizes={sizes} value={size} onChange={setSize} />
    <input type="hidden" name="size" value={size} />
    <button disabled={!size}>Add to cart</button>
  </form>
}
// Server parent: <BuyPanel key={item.sku} {...buyProps} />`,
'Import addToCart from a server action module and SizePicker from local UI. The panel receives a SKU and size options, never the full response. A native required select can extend this example to work before hydration. The server verifies submitted values and current terms.',
'List all old context imports and group by required field. Port two server-only blocks and one interactive cluster. Change SKU A to B, go Back and refresh a variant link. Assert the submitted SKU, price, JSON-LD and visible selection agree and that a stale size cannot slip into the next item.',
board('Reassign context consumers','Pick the narrowest owner for each piece of product state.',
['Breadcrumb name and public JSON-LD','Validated server page snapshot','Root client state','Local storage','Both are read-only projections of the request’s product.'],
['Selected color in a link shared with a friend','URL plus server-derived selection','An unkeyed root provider','Mouseover state','A fresh document must reconstruct the selection.'],
['Uncommitted size shared by picker and buy button','Keyed BuyPanel state','Global ProductContext','Server singleton','Co-locate this interaction and reset on product identity changes.'],
['Final permitted price and stock','Authorized cart transaction','Hidden form fields','Browser query snapshot','The submission must be revalidated against current commercial facts.']),
['The team removed ProductContext but now passes the entire 300 KB page model into a client Blocks component. What is the remaining issue?',
['The client boundary is too broad. Render the registry on the server and pass small projections.','Deleting a provider alone does not shrink serialized props or client dependencies.'],
['Every block now needs a separate API endpoint.','The single server read can feed many server-rendered views.'],
['Server Components require a special context to share values.','Explicit inputs or a shared request wrapper are sufficient.']],
'Replace ProductContext with server projections, URL identity and narrowly keyed local state. Recheck price and availability at the transactional boundary.','rsc mutations secure')
missions.splice(8,0,...missions.splice(24,4))
missions.forEach((m,i)=>{m.id=i;m.c=Math.floor(i/4)})
for(const m of missions){
 const stage=MigrationSequence.get(m.uid)
 if(stage){m.min=stage.minutes;m.preflight=m.lab;m.lab={type:'project',title:stage.title,goal:stage.goal}}
}

