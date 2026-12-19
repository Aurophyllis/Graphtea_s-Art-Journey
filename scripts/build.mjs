import {fifthPages,fifthRows} from '../src/fifth/pages.mjs'
import { cp, mkdir, readFile, writeFile, readdir, unlink } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {inLanguage,say,localize} from '../src/locale.mjs'
import {edition,volumeFor} from '../src/edition.mjs'
import {pairUrl} from '../src/content/dialogues.mjs'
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
import {volumePath,volumeName} from '../src/content/volumes.mjs'
import {comparePage} from '../src/compare.mjs'
import { writeCredits } from './credits.mjs'

const script = fileURLToPath(import.meta.url)
const root = resolve(dirname(script),'..')
export const output = join(root,'dist')

export function indexRows(){
  const {volumes,periods,rooms,experiments,dialogues,workById}=edition()
  const rows=periods.map(p=>[p.name,p.date+' · '+p.features,route(p.id),'assets/art/'+p.cover+'-sm.webp',say('展厅',"Gallery"),[p.id,p.en,p.artists,p.title,volumeName(volumeFor(p.id))].join(' ')])
  for (const v of volumes) rows.push([volumeName(v),v.start+' · '+(v.last-v.first+1)+say(' 座展厅'," galleries"),volumePath('gallery',v),'assets/guide/'+rooms[v.first-1].id+'-story-sm.webp',say('分卷',"Volume"),v.words])
  for(const p of rooms) {
    for(const w of p.works){
      const raw=collection[w.id]
      rows.push([w.name,w.author+' · '+p.name,route(p.id)+'#work-'+w.id,'assets/art/'+w.id+'-sm.webp',say('作品',"Work"),[raw.original,raw.artist,w.medium,raw.number].join(' ')])
    }
    const lab=experiments[p.id]
    rows.push([lab.name,say('艺术工坊 · ',"Studio · ")+p.name,'atelier.html#lab-'+p.id,'assets/art/'+p.cover+'-sm.webp',say('实验',"Experiment"),lab.field+' '+lab.en])
    rows.push([p.look.name,p.name+say(' · 旅行造型'," · Travel portrait"),'wardrobe.html#look-'+p.id,'assets/guide/'+p.id+'-story-sm.webp',say('造型',"Portrait"),say('Graphtea 时代衣橱 龙娘',"Graphtea wardrobe dragon")])
    rows.push([p.guide.name,p.name+say(' · 画法研究'," · Style study"),'wardrobe.html#look-'+p.id+'-study','assets/guide/'+p.id+'-sm.webp',say('造型',"Portrait"),say('Graphtea 时代衣橱 龙娘',"Graphtea wardrobe dragon")])
  }
  rows.push([say('作品并看',"Compare works"),say('艺术展厅 · 并排细读两件作品',"Galleries · Look at any two works side by side"),'compare.html','assets/art/met55433-sm.webp',say('工具',"Tool"),say('并置 比较 对比 明暗 灰阶 跨卷 对照',"compare comparison contrast grayscale greyscale light and shade")])
  for(const [a,b,title,question] of dialogues)rows.push([title,workById[a].name+' · '+workById[b].name,pairUrl(a,b),'assets/art/'+a+'-sm.webp',say('作品并看',"Compare works"),question])
  rows.push([say('描摹室',"Drawing room"),say('艺术工坊 · 黑笔、橡皮与本机草稿',"Studio · Pen, eraser and saved sketches"),'trace.html?from=atelier#guide-atelier','assets/guide/atelier-sm.webp',say('工具',"Tool"),say('描红 临摹 画画 绘画 线稿 起稿 练习 压感 数位板 鼠标 黑笔 画笔 草稿 Graphtea 白龙娘的铅笔肖像',"trace tracing pencil drawing practice sketches copy pen tablet pressure mouse Graphtea")])
  const thumb=t=>t.src.replace('.webp','-sm.webp')
  for(const t of localize(topics)){
    const first=models().find(m=>m.key===t.start)
    rows.push([say('描摹',"Trace · ")+t.name,t.count+say(' 张练习 · 按时期挑选'," studies · Choose a period"),t.entry,thumb(first),say('描摹',"Trace"),say('临摹 画画 ',"trace draw sketch ")+t.words])
  }
  for(const t of localize(sheets)){
    rows.push([t.title,t.era+' · '+t.label,'trace.html?from=room#'+t.key,thumb(t),say('描摹',"Trace"),
      [t.artist,t.reference,t.label,t.subject==='pattern'?say('花纹 图案',"pattern motif"):'',t.crop?say('局部',"Detail"):'',say('临摹','trace')].join(' ')])
  }
  return [...rows,...fifthRows()]
}

