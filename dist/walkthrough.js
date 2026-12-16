'use strict';
function projectCard(){
 return `<section class="project apart"><div><div class="eyebrow">Companion project · Next.js 16.5.2</div><h3>One API, two routers</h3><p>Edit a real storefront through four graded migration stages. Control synthetic cookies and slow location resolution, inspect actual requests and bring verified workspace evidence back to the course. Start with the lab README.</p></div><div class="group wraprow"><a href="http://127.0.0.1:3000/migration" target="_blank" rel="noopener noreferrer" class="secondary">Open local workbench ↗</a><a class="secondary" href="http://127.0.0.1:3000/migration/timeline" target="_blank" rel="noopener noreferrer">Request timeline ↗</a><a href="retail-lab.zip" class="secondary" download>${icon('code',18)}Download lab (.zip)</a></div></section>`
}
const traces=[
 [
 ['Document request','A direct visit runs the page’s getInitialProps on the server. The fixture creates a new QueryClient.'],
 ['One page API read','The service returns layout, product, content, SEO and a large public merchandising field. The request cache now holds the entire response.'],
 ['Dehydrate the query','The page passes the dehydrated query to the Pages wrapper. HTML and the serialized query travel in the document, including the unused field.'],
 ['Restore the observer','The browser hydrates the cache. useQuery supplies the renderer and ProductContext. A stale observer can refetch when the window regains focus.']
 ],
 [
 ['Document request','The server page and generateMetadata both call the same module-level load function with a primitive SKU.'],
 ['One page API read','React cache shares this read within the render. Validation checks version, product identity, required blocks and their IDs, then projects a narrow model.'],
 ['Render known blocks','The registry builds the hero and copy on the server. Only the SKU and size options cross as props to the interactive panel. Unused merchandising copy stays on the server.'],
 ['Hydrate the controls','The browser activates the size selector. There is no page query observer. A future stock refresh needs an explicit product rule.']
 ]
]
function compareTrace(){
 return `<section class="walk"><div class="eyebrow">Trace a direct visit</div><div class="group"><h3>One endpoint, two paths</h3></div><div class="filters"><button class="chip on" data-path="0">Pages Router</button><button class="chip" data-path="1">App Router</button></div>
 <div id="walkthrough">${drawTrace(0,0)}</div><a class="secondary" href="http://127.0.0.1:3000/migration/timeline" target="_blank" rel="noopener noreferrer">Explore the live request timeline ↗</a></section>`
}
function drawTrace(p,j){
 const t=traces[p],x=t[j]
 return `<div class="track">${t.map(([label],i)=>`<button data-path="${p}" data-point="${i}" class="${j===i?'here':j>i?'was':''}" aria-label="Step ${i+1}, ${label}" aria-pressed="${j===i}"><span>${i+1}</span></button>`).join('')}</div>
 <div class="pageIn" aria-live="polite"><h4>${x[0]}</h4><p>${x[1]}</p></div>
 <div class="apart"><span class="muted">Step ${j+1} of 4</span><button class="secondary" data-path="${j<3?p:1-p}" data-point="${(j+1)%4}">${j<3?'Next step':p?'Trace Pages Router':'Trace App Router'}</button></div></div>`
}
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-path]')
 if(!btn)return
 const p=+btn.dataset.path,j=+btn.dataset.point||0
 $$('.walk .chip').forEach(b=>b.classList.toggle('on',+b.dataset.path===p))
 $('#walkthrough').innerHTML=drawTrace(p,j)
 if(btn.dataset.point)$('#walkthrough .secondary').focus({preventScroll:true})
})

