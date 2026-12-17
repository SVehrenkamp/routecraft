import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import vm from 'node:vm'
import ts from 'typescript'
import { workshopRuntime } from './workshop-runtime.mjs'

// Load exactly what Copy returns, after the workshop's own string escaping.
const missions = JSON.parse(workshopRuntime()('JSON.stringify(missions)'))
const code = number => missions[number - 1].code
const nonTS = [1, 4, 20, 22, 28]

// Contracts for omitted application helpers. Framework declarations resolve
// from the installed packages. Related lessons import one another directly.
const helpers = `
import 'next'
declare global {
  type Props = { params: Promise<{ sku: string }> }
  type Product = { sku: string, name: string }
  type ProductProps = { sku: string, market: string, locale: string }
  type PublicItem = Product & {
    image: string, variantUrl: string, publicPrice: number, currency: string, available: boolean
  }
  function Brand(props: { slug: string, sort: 'price' | 'popular' }): React.ReactNode
  function Filters(props: { sort?: string | string[] }): React.ReactNode
  function verifiedSession(jar: Awaited<ReturnType<typeof import('next/headers').cookies>>):
    Promise<{ subject: string } | null>
  const PAGE_API: string
  function parsePage(data: unknown): Parameters<typeof import('./blocks').Blocks>[0]
  function getPublicPage(sku: string, market: string, locale: string): Promise<Product>
  function catalogURL(sku: string): URL
  function authorizedOffer(sku: string, sid?: string): Promise<{ amount: number }>
  function Detail(props: { item: unknown, offer: { amount: number } }): React.ReactNode
  function topReviews(sku: string, market: string): Promise<string[]>
  function topProducts(query: { limit: number }): Promise<Product[]>
  function requirePublicProduct(sku: string): Promise<PublicItem>
  function requireProduct(sku: string): Promise<Product>
  function Hero(props: { product: Product }): React.ReactNode
  type ReviewProps = { result: Promise<string[]> }
  function loadReviewsSafely(sku: string): ReviewProps['result']
  function ReviewSkeleton(): React.ReactNode
  function ReviewList(props: { entries: string[] }): React.ReactNode
  function recordFailure(event: { route: string, digest?: string }): void
  function productURL(args: { sku: string, market: string }): URL
  const catalog: { copy(args: ProductProps): Promise<string> }
  function activeBuckets(): Promise<string[]>
  function publishedInBucket(id: string): Promise<Array<{sku: string, contentUpdatedAt: Date}>>
  function consentAllowsMetrics(): boolean
  function releaseId(): string
  function cohortId(): string
}
`
const fixtures = {
  'helpers.ts': helpers,
  'db.ts': `
    type Row = Product & { description: string, category: string }
    export declare const db: { product: {
      findFirst<K extends keyof Row>(args: {
        where: { sku: string, market: string, published: true },
        select: Record<K, true>
      }): Promise<Pick<Row, K> | null>
    } }
  `,
  'cart.ts': `
    type Line = { sku: string, quantity: number, operationId: string }
    export declare function requireCart(): Promise<{ id: string }>
    export declare function parseLine(form: FormData): {ok: false} | {ok: true, value: Line}
    export declare function commitLine(id: string, value: Line):
      Promise<{ok: true} | {ok: false, publicMessage: string}>
  `,
  'events.ts': 'export declare function verifyCatalogEvent(req: Request): Promise<{sku: string, urgent: boolean} | null>',
  'actions.ts': 'export declare function addToCart(form: FormData): Promise<void>',
  'buy.ts': 'export default function Buy(props: {sku: string}) { return props.sku }',
  'add-button.ts': 'export default function AddButton(props: {sku: string}) { return props.sku }'
}

function solvedPatch(mission) {
  const {source, rows} = mission.lab
  let index = 0
  const body = source.replaceAll('___', () => rows[index++][1])
  assert.equal(index, rows.length)
  switch (mission.uid) {
    case 'segments-and-state':
      return code(2).split('export default')[0] + body
    case 'page-data-methods':
      return `import { cookies } from 'next/headers'
        import { notFound } from 'next/navigation'
        export async function read(url: URL, sku: string) { ${body} }`
    case 'metadata-canonicals':
      return `import type { Metadata, ResolvingMetadata } from 'next'
        export async function metadata(params: Props['params'], base: Awaited<ResolvingMetadata>,
          ORIGIN: URL): Promise<Metadata> { ${body} }`
    default: throw Error('Missing patch context for ' + mission.uid)
  }
}

