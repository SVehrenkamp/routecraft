import test from 'node:test'
import assert from 'node:assert/strict'
import { workshopRuntime } from './workshop-runtime.mjs'

test('malformed saved fields do not crash mission views or discard a recoverable note', () => {
  const run = workshopRuntime(JSON.stringify({
    done: 0, stars: null, labs: null, attempts: null, record: null,
    notes: { 0: 'Keep the single API.' }
  }))
  assert.doesNotThrow(() => run('mi=0;step=0;mission(missions[0]);rank();notebook()'))
  assert.match(run('markdown(false)'), /Keep the single API\./)
})

test('an out-of-range saved completion count cannot crash the profile rank', () => {
  const run = workshopRuntime(JSON.stringify({ done: 32 }))
  assert.doesNotThrow(() => run('rank()'))
})

test('legacy progress keeps its original mission identities after the curriculum is reordered', () => {
  const run = workshopRuntime(JSON.stringify({
    done: 2, started: true, step: 2, stars: [0],
    notes: { 0: 'Preserve this architectural decision.' },
    labs: { 1: { v: ['await props.params'], passed: true } }
  }), { reorder: 'missions.unshift(missions.splice(8,1)[0]);missions.forEach((m,i)=>{m.id=i;m.c=Math.floor(i/4)})' })
  assert.equal(run('done()'), 2)
  assert.equal(run('missions[current()].uid'), 'retire-get-initial-props')
  assert.equal(run('S.step'), 0)
  assert.equal(run("S.notes['pages-to-app']"), 'Preserve this architectural decision.')
  assert.equal(run("S.labs['segments-and-state'].passed"), true)
  assert.equal(run("S.stars[0]"), 'pages-to-app')
  assert.match(run('missionRow(missions[1])'), /#mission\/2\/0/)
})

test('version two round trips notes, a brief, settings and partial lab work', () => {
  const run = workshopRuntime()
  const state = run(`validateBackup({format:'routecraft-1',state:{
    done:1,started:true,step:2,sound:true,motion:false,stars:[1],
    notes:{0:'One endpoint.'},attempts:{0:2},record:{0:'Measure the actual baseline.'},
    labs:{1:{v:['await props.params'],passed:false}}
  }})`)
  const restored = run(`S=${JSON.stringify(state)};validateBackup(Progress.backup(S))`)
  assert.equal(restored.notes['pages-to-app'], 'One endpoint.')
  assert.equal(restored.record[0], 'Measure the actual baseline.')
  assert.equal(restored.sound, true)
  assert.equal(restored.motion, false)
  assert.equal(restored.attempts['pages-to-app'], 2)
  assert.equal(restored.labs['segments-and-state'].v[0], 'await props.params')
  assert.equal(restored.step, 2)
})

test('a malformed completion list in local storage preserves independent valid notes', () => {
  const current = JSON.stringify({format:'routecraft-2',state:{schemaVersion:2,
    completed:null,notes:{'pages-to-app':'Do not lose this note.'}
  }})
  const run = workshopRuntime(null, {current})
  assert.match(run('markdown(false)'), /Do not lose this note\./)
  assert.equal(run('recovered'), true)
})

test('damaged JSON offers recovery rather than breaking the workshop', () => {
  const run = workshopRuntime(null, {current:'{"format":'})
  assert.equal(run('recovered'), true)
  assert.equal(run('recoveryData'), '{"format":')
  assert.doesNotThrow(() => run('home()'))
})

test('a newly inserted prerequisite does not erase completed work or a bookmark', () => {
  const run = workshopRuntime(null, {
    current:JSON.stringify({format:'routecraft-2',state:{schemaVersion:2,
      completed:['pages-to-app'],resumeId:'segments-and-state',step:2,
      notes:{'pages-to-app':'Saved before insertion.'},stars:['pages-to-app']
    }}),
    reorder:"missions.unshift({...missions[0],uid:'new-prerequisite'});missions.forEach((m,i)=>{m.id=i;m.c=Math.floor(i/4)})"
  })
  assert.equal(run('done()'), 1)
  assert.equal(run('current()'), 0)
  assert.equal(run('available(missions[1])'), true)
  assert.equal(run('S.step'), 0)
  assert.match(run('starButton(missions[1])'), /aria-pressed="true"/)
  assert.match(run('markdown(false)'), /Saved before insertion\./)
})

test('import rejects unknown formats and prevents imported markup from executing in a note view', () => {
  const run = workshopRuntime()
  assert.throws(() => run("validateBackup({format:'future',state:{}})"), /Unsupported/)
  assert.throws(() => run("validateBackup({format:'routecraft-1',state:{done:-1}})"), /completion/)
  run(`S=validateBackup({format:'routecraft-1',state:{done:0,notes:{0:'<img src=x onerror=alert(1)>'}}})`)
  assert.match(run('notebook()'), /&lt;img/)
  assert.doesNotMatch(run('notebook()'), /<img src=x/)
})

test('oversized imported text is bounded without dropping other mission notes', () => {
  const run = workshopRuntime()
  run(`S=validateBackup({format:'routecraft-1',state:{done:0,notes:{0:'a'.repeat(21000),1:'Retain me.'},record:{0:'b'.repeat(9000)}}})`)
  assert.equal(run("S.notes['pages-to-app'].length"), 20000)
  assert.equal(run("S.record[0].length"), 8000)
  assert.equal(run("S.notes['segments-and-state']"), 'Retain me.')
})
