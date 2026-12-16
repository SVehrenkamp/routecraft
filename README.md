# Routecraft · App Router Odyssey

This download contains the interactive course and the Next.js storefront exercise. Open the extracted `routecraft` folder in your editor. All commands below run in that folder, where you see `local.mjs`.

## Customize for your organization

Start with the [agent handoff](docs/AGENT_HANDOFF.md). It includes a prompt for your internal coding assistant, a map of the branding and architecture files, and a [company context template](docs/ORGANIZATION.template.md). The handoff works without access to the original chat. Use the full repository for this workflow. The downloadable lab ZIP contains only the companion app.

## Quick start

Use Node.js 22 or 24 and npm. This version was verified with Node.js 22.19.0. Install the storefront dependencies once, then launch both projects.

```sh
npm --prefix retail-lab ci
npm start
```

Keep the terminal open. Use Ctrl+C to stop everything. To run only the workshop, use `npm run workshop`. It needs Node.js and no package installation.

| Open | What you’ll see |
| --- | --- |
| [Workshop](http://127.0.0.1:4100) | The 28-mission course with the field guide and notebook |
| [Storefront](http://127.0.0.1:3000) | A route index and test cases |
| [Migration workbench](http://127.0.0.1:3000/migration) | Editable missions 9–12, cookie scenarios, slow location resolution and actual request traces |
| [Request timeline](http://127.0.0.1:3000/migration/timeline) | Scrub paired Pages and App Router captures to see where location delays product HTML |
| [Pages Router product](http://127.0.0.1:3000/legacy/atlas) | getInitialProps, React Query hydration and ProductContext |
| [App Router product](http://127.0.0.1:3000/p/atlas) | A request-scoped loader, server block registry and local state |
| [Fixture API](http://127.0.0.1:4191/page?sku=atlas) | The JSON document shared by the two product implementations |

No account, API key or production data is required. If a port is in use, stop the conflicting local process before retrying. Both product pages use the same synthetic public catalog. Compare the fixture terminal log and the browser Network panel when switching products.

## Find the source

The workshop is written in HTML, CSS and JavaScript. The files in `dist/` are editable source. Save changes and refresh the browser. No bundling step is required.

| File | Responsibility |
| --- | --- |
| `dist/index.html`, `dist/style.css` | Entry point and responsive presentation |
| `dist/course.js` | Chapters, lesson text, code examples, references and checkpoint questions |
| `dist/app.js` | Navigation, progression, scoring, notes, backup and export |
| `dist/progress.js` | Validated saved-state and backup migration using permanent mission IDs |
| `retail-lab/migration/course-contract.cjs`, generated `dist/migration.js` | Shared migration stages and evidence validation |
| `retail-lab/migration/workspace/` | Five editable files for the executable migration sequence |
| `retail-lab/migration/grade.mjs` | Isolated production/browser grading and evidence output |
| `dist/labs.js`, `dist/walkthrough.js` | Simulations and guided request traces |
| `dist/art.js`, `dist/assets/` | UI artwork, fonts and font licenses |
| `retail-lab/pages/legacy/[sku].jsx` | Pages Router product implementation |
| `retail-lab/app/p/[sku]/page.jsx` | App Router product page, block renderer and metadata |
| `retail-lab/app/p/[sku]/buy-panel.jsx` | Local interactive selection state |
| `retail-lab/lib/load.js`, `retail-lab/lib/page-contract.mjs` | Request reuse, fetch and input validation |
| `retail-lab/lib/fixture.mjs`, `retail-lab/fixture.mjs` | Example catalog and HTTP endpoint |

The companion project uses Next.js 16.5.2. The launcher starts Next in development mode for live edits. Follow [the executable migration sequence](retail-lab/migration/README.md) for missions 9–12, and [the lab instructions](retail-lab/README.md) for further exercises. Edit the extracted `retail-lab/` source. The workshop download is generated from that same source using `npm run package:lab` (requires the `zip` command). `npm run check:package` checks its contents using `unzip` and also detects a stale shared course contract.

## Verify the result

Run `npm test` for progress/evidence checks, workshop checks and storefront contract/assessment tests. To compare production output, stop the development launcher. Run these commands in the project root.

```sh
npm run build
npm run start:production
```

In another terminal, from the same folder, run `npm run compare`. It checks the product heading, canonical and response status, then reports decoded HTML sizes and whether the unused merchandising field was sent. These are synthetic examples.

Browser regression tests exercise real workshop interactions on desktop and mobile Chromium: progress migration, storage recovery, labs, checkpoints, notes, backups and keyboard access. Install the development dependencies and browser once:

```sh
npm ci
npx playwright install chromium
npm run test:e2e
```

The browser suite starts its own workshop, or reuses an existing local workshop server. `npm test` also runs the saved-state migration and resilience tests. GitHub Actions runs these checks, the browser suite, the production build and the renderer comparison on pull requests and pushes to `main`.

Cookie-dependent location resolution and visitor identity are covered in the migration, streaming, caching and measurement lessons and the new executable workbench. [The enterprise context](docs/ENTERPRISE_CONTEXT.md) records the architectural themes. The original product comparison remains public; the workbench adds a separate synthetic resolver and declared demo-persona policy.

To begin the executable sequence, run `npm run migration:grade -- --mission=9`. The starter intentionally fails. Edit `retail-lab/migration/workspace/`, rerun the grader, and import `retail-lab/evidence/mission-9.json` into mission 9's Lab. Continue through mission 12. `npm run migration:verify` checks the reference implementation and confirms the starter's failures without granting course evidence. The grader uses `.next-migration` and temporary loopback servers, preserving your normal app. The behavioral receipts are self-paced evidence, not signed credentials or production performance results.

## Transfer your progress

The published workshop and your local copy use separate browser storage. On the [published workshop](https://routecraft-app-router-odyssey.s6jc8yqy74.chatgpt.site), open the avatar and choose **Export progress**. In the local workshop, open the avatar and choose **Import backup**. Importing replaces existing local progress, notes and the architecture brief. Back up any local work you want to keep first.

This version imports original `routecraft-1` backups and automatically migrates original local progress. New state and `routecraft-2` backups use permanent mission IDs, preserving lesson identity when content is reordered. New backups require this updated workshop; older published versions may only accept the original format. The original local v1 storage is retained. If saved fields need repair, recoverable notes are kept and **Export recovery data** in your profile provides the damaged original.
