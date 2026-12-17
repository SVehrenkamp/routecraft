export function ExerciseNav({active}){
 return <nav className="fg-exercises" aria-label="Forge exercises">
  <a href="/migration/forge" aria-current={active==='waterfall'?'page':undefined}>01 · Break the waterfall</a>
  <a href="/migration/forge/query" aria-current={active==='query'?'page':undefined}>02 · Retire React Query</a>
  <a href="/migration/forge/cache" aria-current={active==='cache'?'page':undefined}>03 · Fix the cache leak</a>
  <a href="/migration/forge/config" aria-current={active==='config'?'page':undefined}>04 · Build a server registry</a>
  <a href="/migration/forge/cart" aria-current={active==='cart'?'page':undefined}>05 · Protect the cart</a>
  <a href="/migration/forge/navigation" aria-current={active==='navigation'?'page':undefined}>06 · Navigate between products</a>
 </nav>
}
