import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validate,priorities,next,channels} from '../src/rules.ts'
const p={id:'a',title:'First',cost:0,stage:0,targets:channels,posted:[],test:'Hook',decision:'Open',note:''}
const state=(...projects)=>({version:1,projects})
test('distribution before review before production, capped at three',()=>{
  const s=validate(state(p,{...p,id:'b',stage:3,posted:channels},{...p,id:'c',stage:3},{...p,id:'d',stage:2}))
  assert.deepEqual(priorities(s).map(x=>x.id),['c','b','d'])
  assert.equal(s.projects[0].id,'a')
})
test('remaining destination only',()=>assert.equal(next({...p,stage:3,posted:['Instagram']}).target,'YouTube'))
test('completion removes action',()=>assert.equal(next({...p,stage:3,posted:channels,note:'retry',decision:'Repeat'}),null))
test('unique project ids required',()=>assert.throws(()=>validate(state(p,p))))
test('invalid imports rejected',()=>{
  for(const patch of [{id:'" onclick="'},{stage:5},{cost:-1},{posted:['YouTube']},{targets:[]},{decision:'Stop'},{posted:['Other'],stage:3}])
    assert.throws(()=>validate(state({...p,...patch})))
})
test('valid backup survives roundtrip',()=>assert.deepEqual(validate(JSON.parse(JSON.stringify(state(p)))),state(p)))
