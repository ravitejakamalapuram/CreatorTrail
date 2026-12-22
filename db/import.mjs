import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import pg from 'pg'
import {readStudio} from '../src/studio.ts'

// Local operator command only. Reject collisions instead of overwriting later edits.
export async function restore(client, workspace, raw) {
  const {brands,channels,projects}=readStudio(JSON.parse(raw))
  const digest=createHash('sha256').update(raw).digest('hex')
  await client.query('BEGIN')
  try {
    const receipt=await client.query('INSERT INTO pilot_import VALUES ($1,$2,now()) ON CONFLICT DO NOTHING',[workspace,digest])
    if(receipt.rowCount){
      for(const b of brands){
        const row=await client.query(
          'INSERT INTO brand (workspace_id,id,name) VALUES ($1,$2,$3) ON CONFLICT (workspace_id,id) DO UPDATE SET name=excluded.name WHERE brand.name=excluded.name',
          [workspace,b.id,b.name])
        if(!row.rowCount)throw Error('Conflicting brand. Import into a new workspace.')
      }
      for(const c of channels){
        const row=await client.query(
          'INSERT INTO channel (workspace_id,brand_id,id,platform,name) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (workspace_id,id) DO UPDATE SET name=excluded.name WHERE (channel.name,channel.brand_id,channel.platform)=(excluded.name,excluded.brand_id,excluded.platform)',
          [workspace,c.brand,c.id,c.platform,c.name])
        if(!row.rowCount)throw Error('Conflicting channel. Import into a new workspace.')
      }
      for(const p of projects){
        await client.query('INSERT INTO project (workspace_id,id,title,stage,cost_paise,question,decision,note,brand_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
          [workspace,p.id,p.title,p.stage,p.cost,p.test,p.decision,p.note,p.brand])
        for(const t of p.targets){
          await client.query('INSERT INTO destination (workspace_id,project_id,channel_id,posted,brand_id) VALUES ($1,$2,$3,$4,$5)',[workspace,p.id,t,p.posted.includes(t),p.brand])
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
  console.log('Projects in file',readStudio(JSON.parse(raw)).projects.length)
  if(mode==='--commit'){
    const client=new pg.Client({connectionString:process.env.DATABASE_URL})
    await client.connect()
    try{console.log('Inserted',await restore(client,workspace,raw))}
    finally{await client.end()}
  }
}
