export function projectPage(raw,sku){
 // Mission 10: normalize the envelope before rendering. The existing
 // lib/page-contract.mjs normalizer is available; do not pass raw extras on.
 return {...raw.product,title:raw.seo.title,canonical:raw.seo.canonical,blocks:raw.blocks,internal:raw.internal,merchandising:raw.merchandising}
}
