import { analyze } from '../../../lib/forge/analyze.mjs'
import { analyzeQuery } from '../../../lib/forge/query-analysis.mjs'
import { analyzeCache } from '../../../lib/forge/cache-analysis.mjs'
import { analyzeConfig } from '../../../lib/forge/config-analysis.mjs'
import { analyzeCart } from '../../../lib/forge/cart-analysis.mjs'
import { analyzeNavigation } from '../../../lib/forge/navigation-analysis.mjs'

const analyzers={waterfall:analyze,query:analyzeQuery,cache:analyzeCache,config:analyzeConfig,cart:analyzeCart,navigation:analyzeNavigation}

self.onmessage=({data:{id,source,exercise}})=>{
 self.postMessage({id,...analyzers[exercise](source)})
}
