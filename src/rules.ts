export const channels = ['YouTube','Instagram']
export const stages = ['Idea','Script','Production','Ready']
export const decisions = ['Open','Repeat','Revise','Stop','Inconclusive']
type Project = {
  id:string, title:string, test:string, cost:number, stage:number,
  targets:string[], posted:string[], decision:string, note:string
}
type State = {version:number, projects:Project[]}

export function validate(s:State){
  const validText = (v:string)=>typeof v==='string' && v.length<=500
  const unique = (a:string[])=>Array.isArray(a) && new Set(a).size===a.length
  if(s?.version!==1 || !Array.isArray(s.projects) || s.projects.length>10000 ||
     !unique(s.projects.map(p=>p.id))) throw Error('Invalid workspace')
  for(const p of s.projects){
    if(typeof p.id!=='string'|| !/^[a-z0-9-]{1,64}$/i.test(p.id) ||
       ![p.title,p.test,p.note].every(validText)|| !p.title.trim() ||
       !Number.isInteger(p.stage)|| !stages[p.stage] ||
       !Number.isSafeInteger(p.cost)||p.cost<0||p.cost>1e10 ||
       !unique(p.targets)||!p.targets.length||!p.targets.every(t=>channels.includes(t))||
       !unique(p.posted)||!p.posted.every(t=>p.targets.includes(t))||
       (p.stage<3 && p.posted.length>0)||!decisions.includes(p.decision)||
       (p.decision!=='Open' && (!p.note.trim()||!p.test.trim()||p.posted.length!==p.targets.length)))
      throw Error('Invalid project')
  }
  return s
}

export function next(p:Project){
  if(p.stage<3) return {rank:5-p.stage,label:'Move to '+stages[p.stage],reason:stages[p.stage]+' in progress'}
  const target=p.targets.find(t=>!p.posted.includes(t))
  if(target) return {rank:1,label:'Mark '+target+' published',reason:'Ready for '+target,target}
  if(p.test && p.decision==='Open') return {rank:2,label:'Record decision',reason:'All releases logged'}
  return null
}
export function priorities(s:State){
  return s.projects.filter(p=>next(p)).sort((a,b)=>next(a)!.rank-next(b)!.rank).slice(0,3)
}
