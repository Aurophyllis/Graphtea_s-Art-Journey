import {plates} from '../src/fifth/data.mjs'
import {readFile,writeFile,readdir} from 'node:fs/promises'
import {join} from 'node:path'
import {collection} from '../src/layout.mjs'
import {studies} from '../src/drawing.mjs'

// The production notes are the single source for both sizes of each scene.
// The last editing instruction is the prompt for a retouched image.
async function illustrations(){
  const file=new URL('../docs/illustration-prompts.md', import.meta.url)
  const log=(await readFile(file,'utf8')).replaceAll('\r','').replaceAll('\\\n',' \n')
  const blocks=s=>[...s.matchAll(/```text\n([\s\S]*?)\n```/g)].map(m=>m[1])
  const preamble=title=>blocks(log.split('## '+title+'的共同指令')[1])[0]
  const study=preamble('画法研究'),scene=preamble('时代场景')
  const links=[...log.matchAll(/`assets\/guide\/([\w-]+)\.webp`/g)]
  const origins=new Map(links.map(({index,1:id},i)=>{
    const instructions=blocks(log.slice(index,links[i+1]?.index).split('\n## ')[0])
    if(!instructions.length)throw Error('Missing instructions for '+id)
    const prefix=/^\d\d$/.test(id)?study+' \n':id.endsWith('-story')?scene+'\n':''
    return [id,instructions.length>1?instructions.at(-1):prefix+instructions[0]]
  }))
  const next=await readFile(new URL('../docs/continuations-prompts.md',import.meta.url),'utf8')
  for(const [,id,prompt] of next.replaceAll('\r','').matchAll(/`assets\/guide\/(\d\d(?:-story)?)\.webp`\n+```text\n([\s\S]*?)\n```/g)){
    if(origins.has(id))throw Error('Duplicate illustration record for '+id)
    origins.set(id,prompt)
  }
  return origins
}

export async function credits(){
  const originals=await illustrations()
  const records=new Map()
  function add(folder,id,origin){
    for(const suffix of ['','-sm'])records.set(folder+'/'+id+suffix+'.webp',origin)
  }
  for(const [id,instruction] of originals)add('guide',id,instruction)
  const fifth=await readFile(new URL('../docs/volume-v-art.md',import.meta.url),'utf8')
  for(const [,id,prompt] of fifth.replaceAll('\r','').matchAll(/`assets\/fifth\/([\w-]+)\.webp`\n+```text\n([\s\S]*?)\n```/g))add('fifth',id,prompt)
  for(const [folder,index] of [['art',collection],['study',studies],['fifth',plates]])for(const [id,r] of Object.entries(index)){
    const license={'CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC BY-SA 4.0':'https://creativecommons.org/licenses/by-sa/4.0/'}[r.rights]
    add(folder,id,[r.original,r.artist,r.date,r.credit,r.url,r.image,r.rights,license,'Resized and encoded as WebP.'].filter(Boolean).join('\n'))
  }
  return records
}

// WebP credits live beside the rasters. The browser never has to fetch them.
export async function writeCredits(root){
  const origins=await credits()
  for(const folder of ['art','guide','study','fifth']){
    const names=await readdir(join(root,folder))
    for(const name of names.filter(n=>n.endsWith('.webp'))){
      const prompt=origins.get(folder+'/'+name)
      if(!prompt)throw Error('Image origin missing for '+folder+'/'+name)
      await writeFile(join(root,folder,name+'.json'),JSON.stringify({prompt},null,2)+'\n')
    }
  }
}
