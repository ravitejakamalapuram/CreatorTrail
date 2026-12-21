// Channel IDs are stable across renames. A project belongs to one brand.
export type Brand = {id:string, name:string}
export type Channel = Brand & {brand:string, platform:string}
export type Video = {
  id:string, brand:string, title:string, stage:number, targets:string[], posted:string[],
  cost:number, test:string, decision:string, note:string
}
export type Workspace = {version:2, brands:Brand[], channels:Channel[], projects:Video[]}
export type Scope = {brand:string, channel:string}
export const all:Scope={brand:'',channel:''}
export const platforms=['YouTube','Instagram','Facebook']
export const outcomes=['Open','Repeat','Revise','Stop','Inconclusive']

function check(ok:unknown): asserts ok {
  if(!ok) throw Error('Invalid studio data')
}
function validName(name:string){
  return typeof name==='string' && name.trim() && name.length<=60
}
function distinct(values:string[]){
  return Array.isArray(values) && new Set(values).size===values.length
}
function index<T extends {id:string}>(rows:T[]){
  check(Array.isArray(rows) && rows.length<=10000)
  const map=new Map<string,T>()
  for(const row of rows){
    check(typeof row.id==='string' && /^[a-z0-9-]{1,64}$/i.test(row.id) && !map.has(row.id))
    map.set(row.id,row)
  }
  return map
}

export function readStudio(input:unknown):Workspace {
  check(input && typeof input==='object' && 'version' in input)
  let data=input as Workspace
  if(input.version===1){
    const old=input as {version:1,projects:Omit<Video,'brand'>[]}
    check(Array.isArray(old.projects) && old.projects.every(p=>Array.isArray(p.targets)&&Array.isArray(p.posted)))
    const brand='legacy'
    data={version:2,brands:[{id:brand,name:'My brand'}],
      channels:['YouTube','Instagram'].map(platform=>({id:platform,name:platform,platform,brand})),
      projects:old.projects.map(p=>({...p,brand,targets:[...p.targets],posted:[...p.posted]}))}
  }
  check(data.version===2)
  const brands=index(data.brands), channels=index(data.channels)
  index(data.projects)
  check(distinct(data.brands.map(b=>b.name.trim().toLowerCase())))
  for(const b of data.brands)check(validName(b.name))
  for(const c of data.channels)check(validName(c.name)&&brands.has(c.brand)&&platforms.includes(c.platform))
  check(distinct(data.channels.map(c=>JSON.stringify([c.brand,c.platform,c.name.trim().toLowerCase()]))))
  for(const p of data.projects){
    check(brands.has(p.brand) && distinct(p.targets) && p.targets.length &&
      p.targets.every(t=>channels.get(t)?.brand===p.brand))
    check(distinct(p.posted) && p.posted.every(t=>p.targets.includes(t)))
    check(Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=3&&(p.stage===3||!p.posted.length))
    check(Number.isSafeInteger(p.cost)&&p.cost>=0&&p.cost<=1e10)
    check([p.title,p.test,p.note].every(t=>typeof t==='string'&&t.length<=500)&&p.title.trim())
    check(outcomes.includes(p.decision) && (p.decision==='Open' ||
      (p.note.trim() && p.test.trim() && p.posted.length===p.targets.length)))
  }
  return data
}

export function scopeFor(data:Workspace, scope?:Scope):Scope {
  const account=data.channels.find(c=>c.id===scope?.channel)
  if(account)return {brand:account.brand,channel:account.id}
  return {brand:data.brands.find(b=>b.id===scope?.brand)?.id||'',channel:''}
}

export function pending(p:Video,channel:string){
  return p.targets.filter(t=>(!channel||t===channel)&&!p.posted.includes(t))
}

export function needsReview(p:Video){
  return !!p.test && p.decision==='Open' && p.posted.length===p.targets.length
}

export function view(data:Workspace, selected:Scope){
  const {brand,channel}=scopeFor(data,selected)
  const rows=data.projects.filter(p=>(!brand||p.brand===brand)&&(!channel||p.targets.includes(channel)))
  function rank(p:Video){
    if(p.stage<3)return 5-p.stage
    if(pending(p,channel).length)return 1
    return needsReview(p)?2:0
  }
  const actions=rows.filter(rank).sort((a,b)=>rank(a)-rank(b))
  const count=(ids:string[])=>channel?Number(ids.includes(channel)):ids.length
  return {
    rows,actions,
    posts:rows.reduce((n,p)=>n+count(p.posted),0),
    planned:rows.reduce((n,p)=>n+count(p.targets),0),
    cost:rows.reduce((n,p)=>n+p.cost,0),
    inProgress:rows.filter(p=>p.stage<3).length
  }
}
