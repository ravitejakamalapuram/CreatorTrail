import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import pg from 'pg'
import {validate} from '../src/rules.ts'

// Local operator command only. Reject collisions instead of overwriting later edits.
export async function restore(client, workspace, raw) {
  const {projects}=validate(JSON.parse(raw))
  const digest=createHash('sha256').update(raw).digest('hex')
  await client.query('BEGIN')
  try {
    const receipt=await client.query('INSERT INTO pilot_import VALUES ($1,$2,now()) ON CONFLICT DO NOTHING',[workspace,digest])
    if(receipt.rowCount){
      for(const p of projects){
        await client.query('INSERT INTO project (workspace_id,id,title,stage,cost_paise,question,decision,note) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
          [workspace,p.id,p.title,p.stage,p.cost,p.test,p.decision,p.note])
        for(const t of p.targets){
          await client.query('INSERT INTO destination VALUES ($1,$2,$3,$4)',[workspace,p.id,t,p.posted.includes(t)])
        }
      }
    }
    await client.query('COMMIT')
    return receipt.rowCount?projects.length:0
  } catch(error){
    await client.query('ROLLBACK')
    throw error
  }
}
if(import.meta.main){
  const [, ,file,workspace,mode]=process.argv
  const raw=readFileSync(file,'utf8')
  console.log('Projects in file',validate(JSON.parse(raw)).projects.length)
  if(mode==='--commit'){
    const client=new pg.Client({connectionString:process.env.DATABASE_URL})
    await client.connect()
    try{console.log('Inserted',await restore(client,workspace,raw))}
    finally{await client.end()}
  }
}
