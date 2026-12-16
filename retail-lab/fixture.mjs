import { createServer } from 'node:http'
import { fixture } from './lib/fixture.mjs'

let calls = 0
createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1:4191')
  if (url.pathname !== '/page' || req.method !== 'GET') {
    res.writeHead(404).end()
    return
  }
  const sku = url.searchParams.get('sku')
  const { status, data } = fixture(sku)
  const ms = sku === 'slow' ? 1300 : 140
  console.log(++calls, JSON.stringify(sku), status, ms+'ms', req.headers['x-lab-caller'])
  setTimeout(() => {
    res.writeHead(status, { 'content-type':'application/json', 'cache-control':'no-store' })
    res.end(JSON.stringify(data))
  }, ms)
}).listen(4191,'127.0.0.1',()=>console.log('Page API listening on 127.0.0.1:4191'))

