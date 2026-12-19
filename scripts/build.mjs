import { cp, mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { rooms,workById } from '../src/content/index.mjs'
import { dialogues,pairUrl } from '../src/content/dialogues.mjs'
import { roomPage } from '../src/room.mjs'
import { route, collection } from '../src/layout.mjs'
import { homePage } from '../src/home.mjs'
import { timelinePage, galleryPage } from '../src/route.mjs'
import { tracePage } from '../src/trace.mjs'
import { models,topics,sheets } from '../src/drawing.mjs'
import { wardrobePage } from '../src/wardrobe.mjs'
import { atelierPage } from '../src/atelier.mjs'
import { journalPage } from '../src/journal.mjs'
import { sourcesPage } from '../src/sources.mjs'
import { periods } from '../src/content/periods.mjs'
import { volumes,volumePath,volumeFor,volumeName } from '../src/content/volumes.mjs'
import {comparePage} from '../src/compare.mjs'
import { experiments } from '../src/content/experiments.mjs'
import { writeCredits } from './credits.mjs'

const script = fileURLToPath(import.meta.url)
const root = resolve(dirname(script),'..')
export const output = join(root,'dist')

export function indexRows(){
  const rows=periods.map(p=>[p.name,p.date+' · '+p.features,route(p.id),'assets/art/'+p.cover+'-sm.webp','展厅',[p.id,p.en,p.artists,p.title,volumeName(volumeFor(p.id))].join(' ')])
  for (const v of volumes) rows.push([volumeName(v),v.start+' · '+(v.last-v.first+1)+' 座展厅',volumePath('gallery',v),'assets/guide/'+rooms[v.first-1].id+'-story-sm.webp','分卷',v.words])
  for(const p of rooms) {
    for(const w of p.works){
      const raw=collection[w.id]
      rows.push([w.name,w.author+' · '+p.name,route(p.id)+'#work-'+w.id,'assets/art/'+w.id+'-sm.webp','作品',[raw.original,raw.artist,w.medium,raw.number].join(' ')])
    }
    const lab=experiments[p.id]
    rows.push([lab.name,'艺术工坊 · '+p.name,'atelier.html#lab-'+p.id,'assets/art/'+p.cover+'-sm.webp','实验',lab.field+' '+lab.en])
    rows.push([p.look.name,p.name+' · 旅行造型','wardrobe.html#look-'+p.id,'assets/guide/'+p.id+'-story-sm.webp','造型','Graphtea 时代衣橱 龙娘'])
    rows.push([p.guide.name,p.name+' · 画法研究','wardrobe.html#look-'+p.id+'-study','assets/guide/'+p.id+'-sm.webp','造型','Graphtea 时代衣橱 龙娘'])
  }
  rows.push(['作品并看','艺术展厅 · 并排细读两件作品','compare.html','assets/art/met55433-sm.webp','工具','并置 比较 对比 明暗 灰阶 跨卷 对照'])
  for(const [a,b,title,question] of dialogues)rows.push([title,workById[a].name+' · '+workById[b].name,pairUrl(a,b),'assets/art/'+a+'-sm.webp','作品并看',question])
  rows.push(['描摹室','艺术工坊 · 黑笔、橡皮与本机草稿','trace.html?from=atelier#guide-atelier','assets/guide/atelier-sm.webp','工具','描红 临摹 画画 绘画 线稿 起稿 练习 压感 数位板 鼠标 黑笔 画笔 草稿 Graphtea 白龙娘的铅笔肖像'])
  const thumb=t=>t.src.replace('.webp','-sm.webp')
  for(const t of topics){
    const first=models().find(m=>m.key===t.start)
    rows.push(['描摹'+t.name,t.count+' 张练习 · 按时期挑选',t.entry,thumb(first),'描摹','临摹 画画 '+t.words])
  }
  for(const t of sheets){
    rows.push([t.title,t.era+' · '+t.label,'trace.html?from=room#'+t.key,thumb(t),'描摹',
      [t.artist,t.reference,t.label,t.subject==='pattern'?'花纹 图案':'',t.crop?'局部':'','临摹'].join(' ')])
  }
  return rows
}

export async function build() {
  const pages = new Map(rooms.map(p=>[route(p.id),roomPage(p)]))
  pages.set('index.html',homePage())
  for(const volume of volumes){
    pages.set(volumePath('timeline',volume),timelinePage(volume))
    pages.set(volumePath('gallery',volume),galleryPage(volume))
  }
  pages.set('gallery-all.html',galleryPage(null))
  pages.set('compare.html',comparePage())
  pages.set('trace.html',tracePage())
  pages.set('wardrobe.html',wardrobePage())
  pages.set('atelier.html',atelierPage())
  pages.set('journal.html',journalPage())
  pages.set('sources.html',sourcesPage())
  await mkdir(output, {recursive:true})
  await cp(join(root,'assets'),join(output,'assets'),{recursive:true})
  await writeCredits(join(output,'assets'))
  await writeFile(join(output,'assets/catalog.js'),'window.museumIndex='+JSON.stringify(indexRows())+'\n')
  // A new page must load its matching behavior even when the browser still
  // has the previous release's script cached. Leave image URLs unchanged.
  const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12)
  const font='fonts/journey-serif.woff2'
  const fontVersion=hash(await readFile(join(output,'assets',font)))
  const base=join(output,'assets/base.css')
  await writeFile(base,(await readFile(base,'utf8')).replace('url('+font+')','url('+font+'?v='+fontVersion+')'))
  const assetRef=/((?:src|href)=")(assets\/[\w./-]+\.(?:js|css|woff2))"/g
  const files=new Set([...pages.values()].flatMap(html=>[...html.matchAll(assetRef)].map(m=>m[2])))
  const versions=new Map(await Promise.all([...files].map(async path=>{
    const bytes=await readFile(join(output,path))
    return [path,hash(bytes)]
  })))
  for (const file of await readdir(output)) {
    if (/^gallery-\d\d\.html$/.test(file) && !pages.has(file)) await unlink(join(output,file))
  }
  for (const [filename, html] of pages) {
    const published=html.replace(assetRef,(_,prefix,path)=>prefix+path+'?v='+versions.get(path)+'"')
    // Normalize line endings in imported dimensions and indentation in optional blocks.
    await writeFile(join(output,filename),published.replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'')+'\n')
  }
  console.log(`Built ${pages.size} pages → dist/${'\n'}`)
}

if(process.argv[1] && resolve(process.argv[1])===script) await build()
