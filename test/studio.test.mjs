import {test} from 'node:test'
import assert from 'node:assert/strict'
import {all,readStudio,view,scopeFor,pending} from '../src/studio.ts'
const project={id:'one',stage:3,title:'First',cost:9900,targets:['YouTube','Instagram'],posted:['YouTube'],test:'test',decision:'Open',note:''}
const legacy={version:1,projects:[project]}
const studio=()=>readStudio(legacy)
test('v1 preserves posted channel and shared costs across export',()=>{
  const d=studio()
  assert.deepEqual(readStudio(JSON.parse(JSON.stringify(d))),d)
  assert.equal(view(d,all).cost,9900)
  assert.equal(view(d,all).planned,2)
  assert.equal(view(d,{channel:'YouTube'}).posts,1)
  assert.equal(view(d,{channel:'YouTube'}).actions.length,0)
  assert.equal(view(d,{channel:'Instagram'}).actions.length,1)
  assert.deepEqual(pending({...project,posted:[]},'Instagram'),['Instagram'])
})
test('same-platform accounts are independent, review waits for all',()=>{
  const d=studio(), p=d.projects[0]
  d.channels.push({...d.channels[0],id:'yt2',name:'Second'})
  p.targets.push('yt2')
  p.posted.push('Instagram')
  assert.equal(view(readStudio(d),{channel:'YouTube'}).actions.length,0)
  assert.equal(view(d,{channel:'yt2'}).posts,0)
  p.posted.push('yt2')
  assert.equal(view(d,{channel:'YouTube'}).actions.length,1)
  assert.equal(view(d,all).actions.length,1)
})
test('reject cross-brand links, dangling IDs and duplicate accounts',()=>{
  const d=studio()
  d.brands.push({id:'b',name:'Other'})
  assert.equal(view(d,{brand:'b'}).rows.length,0)
  assert.deepEqual(scopeFor(d,{brand:'b',channel:'Instagram'}),{brand:'legacy',channel:'Instagram'})
  d.channels[0].brand='b'
  assert.throws(()=>readStudio(d))
  d.channels.shift()
  assert.throws(()=>readStudio(d))
  assert.throws(()=>readStudio({...studio(),channels:[...studio().channels,{...studio().channels[0],id:'new'}]}))
})
