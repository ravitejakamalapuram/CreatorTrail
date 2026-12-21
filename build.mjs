import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const read = path=>readFileSync('src/'+path,'utf8')
const rules=stripTypeScriptTypes(read('rules.ts')).replace(/^export /gm,'')
writeFileSync('CreatorTrail.html',read('index.html').replace('/*APP*/',()=>rules+'\n'+read('app.js')))
