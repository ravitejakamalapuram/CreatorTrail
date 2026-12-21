import {useState} from 'react'
import {needsReview,outcomes,platforms,pending} from '../src/studio'
import type {Channel,Workspace,Scope,Video} from '../src/studio'
import {stages} from '../src/rules'

function describe(c:Channel){
  return c.platform===c.name?c.name:c.platform+' · '+c.name
}
const same=(a:string,b:string)=>a.trim().toLowerCase()===b.trim().toLowerCase()

export function Accounts({data,scope,save}:{data:Workspace,scope:Scope,save:(d:Workspace,s:Scope)=>void}){
  const [brand,pick]=useState(scope.brand||data.brands[0]?.id||'')
  const [error,warn]=useState('')
  const [editing,edit]=useState('')
  const existing=data.channels.filter(c=>c.brand===brand)
  const current=existing.find(c=>c.id===editing)
  return <form onSubmit={e=>{
    e.preventDefault()
    const values=new FormData(e.currentTarget)
    const brandName=String(values.get('brandName')).trim()
    const name=String(values.get('account')).trim()
    const platform=String(values.get('platform'))
    if(!brandName||!name)return warn('Enter both names.')
    if(data.brands.some(b=>b.id!==brand&&same(b.name,brandName)))return warn('That brand already exists. Select it above.')
    if(existing.some(c=>c.id!==editing&&c.platform===platform&&same(c.name,name)))return warn('That channel is already listed.')
    const b={id:brand||crypto.randomUUID(),name:brandName}
    const c={brand:b.id,id:editing||crypto.randomUUID(),platform,name}
    save({...data,
      brands:brand?data.brands.map(x=>x.id===brand?b:x):[...data.brands,b],
      channels:editing?data.channels.map(x=>x.id===editing?c:x):[...data.channels,c]
    },{brand:b.id,channel:c.id})
  }}>
    <h2 id="dialog-title">Brands & channels</h2>
    <p>A brand groups related accounts. Add one channel per account. No login needed.</p>
    <label>Choose a brand<select aria-label="Choose a brand" value={brand} onChange={e=>{pick(e.target.value);edit('');warn('')}}>
      {data.brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
      <option value="">+ New brand</option>
    </select></label>
    <label>Brand name<input key={brand} name="brandName" required maxLength={60} placeholder="Mythology" defaultValue={data.brands.find(b=>b.id===brand)?.name}/></label>
    {existing.length>0&&<label>Channel to manage<select value={editing} onChange={e=>{edit(e.target.value);warn('')}}>
      <option value="">+ New channel</option>
      {existing.map(c=><option key={c.id} value={c.id}>{describe(c)}</option>)}
    </select></label>}
    <div key={brand+':'+editing}>
      {current?<><p>{current.platform}</p><input type="hidden" name="platform" value={current.platform}/></>:
      <label>Platform<select name="platform">{platforms.map(p=><option key={p}>{p}</option>)}</select></label>}
      <label>Channel name or handle<input name="account" defaultValue={current?.name} placeholder="@epictales" maxLength={60} required/></label>
    </div>
    {error&&<p role="alert">{error}</p>}
    <button className="primary">{editing?'Save changes':'Add channel'}</button>
  </form>
}

export function Create({data,scope,add}:{data:Workspace,scope:Scope,add:(p:Video)=>void}){
  const [brand,pick]=useState(scope.brand||data.brands[0].id)
  const [error,warn]=useState('')
  return <form onSubmit={e=>{
    e.preventDefault()
    const f=new FormData(e.currentTarget)
    const title=String(f.get('title')).trim()
    const targets=f.getAll('target').map(String)
    if(!title||!targets.length)return warn('Enter a title and select at least one channel.')
    if(scope.channel&&!targets.includes(scope.channel))return warn('Include the selected channel or change your filter first.')
    add({id:crypto.randomUUID(),brand,title,stage:0,targets,posted:[],
      cost:Math.round(Number(f.get('cost'))*100),test:String(f.get('test')).trim(),decision:'Open',note:''})
  }}>
    <h2 id="dialog-title">New project</h2>
    <label>Video title<input name="title" required maxLength={150}/></label>
    {scope.brand?<p>Brand · {data.brands.find(b=>b.id===brand)?.name}</p>:
    <label>Project brand<select value={brand} onChange={e=>pick(e.target.value)}>
      {data.brands.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
    </select></label>}
    <fieldset><legend>Where will you post this video?</legend>
      {data.channels.filter(c=>c.brand===brand).map(c=><label key={c.id}>
        <input type="checkbox" name="target" value={c.id} defaultChecked={!scope.channel||scope.channel===c.id}/>{describe(c)}
      </label>)}
    </fieldset>
    <label>Total cost for this video (₹)<input name="cost" type="number" min="0" max="100000000" step=".01" defaultValue="0" required/></label>
    <label>Experiment question (optional)<input name="test" maxLength={500} placeholder="Does a question make a better opening?"/></label>
    {error&&<p role="alert">{error}</p>}
    <button className="primary">Create project</button>
  </form>
}

export function Details({video:p,channels,brand,scope,update}:{
  video:Video,channels:Map<string,Channel>,brand:string,scope:Scope,update:(p:Video,message:string)=>void
}){
  const due=pending(p,scope.channel)
  const [confirming,confirm]=useState(p.stage===3&&due.length===1?due[0]:'')
  return <>
    <small>{brand}</small><h2 id="dialog-title">{p.title}</h2>
    <p>{stages[p.stage]} · ₹{(p.cost/100).toLocaleString('en-IN')} total</p>
    <h3>Posts by channel</h3>
    {p.targets.map(t=>{
      const c=channels.get(t)!
      const posted=p.posted.includes(t)
      return <div className="destination" key={t}>
        <div>{describe(c)}<p>{posted?'Posted':p.stage===3?'Ready to post':'In production'}</p></div>
        {p.stage===3&&!confirming&&(!scope.channel||scope.channel===t)&&p.decision==='Open'&&
          <button onClick={()=>confirm(t)}>{posted?'Undo':'Log post'}</button>}
      </div>
    })}
    {confirming&&<div className="confirm"><p>{p.posted.includes(confirming)?'Remove the log for ':'Already published on '}{describe(channels.get(confirming)!)}? This only updates your records.</p>
      <header><button onClick={()=>confirm('')}>Cancel</button>
      <button className="primary" onClick={()=>{
        const undo=p.posted.includes(confirming)
        update({...p,posted:undo?p.posted.filter(t=>t!==confirming):[...p.posted,confirming]},undo?'Post log removed.':'Post logged.')
      }}>{p.posted.includes(confirming)?'Remove log':'Confirm posted'}</button></header>
    </div>}
    {scope.channel&&p.targets.length>1&&<p>Switch channels to edit other posts. Production and experiments are shared across this project.</p>}
    {p.stage<3&&<header>
      {p.stage>0&&<button onClick={()=>update({...p,stage:p.stage-1},'Stage updated.')}>Back to {stages[p.stage-1]}</button>}
      <button className="primary" onClick={()=>update({...p,stage:p.stage+1},'Stage updated.')}>Move to {stages[p.stage+1]}</button>
    </header>}
    {p.stage===3&&!confirming&&!p.posted.length&&<button onClick={()=>update({...p,stage:2},'Stage updated.')}>Back to production</button>}
    {p.test&&<><h3>Experiment</h3><p>{p.test}</p></>}
    {p.note&&<p>{p.decision} · {p.note}</p>}
    {needsReview(p)&&!confirming&&<form onSubmit={e=>{
      e.preventDefault()
      const f=new FormData(e.currentTarget)
      const note=String(f.get('note')).trim()
      if(!note)return alert('Enter an observation.')
      update({...p,decision:String(f.get('decision')),note},'Lesson saved in Experiments.')
    }}>
      <label>Decision<select aria-label="Decision" name="decision" defaultValue="Inconclusive">{outcomes.slice(1).map(d=><option key={d}>{d}</option>)}</select></label>
      <label>What did you learn?<textarea name="note" required maxLength={500}/></label>
      <button className="primary">Save lesson</button>
    </form>}
  </>
}
