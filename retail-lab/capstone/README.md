# Summit Pass · Winter launch

You own a two-product pilot for Northstar Outfitters. A confirmed wrong-store order stops exposure. You have six weeks before the freeze. Management wants an earlier product reveal, merchandising needs to reorder the page without a deployment, and checkout must honor the offer the shopper saw. Decide whether the change earns its operating cost.

## Working agreement

1. Record your design in the [workshop](http://127.0.0.1:4100/#capstone). Include a simpler Pages option and a falsifiable prediction. The four phases are open for independent practice.
2. Inspect the [Pages baseline](../pages/legacy/%5Bsku%5D.jsx) and its [parallel reads](../lib/migration/pages-comparison.mjs). Keep one configuration API. Move product ownership out of getInitialProps, React Query hydration and global product context. Preserve the public canonical even though the candidate runs on a separate test path.
3. From the repository root, run `npm ci`, `npm --prefix retail-lab ci` and `npx playwright install chromium` once. Run `npm start` for live editing. Open [the scenario builder](http://127.0.0.1:3000/summit). In the standalone download, run `npm ci` and `npx playwright install chromium` inside retail-lab, then start `npm run fixture` and `npm run dev` in separate shells. Keep the workshop available for the design and defense.
4. Change only [workspace/product.jsx](workspace/product.jsx) and [workspace/purchase.mjs](workspace/purchase.mjs). Add local helpers inside those files. The grader hashes them together before and after a run. Work in trusted local source. All fixtures and transactions are synthetic. The intentionally failing starter can serialize a synthetic diagnostic field and misreport a declined order.
5. Run `npm run capstone:grade` from either project root. It builds the whole companion in `.next-migration`, starts isolated loopback services and runs HTTP and Chromium checks. Finish any other grader first. The ordinary development server can stay up. A completed run writes `retail-lab/evidence/summit.json`, including on failed gates. A failed command before the checks finish can leave an older report. Check the terminal output, time and digest.
6. Import the report under **Validate**. Each run replaces the prior results. All eight gates must pass in one run to open the final response form. Earlier missions award their own XP. No capstone report grants mission credit.
7. Export the review packet for a peer. Compare the source digest with your last run before presenting. Export your course backup separately to move the editable draft. Neither file includes your code.

The starter and reference directories are read-only comparison points by convention. Preserve your changes before copying any file. The reference is one possible implementation. `npm run migration:verify` checks it and the deliberately broken starter without issuing a workspace report.

## Application contract

The host at `app/summit/[track]/[sku]/page.jsx` supplies route inputs and the switch-product link. Keep the two exports in `product.jsx`.

- `metadata({sku, release, run})` returns Next metadata. The model carries the public title and canonical path. The companion resolves it against its loopback metadata base. A missing SKU must produce a real 404 on the direct request. A bad configuration for a real product is a different outcome.
- Default `Storefront({sku, release, run, scenario, cart})` owns how data is read and rendered. The route is dynamic. The workspace can use Next and React APIs. Cache Components are off. Do not put mixed or personalized responses in shared storage.
- `../services` supplies three functions. `pageAPI(sku, release, run)` makes one uncached call, returns an untrusted envelope or null for absence and throws on service failure. `project(raw, sku)` validates and projects public facts. It rejects incompatible schemas, duplicate IDs and missing required blocks. It omits a recognized optional campaign. `locate(run, scenario)` reads the supplied request snapshot and performs a real asynchronous resolver call. It resolves to a resolved, unresolved or unavailable state. A valid session delivery hint takes precedence over preference. The visitor ID is attribution only. This pilot assumes the page contract can return before location.
- The public model has `sku`, `name`, `title`, `canonical`, `currency`, `price`, `sizes`, `blocks` and `warnings`. Every supported block needs a wrapper with `data-block={block.id}` in API order. Render the hero as an h1 with `data-product-heading={sku}`, copy as its body, and purchase with visible currency and amount, a size selector and the supplied `cart` element. Alpine has no local slots. The configured Atlas page also contains delivery and local-offer blocks. No raw page envelope or session data should cross a browser boundary.
- `../components` exports `SizePicker` (sku and sizes), `Delivery` and `Perk` (a result promise), `PendingFulfillment` and `Unavailable`. They provide stable observation points. Use the unavailable component for invalid catalog releases. A delivery failure leaves a usable product. Preserve the picker’s accessible name and selection message.
- The cart is a separate fixed probe for one Atlas M, $89, North pickup. The browser size picker covers browsing behavior. A delivery cookie is independent of pickup. Each launch opens a fresh cart and invalidates the previous session in that browser. The selected change is applied after the original quote. The old quote remains visible.
- `command({id, shown, current})` in `purchase.mjs` returns `{action:'add', id, revision, quantity:1}`. An offer contains revision, cents, store and stock. Preserve the shopper’s intent through retries. The supplied Server Action retrieves the session cart. The fixture checks the offer, validates remaining stock and records the outcome atomically in one process. Only the service can write a line.
- `outcome(result)` returns `unconfirmed` for an error or absent receipt, `added` for a successful add, or the receipt’s ordered issue codes joined by `+` (store, price, stock). A replay preserves the original outcome and line count. The fixture has no real checkout, transactional database or multi-region reservation protocol.

## Acceptance and review

| Gate | Evidence required |
| --- | --- |
| Critical path | Actual Atlas h1 and pending delivery section arrive before the resolved section on the slow run. Compare the paired Pages request. |
| Read budget | One page API call across metadata and rendering. One location call across both store slots. |
| Privacy | Same visitor and URL, two SDD stores. The current store wins. No raw visitor value, internal sentinel or unused merchandising copy in HTML or RSC. |
| Configuration | Optional campaign release yields shipping, details, primary, perk, purchase in order. Invalid required data displays a controlled failure without a buy control. |
| Discovery | With scripts disabled, Atlas has its public title, h1, canonical and USD 89. The retired SKU returns 404. |
| Resilience | A 503 and a timeout both preserve the product and expose unavailable fulfillment. |
| Navigation | Selecting M then switching to Alpine clears the selection. No second document or legacy browser snapshot read during the observed transition. |
| Purchase | Replay the original add under unchanged, price, stock, store and combined changes. Verify the service line count and displayed outcome. |

The paired local stream compares arrival of HTML tags. The candidate includes two extra configured slots. A single pair cannot establish field p75, LCP, search indexing or release safety. The report is a local learning artifact and can be edited. Inspect the implementation and reproduce results before trusting them.

### Peer review rubric

Mark each response **supported**, **needs evidence** or **unsafe**. Require a concrete correction for every unresolved item.

- Engineering should trace the request from the cookie snapshot through metadata, ordered blocks and the first useful response. Ask which dependency would eliminate the observed gain. Inspect the browser import graph and verify removal of the old provider and query lifecycle.
- Checkout should explain the authoritative write, the original quote, the distinction between SDD and pickup, and the outcome of an uncertain retry. Ask what must change with two writers in different regions.
- Leadership should compare the pilot to optimized Pages, distinguish local observations from canary data and defend a stop decision. Ask who restores routing, how to verify existing tabs and what would allow a new pilot.

The workshop checks completeness, evidence selection and the explicit stop rule. A person must evaluate the reasoning. Keep real customer data and internal architecture documents outside this synthetic lab.
