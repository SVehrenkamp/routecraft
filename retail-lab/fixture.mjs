import { createFixtureServer } from './lib/fixture-server.mjs'
createFixtureServer().listen(4191,'127.0.0.1',()=>console.log('Page API listening on 127.0.0.1:4191'))
