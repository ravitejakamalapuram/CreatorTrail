'use client'
import {useState,useEffect,useRef} from 'react'
import {readStudio,scopeFor,all,view,needsReview,pending} from '../src/studio'
import type {Workspace,Video,Scope,Channel} from '../src/studio'
import {stages} from '../src/rules'
import {examples} from './examples'
import {Accounts,Create,Details} from './forms'

const key='creatortrail.studio.v2'
const oldKey='creatortrail.studio.v1'
const empty:Workspace={version:2,brands:[],channels:[],projects:[]}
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

type Modal='accounts'|'create'|'details'|'backup'|null
function StudioDialog({close,children}:{close:()=>void,children:React.ReactNode}){
  const dialog=useRef<HTMLDialogElement>(null)
  useEffect(()=>{dialog.current?.showModal()},[])
  return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={close}>
    <button className="close" aria-label="Close" onClick={close}>×</button>{children}
  </dialog>
}

export default function Studio(){
  const [data,setData]=useState(examples)
  const [scope,setScope]=useState(all)
  const [demo,setDemo]=useState(true)
  const [tab,go]=useState(0)
  const [modal,show]=useState<Modal>(null)
  const [project,select]=useState<Video>()
  const [error,warn]=useState('')
  const [loaded,ready]=useState(false)
  const [notice,tell]=useState('')

  useEffect(()=>{
    try {
      const raw=localStorage.getItem(key)??localStorage.getItem(oldKey)
      if(raw){
        const saved=JSON.parse(raw)
        const studio=readStudio(saved.data)
        setData(studio)
        setScope(scopeFor(studio,saved.scope))
        setDemo(saved.demo===true)
      }
      ready(true)
    }catch{warn('Cannot read saved work. Check browser storage before opening this studio again.')}
  },[])

  function save(updated:Workspace,filter=scope,example=demo,message=''){
    try {
      const valid=readStudio(updated)
      const selection=scopeFor(valid,filter)
      localStorage.setItem(key,JSON.stringify({data:valid,scope:selection,demo:example}))
      setData(valid);setScope(selection);setDemo(example);tell(message)
      close()
    }catch{warn('Could not save this change. Check browser storage and the names you entered.')}
  }
  function close(){show(null);warn('')}
  function open(p:Video){select(p);show('details')}
  function replace(updated:Video,message:string){
    save({...data,projects:data.projects.map(p=>p.id===updated.id?updated:p)},scope,demo,message)
  }
  function exportAll(){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}))
    a.download='creatortrail-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  async function importAll(f:File){
    try {
      if(f.size>20000000)throw Error()
      const studio=readStudio(JSON.parse(await f.text()))
      if(confirm('Replace ALL brands and projects with '+studio.brands.length+' brands and '+studio.projects.length+' projects? Export first to keep your work.')){
        save(studio,all,false,'Backup restored.')
        go(0)
      }
    }catch{warn('Invalid backup. Your current projects are unchanged.')}
  }

  const {brand,channel}=scope
  const brands=new Map(data.brands.map(b=>[b.id,b.name]))
  const channels=new Map(data.channels.map(c=>[c.id,c]))
  const available=data.channels.filter(c=>!brand||c.brand===brand)
  const {rows,actions,posts,planned,cost,inProgress}=view(data,scope)
  const first=actions[0]
  const list=tab===0?actions.slice(1,3):tab===2?rows.filter(p=>p.test):rows
  function account(c:Channel){
    return (brand?'':brands.get(c.brand)+' · ')+c.platform+(c.name===c.platform?'':' · '+c.name)
  }
  function reason(p:Video){
    if(p.stage<3)return stages[p.stage]+' in progress'
    const due=pending(p,channel)
    if(due.length)return 'Ready for '+due.map(id=>{const c=channels.get(id)!;return c.name===c.platform?c.name:c.platform+" · "+c.name}).join(', ')
    if(needsReview(p))return 'All posts logged. Review your experiment.'
    return channel?'Posted on this channel':'All posts logged'
  }
  function label(p:Video){
    if(p.stage<3)return 'Update stage'
    if(pending(p,channel).length)return 'Log post'
    return needsReview(p)?'Review test':'Details'
  }
  if(!loaded)return <main role="status">{error||'Opening your studio…'}</main>
  return <div className="shell">
    <aside><strong><span>◢</span> CreatorTrail</strong>
      <small>WORKSPACE</small>
      <nav>{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>{go(i);tell('')}}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d={paths[i]}/></svg>{t}</button>)}</nav>
      <footer><button onClick={()=>show('accounts')}>Brands & channels</button>
      <button onClick={()=>show('backup')}>Backup & restore</button>
      {demo&&<button onClick={()=>{
        if(confirm('Clear all sample data including your changes? Export first to keep your projects.')){
          save(empty,all,false);go(0);show('accounts')
        }
      }}>Start empty</button>}</footer>
    </aside>
    <main>
      <header><div><small>{demo?'SAMPLE DATA':'MY WORKSPACE'} · MANUAL TRACKING</small>
        <h1>{tab===0?'Today’s plan':tabs[tab]}</h1></div>
        <button className="primary" onClick={()=>show(available.length?'create':'accounts')}>
          + {available.length?'New project':'Add channel'}</button>
      </header>
      <div className="filters">
        <label>Brand<select aria-label="Brand" value={brand} onChange={e=>save(data,{brand:e.target.value,channel:''})}>
          <option value="">All brands</option>
          {data.brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
        </select></label>
        <label>Channel<select aria-label="Channel" value={channel} onChange={e=>save(data,{brand,channel:e.target.value})}>
          <option value="">All channels</option>
          {available.map(c=><option key={c.id} value={c.id}>{account(c)}</option>)}
        </select></label>
        <button onClick={()=>show('accounts')}>Manage</button>
      </div>
      <div role="status">{notice}{!modal&&error}</div>
      {!tab&&<div className="columns">
        <section className="focus"><small>{first?'UP NEXT  /  '+brands.get(first.brand):rows.length?'ALL CAUGHT UP':'GET STARTED'}</small>
          <h2>{first?.title||(rows.length?'No pending actions':available.length?'Plan your first video':'Add a channel')}</h2>
          <p>{first?reason(first):rows.length?'All work in this view is complete.':available.length?'Track one project across several channels.':'Group your channels under a brand.'}</p>
          <button onClick={()=>first?open(first):show(available.length?'create':'accounts')}>{first?label(first):available.length?'Create project':'Set up channels'} →</button>
    <svg viewBox="0 0 210 190" aria-hidden="true"><circle cx="120" cy="87" r="67" fill="#ddfb93"/><path d="M0 190L90 56 143 127 185 76 230 180V200" fill="#559b80"/><path d="M0 174L96 116 117 141 211 53V190H0" fill="#307362"/><path d="M10 190Q100 143 139 151T210 121V190" fill="#19453e"/><path d="M98 188Q196 143 125 135T152 101" fill="none" stroke="#e0ffa2" strokeWidth="4" strokeDasharray="6 5"/></svg>
        </section>
        <section className="summary"><small>POSTS LOGGED</small>
          <div><b>{posts} / {planned}</b> planned</div>
          <progress aria-label="Posts logged" value={posts} max={planned||1}/>
          <p>{rows.length} {rows.length===1?'project':'projects'} · {inProgress} in progress</p>
          <p>{rupees(cost)} in project costs</p>
        </section>
      </div>}
      <section className="panel">
        <header><h3>{['Next actions','All projects','Experiments & lessons','Project costs'][tab]}</h3>
          {!tab&&<button onClick={()=>go(1)}>View projects →</button>}
          {tab===3&&<b>{rupees(cost)}</b>}
        </header>
        {tab===3&&<p>Each video’s full cost appears once in this view. A shared video appears on each of its channels. Use All channels for the combined total.</p>}
        {list.map(p=><article key={p.id}>
          <Cover id={p.id}/><div><small>{brands.get(p.brand)}</small><br/><b>{p.title}</b>
          <p>{tab===2?p.test:tab===3?stages[p.stage]:reason(p)}</p>
          {p.note&&tab===2&&<p>{p.decision} · {p.note}</p>}</div>
          {tab===3?<b>{rupees(p.cost)}</b>:<span className="badge">{channel?(p.posted.includes(channel)?'Posted':'Pending'):p.posted.length+'/'+p.targets.length+' posted'}</span>}
          <button onClick={()=>open(p)}>{tab===3?'Details':label(p)} →</button>
        </article>)}
        {!list.length&&<p>{[first?'Only the action above is pending.':'No actions due here.','No videos in this view. Create a project or switch channels.','Add a question when creating a project to track an experiment.','Add a project to start tracking costs.'][tab]}</p>}
      </section>
      <p>Saved in this browser. Logging a post doesn’t publish it.</p>
      {channel&&tab===0&&<p>Costs include the full price of shared projects.</p>}
    </main>
    {modal&&<StudioDialog close={close}>
      {modal==='accounts'&&<Accounts data={data} scope={scope} save={(d,s)=>save(d,s,demo,'Channel settings saved.')}/>}
      {modal==='create'&&<Create data={data} scope={scope} add={p=>{
        save({...data,projects:[...data.projects,p]},scope,demo,'Project created.')
        go(1)
      }}/>}
      {modal==='details'&&project&&<Details video={project} scope={scope} channels={channels} brand={brands.get(project.brand)!} update={replace}/>}
      {modal==='backup'&&<><h2 id="dialog-title">Backup & restore</h2>
        <p>Backups include all brands and channels, even when filtered. Save a copy before switching browsers.</p>
        <button className="primary" onClick={exportAll}>Export all projects</button>
        <label>Restore from a studio or pilot backup<input type="file" accept=".json" onChange={e=>{
          const f=e.target.files?.[0];e.target.value='';if(f)importAll(f)
        }}/></label></>}
      {error&&<p role="alert">{error}</p>}
    </StudioDialog>}
  </div>
}
