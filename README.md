# Routecraft · App Router Odyssey

This download contains the interactive course and the Next.js storefront exercise. Open the extracted `routecraft` folder in your editor. All commands below run in that folder, where you see `local.mjs`.

## Quick start

Use Node.js 22 or 24 and npm. This export was tested with Node.js 24. Install the storefront dependencies once, then launch both projects.

```sh
npm --prefix retail-lab ci
npm start
```

Keep the terminal open. Use Ctrl+C to stop everything. To run only the workshop, use `npm run workshop`. It needs Node.js and no package installation.

| Open | What you’ll see |
| --- | --- |
| [Workshop](http://127.0.0.1:4100) | The 28-mission course with the field guide and notebook |
| [Storefront](http://127.0.0.1:3000) | A route index and test cases |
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
| `dist/labs.js`, `dist/walkthrough.js` | Simulations and guided request traces |
| `dist/art.js`, `dist/assets/` | UI artwork, fonts and font licenses |
| `retail-lab/pages/legacy/[sku].jsx` | Pages Router product implementation |
| `retail-lab/app/p/[sku]/page.jsx` | App Router product page, block renderer and metadata |
| `retail-lab/app/p/[sku]/buy-panel.jsx` | Local interactive selection state |
| `retail-lab/lib/load.js`, `retail-lab/lib/page-contract.mjs` | Request reuse, fetch and input validation |
| `retail-lab/lib/fixture.mjs`, `retail-lab/fixture.mjs` | Example catalog and HTTP endpoint |

The companion project uses Next.js 16.5.2. The launcher starts Next in development mode for live edits. See [the lab instructions](retail-lab/README.md) for six hands-on exercises. The original download inside the workshop, `dist/retail-lab.zip`, is a fixed snapshot. Edit the extracted `retail-lab/` source for local development.

## Verify the result

Run `npm test` for the workshop checks and the 13 storefront tests. To compare production output, stop the development launcher. Run these commands in the project root.

```sh
npm run build
npm run start:production
```

In another terminal, from the same folder, run `npm run compare`. It checks the product heading, canonical and response status, then reports decoded HTML sizes and whether the unused merchandising field was sent. These are synthetic examples.

## Transfer your progress

The published workshop and your local copy use separate browser storage. On the [published workshop](https://routecraft-app-router-odyssey.s6jc8yqy74.chatgpt.site), open the avatar and choose **Export progress**. In the local workshop, open the avatar and choose **Import backup**. Importing replaces existing local progress, notes and the architecture brief. Back up any local work you want to keep first.
