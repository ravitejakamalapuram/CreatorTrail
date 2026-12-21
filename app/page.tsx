'use client'
import {useState,useEffect,useRef} from 'react'
import {priorities,validate,channels,decisions,next,stages} from '../src/rules'

type State=Parameters<typeof validate>[0]
type Project=State['projects'][number]
const key='creatortrail.studio.v1'
const samples:State={version:1,projects:[
  ['Three Knocks',3,1,145,'Does opening with sound create suspense?'],
  ['The mountain Hanuman carried',3,2,90,'Start with the mountain already in flight?'],
  ['The secret of the kalasam',2,0,72,''],
  ['When time stood still',1,0,0,''],
  ['The first sunrise',3,2,84,''],
  ['The bridge to Lanka',3,2,59,'']
].map(([title,stage,count,cost,test],i)=>({title:String(title),stage:Number(stage),cost:Number(cost)*100,test:String(test),posted:channels.slice(0,Number(count)),id:String(i),targets:channels,note:'',decision:'Open'}))}
const tabs=['Today','Projects','Experiments','Costs']
const paths=['M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z','M2 5h8l2 3h10v12H2z','M9 3h6 M10 3v7L3 21h18l-7-11V3 M7 15h10','M3 6h18v14H3z M3 6l14-4v4 M21 12h-6v4h6']
const rupees=(n:number)=>'₹'+(n/100).toLocaleString('en-IN')
function Cover({id}:{id:string}){
  const i=id.charCodeAt(0)%3
  return <svg className="cover" viewBox="0 0 96 68" aria-hidden="true">
    <rect width="96" height="68" fill={['#f9af68','#9bc9ba','#b7b4ed'][i]}/>
    <circle cx="61" cy="25" r="16" fill="#fff4ca"/>
    <path d="M0 43L24 17 56 49 77 31 96 45V68H0" fill={['#bd5933','#397e72','#716ba3'][i]}/>
    <path d={['M0 60L39 25 77 60 89 43 96 57V68H0','M0 47Q37 67 62 36L76 22 96 54V68H0','M0 57L36 45V34H41L47 8 53 34H58V45L96 58V68H0'][i]} fill="#202e39"/>
  </svg>
}
export default function Studio(){
  const [data,set]=useState(samples),[demo,setDemo]=useState(true),[tab,go]=useState(0)
  const [error,warn]=useState(''),[current,select]=useState<Project|null>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const file=useRef<HTMLInputElement>(null)
  useEffect(()=>{try{
    const raw=localStorage.getItem(key)
    if(raw){const saved=JSON.parse(raw);set(validate(saved.data));setDemo(saved.demo===true)}
  }catch{warn('Storage unavailable or damaged. Check your backup before editing.')}},[])
  function save(s:State,example=demo){
    try{
      localStorage.setItem(key,JSON.stringify({data:validate(s),demo:example}))
      set(s);setDemo(example);warn('');dialog.current?.close()
    }catch{warn('Could not save. Check storage and project details.')}
  }
  const rows=data.projects, queue=priorities(data), releases=rows.flatMap(p=>p.posted).length
  const cost=rows.reduce((sum,p)=>sum+p.cost,0), ready=rows.filter(p=>p.stage===3).length
  function open(p:Project|null){select(p);dialog.current?.showModal()}
  const action=current&&next(current)
  function submit(form:FormData){
    if(!current){
      const title=String(form.get('title')).trim(),targets=form.getAll('target').map(String)
      if(!title||!targets.length)return alert('Enter a title and choose a destination.')
      save({...data,projects:[...rows,{title,targets,stage:0,id:crypto.randomUUID(),posted:[],cost:Math.round(Number(form.get('cost'))*100),note:'',decision:'Open',test:String(form.get('test')).trim()}]})
      return
    }
    const p={...current}
    if(action?.target)p.posted=[...p.posted,action.target]
    else if(p.stage<3)p.stage++
    else{
      p.decision=String(form.get('decision'));p.note=String(form.get('note')).trim()
      if(!p.note)return alert('Add an observation.')
    }
    save({...data,projects:rows.map(r=>r.id===p.id?p:r)})
  }
  return <div className="shell">
    <aside><strong><span>◢</span> CreatorTrail</strong>
    <small>WORKSPACE</small>
    {tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>go(i)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d={paths[i]}/></svg>{t}</button>)}
    <footer><small>LOCAL STORAGE</small>
    <button onClick={()=>file.current?.click()}>↑ Import pilot</button>
    <input hidden ref={file} type="file" accept=".json" onChange={async e=>{
      const f=e.target.files?.[0];e.target.value=''
      if(!f)return
      try{
        if(f.size>20000000)throw Error()
        const s=validate(JSON.parse(await f.text()))
        if(confirm('Replace this studio with '+s.projects.length+' projects? Export first to keep existing work.'))save(s,false)
      }catch{warn('Invalid pilot backup. Nothing was replaced.')}
    }}/>
    <button onClick={()=>{
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
      a.download='creatortrail-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
    }}>↓ Export JSON</button>
    {demo&&<button onClick={()=>{if(confirm('Clear all sample workspace projects including your changes?'))save({version:1,projects:[]},false)}}>Start empty</button>}</footer></aside>
    <main><header><div><small>{demo?'SAMPLE WORKSPACE':'LOCAL WORKSPACE'} / CREATOR STUDIO</small>
    <h1>{tab===0?'Today’s plan':tabs[tab]}</h1></div><button className="primary" onClick={()=>open(null)}>＋ New project</button></header>
    {error&&<p role="alert">{error}</p>}
    {!tab&&<><div className="columns"><section className="focus"><small>UP NEXT</small>
    <h2>{queue[0]?.title||'All caught up'}</h2>
    <p>{queue.length?next(queue[0])?.reason+' • '+(queue[0].posted.length?'Already logged on '+queue[0].posted.join(', '):'Manual tracking'):'Start a project when you’re ready.'}</p>
    <button onClick={()=>open(queue[0]||null)}>{queue.length?'Review next step':'New project'} →</button>
    <svg viewBox="0 0 210 190" aria-hidden="true"><circle cx="120" cy="87" r="67" fill="#ddfb93"/><path d="M0 190L90 56 143 127 185 76 230 180V200" fill="#559b80"/><path d="M0 174L96 116 117 141 211 53V190H0" fill="#307362"/><path d="M10 190Q100 143 139 151T210 121V190" fill="#19453e"/><path d="M98 188Q196 143 125 135T152 101" fill="none" stroke="#e0ffa2" strokeWidth="4" strokeDasharray="6 5"/></svg>
    </section><section className="summary"><small>ALL PROJECTS</small>
    <div><b>{ready} / {rows.length}</b> ready</div>
    <progress value={ready} max={rows.length||1}/>
    <p>{releases} releases logged</p><p>{rupees(cost)} spent</p></section></div></>}
    <section className="panel"><header><h3>{['Priority queue','Production library','Tests & lessons','Production spend'][tab]}</h3>
    {!tab&&<button onClick={()=>go(1)}>All projects →</button>}{tab===3&&<b>{rupees(cost)}</b>}</header>
    {(tab===0?queue:tab===2?rows.filter(p=>p.test):rows).map(p=><article key={p.id}>
      <Cover id={p.id}/><div><b>{p.title}</b><p>{tab===2?p.test:tab===3?stages[p.stage]:next(p)?.reason||'Complete'}</p>{p.note&&tab===2&&<p>{p.decision} · {p.note}</p>}</div>
      {tab===3?<b>{rupees(p.cost)}</b>:<><span className="badge">{p.posted.length}/{p.targets.length} posted</span>
      <button onClick={()=>open(p)}>{next(p)?.target?'Log release':next(p)?.rank===2?'Review':next(p)?'Advance':'Details'} →</button></>}
    </article>)}
    {!(tab===0?queue.length:tab===2?rows.some(p=>p.test):rows.length)&&<p>No items here yet.</p>}</section>
    <p>Manual tracking only. Logging a release never publishes it.</p></main>
    <dialog ref={dialog}><form key={current?.id||'new'} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget))}}>
      <h2>{current?.title||'New project'}</h2>
      {!current?<><label>Video title<input name="title" required maxLength={150}/></label>
      <label>Experiment question<input name="test" maxLength={500}/></label>
      <label>Cost in ₹<input name="cost" type="number" min="0" max="100000000" step=".01" defaultValue="0" required/></label>
      {channels.map(t=><label key={t}><input type="checkbox" name="target" value={t} defaultChecked/>{t}</label>)}</>:
      <><p>{stages[current.stage]} · {rupees(current.cost)}</p><p>Posted on {current.posted.join(', ')||'no channels yet'}</p>
      <p>{current.test}</p><p>{current.note}</p>
      {action?.target&&<p>Confirm only after publishing on {action.target}.</p>}
      {action?.rank===2&&<><select aria-label="Decision" name="decision">{decisions.slice(1).map(d=><option key={d}>{d}</option>)}</select><textarea aria-label="Observation" name="note" required maxLength={500}/></>}</>}
      <header><button type="button" onClick={()=>dialog.current?.close()}>Close</button>
      {(!current||action)&&<button className="primary">{action?.label||'Create project'}</button>}</header>
    </form></dialog>
  </div>
}