test('strict type check of 23 code examples and all three solved patches', () => {
  // Virtual files in the companion's module resolution scope. No lab files change.
  const root = path.resolve('retail-lab')
  const files = new Map()
  const add = (name, source) => files.set(path.join(root, name), source)
  const names = {7:'catalog', 9:'page-model', 10:'blocks'}
  for (const [name, source] of Object.entries(fixtures)) add(name, source)
  const examples = missions.filter(m => !nonTS.includes(m.id + 1))
  const patches = missions.filter(m => m.lab.type === 'patch')
  assert.equal(examples.length, 23)
  assert.equal(patches.length, 3)
  for (const m of examples) {
    if (m.uid === 'retire-react-query') {
      const parts = m.code.split(/(?=^\/\/ After ·)/m)
      assert.equal(parts.length, 2)
      assert.doesNotMatch(parts[1], /tanstack|QueryClient/)
      add('pages-before.ts', parts[0])
      add('product-after.tsx', parts[1])
    } else add((names[m.id+1] || m.uid) + '.tsx', m.code + '\nexport {}')
  }
  const config = code(18).split('// next.config.ts on 16.3+\n')[1].replace(/^\/\/ /gm, '')
  add('config.ts', config + ' satisfies import("next").NextConfig')
  for (const m of patches) add(m.uid + '-patch.tsx', solvedPatch(m))
  add('compatibility.ts', `
    import type { ErrorComponent } from 'next/dist/client/components/error-boundary'
    import ErrorUI from './failure-recovery'
    export const boundary: ErrorComponent = ErrorUI
  `)
  const options = {
    strict: true, noEmit: true, skipLibCheck: true, types: ['react'],
    module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
    baseUrl: root, paths: { '@/lib/*': ['./*'] }
  }
  const host = ts.createCompilerHost(options)
  const {fileExists, readFile} = host
  host.fileExists = file => files.has(file) || fileExists(file)
  host.readFile = file => files.get(file) ?? readFile(file)
  const program = ts.createProgram([...files.keys()], options, host)
  const diagnostics = ts.getPreEmitDiagnostics(program)
  assert.equal(ts.formatDiagnostics(diagnostics, host), '')
})

test('route diagrams, HTTP representations, crawler command and decision record', () => {
  assert.match(code(1), /pages\/[\s\S]*checkout\.tsx[\s\S]*app\/[\s\S]*\(store\)\/[\s\S]*brands\/[\s\S]*\[slug\]\/[\s\S]*page\.tsx/)
  for (const path of ['p/[sku]/page.tsx', '@quick/', 'default.tsx', '[...rest]/page.tsx', '(.)p/[sku]/page.tsx']) {
    assert.ok(code(4).split('\n').some(line => line.trim().startsWith(path)), path)
  }
  assert.match(code(20), /GET .*market=US\n.*\n  Response Content-Type: text\/html/)
  assert.match(code(20), /&_rsc=.*\n  RSC: 1\n.*\n  Response Content-Type: text\/x-component/)
  assert.equal(spawnSync('sh', ['-n'], {input: code(22)}).status, 0)
  assert.ok(code(22).includes('http://127.0.0.1:3000/p/atlas?seo=slow'))
  for (const key of ['Decision','Alternative','Hypothesis','Boundary','Evidence','Stop','Recovery','Review']) {
    assert.match(code(28), new RegExp('^' + key + ' +[^ ]', 'm'))
  }
})

test('the copied JSON-LD component preserves text without closing its script', () => {
  // Only this checked-in example is evaluated. No learner input is executed.
  const {outputText} = ts.transpileModule(code(23), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022}
  })
  const exports = {}
  vm.runInNewContext(outputText, {exports, require(name) {
    assert.equal(name, 'react/jsx-runtime')
    return {jsx: (tag, props) => ({tag, props})}
  }})
  const item = {name: 'A </script> < B & C', sku:'blue', image:'/blue.jpg',
    variantUrl:'https://shop.example/blue', publicPrice:19, currency:'USD', available:false}
  const {tag, props} = exports.ProductSchema({item})
  assert.equal(tag, 'script')
  assert.equal(props.type, 'application/ld+json')
  const json = props.dangerouslySetInnerHTML.__html
  assert.ok(!json.includes('<'))
  const data = JSON.parse(json)
  assert.equal(data.name, item.name)
  assert.equal(data.offers.url, item.variantUrl)
  assert.equal(data.offers.availability, 'https://schema.org/OutOfStock')
})
