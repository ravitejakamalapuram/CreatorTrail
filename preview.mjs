import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const result=await build({stdin:{contents:"import {createRoot} from 'react-dom/client';import Studio from './app/page';createRoot(document.getElementById('app')).render(<Studio/>)",loader:'tsx',resolveDir:process.cwd()},jsx:'automatic',bundle:true,minify:true,write:false})
writeFileSync('CreatorTrail-Studio.html','<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CreatorTrail Studio</title><style>'+readFileSync('app/studio.css','utf8')+'</style><div id="app"></div><script>'+result.outputFiles[0].text.replaceAll(/<\/script/gi,'<\\/script')+'</script></html>')
