export const configDraftKey='routecraft.forge.config.v1'

const setup=components=>`import {
  loadPage, resolveStore, makeSlots,
  ${components}
} from './store'

export default async function Page() {
  const store = resolveStore()
  const model = await loadPage('atlas')
  const slots = makeSlots(model, await store)

`

export const starter=setup('ClientRegistry')+`  return <ClientRegistry model={model} slots={slots} />
}`

export const serverMap=setup('Block, BuyPanel')+`  return model.blocks.map(block => (
    <Block key={block.id} block={block}
      model={model} slots={slots}
      picker={<BuyPanel model={model} />}
    />
  ))
}`

export const narrow=serverMap.replace('BuyPanel model={model}', 'BuyPanel sku={model.sku} sizes={model.sizes}')
export const solution=narrow.replace('model, await store','model, store')

export const contract=`// Fixture contract · abbreviated for this exercise
// loadPage('atlas') calls the page API once.
// It checks the schema, block IDs and required kinds,
// skips unknown optional kinds and projects:
// { sku, name, currency, price, sizes, blocks }
//
// resolveStore() reads request hints and returns
// one promise for the delivery decision.
// makeSlots(model, store) wraps each location
// block in Suspense if store is still a promise.

// ClientRegistry maps the same blocks inside a
// 'use client' module. Block runs on the server
// when you map the list directly in Page.

export function Block({block, model, slots, picker}) {
  switch (block.kind) {
    case 'hero':
      return <h1>{model.name}</h1>
    case 'copy':
      return <p>{block.body}</p>
    case 'buy':
      return <div>
        {model.currency} {model.price}
        {picker}
      </div>
    case 'delivery':
    case 'local-offer':
      return slots[block.kind]
  }
}

// BuyPanel is interactive. Both fixture variants
// render the same size control. One accepts model,
// the other takes just sku and sizes.`

export const hints=[
 'Keep loadPage and resolveStore in Page. Replace ClientRegistry with model.blocks.map(block => …). Try the Server map example for a starting point.',
 'Return <Block key={block.id} block={block} model={model} slots={slots} picker={<BuyPanel sku={model.sku} sizes={model.sizes} />} />. Only the buy block renders the picker.',
 'Pass the pending promise to makeSlots(model, store). Both store-dependent blocks can suspend while the hero and picker render.'
]

export const objectives=['Map API blocks on the server','Limit client props to SKU and sizes','Stream both location slots']

export function explainConfig({registry,wide,wait}){
 if(registry==='client')return 'The API already runs once. ClientRegistry still brings the block renderer into the client bundle. Start with the Server map example or write the map in Page.'
 if(wide)return 'The server owns the layout, but the picker still receives every block. Replace its model prop with sku and sizes.'
 if(wait==='page')return 'The picker has just what it needs. Now remove the wait in makeSlots so a slow store decision cannot hold up the hero.'
 return 'The API controls order. The server renders each block, both slots share one store lookup and only the size picker needs client state. Try moving a block and selecting a size.'
}
