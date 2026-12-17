const requiredText = (value, max) =>
  typeof value === 'string' && value.length <= max && value.trim().length > 0

export function normalize(page, sku) {
  return projectDocument(page,sku,false)
}

export function normalizeComposition(page,sku){
  return projectDocument(page,sku,true)
}

function projectDocument(page,sku,allowLocationSlots){
  if (!requiredText(sku,128) || page?.version !== 1 || page?.product?.sku !== sku ||
      !Array.isArray(page.blocks) || page.blocks.length > 32) throw Error('Envelope mismatch')
  const { name, price, sizes, currency } = page.product
  if (!requiredText(name,120) ||
      !Number.isFinite(price) || price < 0 || currency !== 'USD' ||
      !Array.isArray(sizes) || !sizes.length || sizes.length > 4 || new Set(sizes).size !== sizes.length ||
      !sizes.every(s => ['S','M','L','XL'].includes(s)) ||
      !requiredText(page.seo?.title,140) ||
      page.seo.canonical !== '/p/' + encodeURIComponent(sku)) throw Error('Invalid public facts')
  const ids = new Set(), blocks = [], warnings = []
  for (const b of page.blocks) {
    if (!requiredText(b?.id,128) || ids.has(b.id)) throw Error('Invalid block ID')
    ids.add(b.id)
    if (b.kind === 'hero' || b.kind === 'buy') blocks.push({ id:b.id, kind:b.kind })
    else if (allowLocationSlots && ['delivery','local-offer'].includes(b.kind)) blocks.push({id:b.id,kind:b.kind})
    else if (b.kind === 'copy' && requiredText(b.body,1999)) {
      blocks.push({ id:b.id, kind:b.kind, body:b.body })
    } else if (b.kind === 'campaign-v2') warnings.push('unsupported-optional-campaign')
    else throw Error('Unsupported block')
  }
  const required=allowLocationSlots?['hero','copy','buy','delivery','local-offer']:['hero','buy']
  for (const kind of required) {
    if (blocks.filter(b=>b.kind===kind).length !== 1) throw Error('Invalid required blocks')
  }
  return { sku, name, price, currency, sizes, title: page.seo.title,
    canonical: page.seo.canonical, blocks, warnings }
}

// Bound the decoded response even when compression or chunking hides its size.
export async function readPageDocument(response) {
  const reader=response.body?.getReader()
  if(!reader)throw Error('Empty page document')
  const decoder=new TextDecoder('utf-8',{fatal:true})
  let bytes=0, text=''
  try {
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      bytes+=value.byteLength
      if(bytes>256*1024)throw Error('Page document exceeds size limit')
      text+=decoder.decode(value,{stream:true})
    }
    return JSON.parse(text+decoder.decode())
  } catch(error) {
    await reader.cancel().catch(()=>{})
    throw error
  } finally {
    reader.releaseLock()
  }
}

export async function pageRequest(sku, caller, recovery) {
  const base = typeof window === 'undefined'
    ? (process.env.ROUTECRAFT_FIXTURE_ORIGIN || 'http://127.0.0.1:4191')+'/page' : '/fixture/page'
  const query=new URLSearchParams({sku})
  if(recovery)query.set('recovery',recovery)
  const res = await fetch(base+'?'+query, {
    cache:'no-store', headers:{'x-lab-caller':caller}, signal: AbortSignal.timeout(4000)
  })
  if (res.status === 404) return null
  if (!res.ok) throw Error('Page service unavailable')
  return readPageDocument(res)
}

