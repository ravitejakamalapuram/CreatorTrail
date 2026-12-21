import {restore} from './import.mjs'
import assert from 'node:assert/strict'
import pg from 'pg'
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
try {
  await db.query(readFileSync('db/001.sql','utf8'))
  const prior=randomUUID()
  await db.query("INSERT INTO workspace VALUES ($1,'Before')",[prior])
  await db.query("INSERT INTO project VALUES ($1,'old','Video',3,10,'','Open','')",[prior])
  await db.query("INSERT INTO destination VALUES ($1,'old','YouTube',true)",[prior])
  for(let i=0;i<2;i++)await db.query(readFileSync('db/002.sql','utf8'))
  assert.equal((await db.query("SELECT * FROM destination WHERE workspace_id=$1 AND posted AND brand_id='legacy' AND channel_id='YouTube'",[prior])).rowCount,1)
  const a=randomUUID(),b=randomUUID()
  await db.query("INSERT INTO workspace VALUES ($1,'A'),($2,'B')",[a,b])
  const p={id:'first',title:'Pilot',stage:3,targets:['YouTube','Instagram'],posted:['YouTube'],cost:143,test:'',decision:'Open',note:''}
  const backup=(...projects)=>JSON.stringify({version:1,projects})
  assert.equal(await restore(db,a,backup(p)),1)
  assert.equal(await restore(db,a,backup(p)),0)
  assert.equal(await restore(db,b,backup(p)),1)
  await assert.rejects(restore(db,a,backup({...p,id:'second'},p)),{code:'23505'})
  await assert.rejects(restore(db,randomUUID(),backup(p)),{code:'23503'})
  assert.equal((await db.query('SELECT * FROM project WHERE workspace_id=$1',[a])).rowCount,1)
  assert.equal((await db.query('SELECT * FROM destination WHERE workspace_id=$1 AND posted',[a])).rowCount,1)
  const multi={version:2,brands:[{id:'m',name:'Mythology'},{id:'s',name:'Science'}],
    channels:['one','two','three'].map(id=>({id,name:id,brand:id==='three'?'s':'m',platform:'YouTube'})),
    projects:[{...p,id:'multi',brand:'m',targets:['one','two'],posted:['two']}]}
  assert.equal(await restore(db,a,JSON.stringify(multi)),1)
  assert.equal((await db.query("SELECT * FROM destination WHERE workspace_id=$1 AND project_id='multi'",[a])).rowCount,2)
  await assert.rejects(db.query("UPDATE destination SET channel_id='three' WHERE workspace_id=$1 AND channel_id='one'",[a]),{code:'23503'})
  console.log('Postgres import replay, foreign keys and rollback passed')
} finally {await db.end()}
