import {readStudio} from '../src/studio'
export const examples=readStudio({
  version:2,
  brands:[{id:'myth',name:'Mythology'},{id:'film',name:'Short films'},{id:'science',name:'Science'}],
  channels:[
    {id:'yt',platform:'YouTube',brand:'myth',name:'Epic Tales'},
    {id:'ig',platform:'Instagram',brand:'myth',name:'@epictales'},
    {id:'film-yt',platform:'YouTube',brand:'film',name:'After Dark'},
    {id:'film-ig',platform:'Instagram',brand:'film',name:'@afterdark'},
    {id:'facts',platform:'YouTube',brand:'science',name:'Everyday Science'}
  ],
  projects:[
    ['The mountain Hanuman carried','myth',['yt','ig'],3,1,90,'Does the mountain work as the opening shot?'],
    ['Three Knocks','film',['film-yt','film-ig'],3,2,145,'What happens when we start with sound?'],
    ['The secret of the kalasam','myth',['yt','ig'],2,0,72,''],
    ['The story of Jatayu','myth',['yt'],1,0,0,''],
    ['Why we hiccup','science',['facts'],3,1,84,''],
    ['The bridge to Lanka','myth',['yt','ig'],3,2,59,'']
  ].map(([title,brand,targets,stage,n,cost,test],i)=>({
    id:String(i),title,brand,targets,stage,posted:(targets as string[]).slice(0,Number(n)),
    cost:Number(cost)*100,test,note:'',decision:'Open'
  }))
})