function render(){
  const {rooms,volumes}=edition()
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
  for(const [file,html] of fifthPages())pages.set(file,html)
  return {pages,rows:indexRows(),references:models()}
}

// One bilingual lookup for the drawing room, keyed by the same stable IDs as saved strokes.
function referenceNames(zh,en){
  return Object.fromEntries(zh.map((m,i)=>{
    const other=en[i]
    if(other.key!==m.key)throw Error('Unequal drawing references at '+m.key)
    const raw=collection[m.source]
    const fields=t=>[t.title,t.artist,t.era,t.volumeName,t.reference,t.label]
    const terms=new Set([...fields(m),...fields(other),raw?.original,raw?.artist,raw?.number])
    return [m.key,[...terms].filter(Boolean).join(' ')]
  }))
}

export async function build() {
  const zh=inLanguage('zh-CN',render),en=inLanguage('en',render)
  const pages=new Map(zh.pages)
  // Both editions link to the same static assets. Navigation stays relative within its edition.
  for(const [file,html] of en.pages){
    const paths=html.replace(/((?:src|href|srcset|data-full)="|, |"src":")assets\//g,'$1../assets/')
    pages.set('en/'+file,paths)
  }
  await mkdir(join(output,'en'), {recursive:true})
  await cp(join(root,'assets'),join(output,'assets'),{recursive:true})
  await writeCredits(join(output,'assets'))
  const catalogue=async(name,active,alternate)=>{
    const entries=active.rows.map(([label,description,path,image,kind,keywords],i)=>{
      const [other,details,destination,,category,aliases]=alternate.rows[i]
      if(path!==destination)throw Error('Unequal search index at '+path)
      return [label,description,path,(name==='catalog-en'?'../':'')+image,kind,[keywords,other,details,category,aliases].join(' ')]
    })
    await writeFile(join(output,'assets/'+name+'.js'),'window.museumIndex='+JSON.stringify(entries)+'\n')
  }
  await Promise.all([
    catalogue('catalog',zh,en),catalogue('catalog-en',en,zh),
    writeFile(join(output,'assets/reference-names.js'),'window.referenceNames='+JSON.stringify(referenceNames(zh.references,en.references))+'\n')
  ])
  // A new page must load its matching behavior even when the browser still
  // has the previous release's script cached. Leave image URLs unchanged.
  const hash=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12)
  const base=join(output,'assets/base.css')
  const [css,serif,garamond]=await Promise.all([readFile(base,'utf8'),...['journey-serif','eb-garamond'].map(f=>readFile(join(output,'assets/fonts/'+f+'.woff2')))])
  await writeFile(base,css.replace('journey-serif.woff2)','journey-serif.woff2?v='+hash(serif)+')')
    .replace('eb-garamond.woff2)','eb-garamond.woff2?v='+hash(garamond)+')'))
  const assetRef=/((?:src|href)="(?:\.\.\/)?)(assets\/[\w./-]+\.(?:js|css|woff2))"/g
  const files=new Set([...pages.values()].flatMap(html=>[...html.matchAll(assetRef)].map(m=>m[2])))
  const versions=new Map(await Promise.all([...files].map(async path=>{
    const bytes=await readFile(join(output,path))
    return [path,hash(bytes)]
  })))
  for(const prefix of ['','en/']){
    for(const file of await readdir(join(output,prefix))){
      if(/^gallery-\d\d\.html$/.test(file)&&!pages.has(prefix+file))await unlink(join(output,prefix,file))
    }
  }
  for (const [filename, html] of pages) {
    const published=html.replace(assetRef,(_,prefix,path)=>prefix+path+'?v='+versions.get(path)+'"')
    // Normalize line endings in imported dimensions and indentation in optional blocks.
    await writeFile(join(output,filename),published.replace(/\r\n?/g,'\n').replace(/[ \t]+$/gm,'')+'\n')
  }
  console.log(`Built ${pages.size} pages → dist/${'\n'}`)
}

if(process.argv[1] && resolve(process.argv[1])===script) await build()
