const $ = id=>document.getElementById(id)
const key='creatortrail.v1'
const empty=()=>({version:1,projects:[]})
let state=empty(), locked=false
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const money=n=>(n/100).toLocaleString('en-IN',{style:'currency',currency:'INR'})
const warn=message=>$('notice').textContent=message
function save(data){
  if(locked) return warn('Storage unavailable or damaged. Export existing data before clearing storage.')
  try{
    localStorage.setItem(key,JSON.stringify(validate(data)))
    state=data
    warn('')
    render()
    return true
  }catch{ warn('Could not save. Check your entries and browser storage.') }
}
function render(){
  const rows=state.projects
  $('sample').hidden=!!rows.length
  $('date').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})
  $('stats').textContent=rows.length+' projects · '+rows.reduce((a,p)=>a+p.posted.length,0)+' releases · '+money(rows.reduce((a,p)=>a+p.cost,0))+' spent'
  const button=p=>next(p)?`<button data-act="${p.id}">${next(p).label}</button>`:''
  $('queue').innerHTML=priorities(state).map(p=>`<article><small>${next(p).reason}</small><h3>${esc(p.title)}</h3>${button(p)}</article>`).join('') ||
    (rows.length?'All planned actions complete.':'Add your first project or try the examples.')
  $('list').innerHTML=rows.map(p=>`<article><small>${stages[p.stage]} · ${money(p.cost)}</small>
    <h3>${esc(p.title)}</h3><p>${p.targets.map(t=>t+(p.posted.includes(t)?' ✓':' pending')).join(' · ')}</p>
    ${p.test?'<small>Test · '+esc(p.test)+'</small>':''}
    ${p.note?'<p>'+p.decision+' · '+esc(p.note)+'</p>':''}
    <nav>${button(p)}${p.stage?'<button data-back="'+p.id+'">Undo last step</button>':''}
    <button data-remove="${p.id}">Remove</button></nav></article>`).join('')||'<p>Your videos and review notes will appear here.</p>'
}
$('create').onsubmit=e=>{
  e.preventDefault()
  const form=new FormData(e.target)
  if(!form.getAll('target').length||!form.get('title').trim()) return warn('Choose a destination and enter a title.')
  const p={id:crypto.randomUUID(),title:form.get('title').trim(),cost:Math.round(Number(form.get('cost'))*100),
    targets:form.getAll('target'),posted:[],stage:0,test:form.get('test').trim(),decision:'Open',note:''}
  if(save({...state,projects:[...state.projects,p]})) e.target.reset()
}
$('record').elements.decision.innerHTML=decisions.slice(1).map(d=>'<option>'+d+'</option>').join('')
$('cancel').onclick=()=>$('review').close()
document.addEventListener('click',e=>{
  const {act,remove,back}=e.target.dataset
  if(!act&&!remove&&!back)return
  const data=structuredClone(state)
  const p=data.projects.find(x=>x.id===(act||remove||back))
  if(remove){
    if(!confirm('Remove this project, cost and notes?'))return
    data.projects=data.projects.filter(x=>x!==p)
  }else if(back){
    if(p.note){
      if(!confirm('Reopen review and remove the saved decision?'))return
      p.decision='Open';p.note=''
    }else if(p.posted.length)p.posted.pop()
    else p.stage--
  }else if(p.stage<3)p.stage++
  else if(next(p).target)p.posted.push(next(p).target)
  else{
    $('hypothesis').textContent=p.test
    $('record').reset()
    $('record').onsubmit=event=>{
      event.preventDefault()
      p.note=event.target.elements.note.value.trim()
      p.decision=event.target.elements.decision.value
      if(!p.note)return alert('Add a review note.')
      if(save(data))$('review').close()
    }
    return $('review').showModal()
  }
  save(data)
})
$('sample').onclick=()=>save({version:1,projects:['The third knock','Where the river begins','A story in one breath'].map((title,i)=>({
  id:crypto.randomUUID(),title:'Example · '+title,stage:i===2?1:3,cost:[14500,8200,0][i],
  targets:channels,posted:channels.slice(0,[1,2,0][i]),test:['Open with a sound','Ask a question first',''][i],decision:'Open',note:''
}))})
$('backup').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([locked?localStorage.getItem(key):JSON.stringify(state)],{type:'application/json'}))
  a.download='creatortrail-backup.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('restore').onclick=()=>$('file').click()
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  e.target.value=''
  try{
    if(file.size>50000000)throw Error()
    const data=validate(JSON.parse(await file.text()))
    if(confirm('Replace current workspace with '+data.projects.length+' projects?'))save(data)
  }catch{warn('Invalid backup. Your projects are unchanged.')}
}
try{
  const raw=localStorage.getItem(key)
  if(raw!==null)state=validate(JSON.parse(raw))
}catch{locked=true;warn('Storage unavailable or damaged. Editing is disabled.')}
render()
