import {extraModels} from '../src/fifth/looks.mjs'
import {plates,topics as v5topics} from '../src/fifth/data.mjs'
import {settings} from '../src/fifth/workshop.mjs'
import {fifthRows} from '../src/fifth/pages.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {join,dirname} from 'node:path'
import {createHash} from 'node:crypto'
import {build,indexRows,output} from '../scripts/build.mjs'
import {rooms,works} from '../src/content/index.mjs'
import {volumes,volumeFor,volumeRooms,volumePath} from '../src/content/volumes.mjs'
import {spans,windows,bridges,groupAt,segments,parallels} from '../src/content/route.mjs'
import {dialogues,pairUrl} from '../src/content/dialogues.mjs'
import {experiments} from '../src/content/experiments.mjs'
import {collection,museums,route} from '../src/layout.mjs'
import {models,studies,sheets,topics,forRoom} from '../src/drawing.mjs'
import {inLanguage,localize} from '../src/locale.mjs'
import {edition} from '../src/edition.mjs'

await build()
const [rootFiles,englishFiles]=await Promise.all([readdir(output),readdir(join(output,'en'))])
const files=[...rootFiles,...englishFiles.map(f=>'en/'+f)]
const pages=new Map(await Promise.all(files.filter(f=>f.endsWith('.html')).map(async f=>[f,await readFile(join(output,f),'utf8')])))
const nonempty=s=>assert(typeof s==='string'&&s.trim(),JSON.stringify(s))
const webAddress=s=>assert.equal(new URL(s).protocol,'https:',s)
const local=async f=>assert((await stat(join(output,f))).size>0,f)
const templates=models()

test('four routes connect 36 galleries with history, reflection and two guide interpretations',()=>{
  assert.deepEqual(volumes.map(v=>volumeRooms(v,rooms).length),[16,6,7,7])
  assert.equal(rooms.length,36)
  assert.equal(spans.length,rooms.length)
  assert.equal(bridges.length,rooms.length)
  let overlap=false
  rooms.forEach((p,i)=>{
    assert.equal(p.id,String(i+1).padStart(2,'0'))
    const [from,to]=spans[i]
    assert(to>from)
    if(i&&from<spans[i-1][1])overlap=true
    assert(windows.some(([,a,b])=>a<to&&b>from))
    assert(groupAt(i+1)>=0)
    for(const prop of ['question','prologue','title','date','features','artists','thread','thesis','reflection','echo'])nonempty(p[prop])
    nonempty(bridges[i])
    assert(p.sources.length>=2)
    p.sources.forEach(([name,url])=>{nonempty(name);webAddress(url)})
    assert(p.context.length>=2)
    p.context.flat().forEach(nonempty)
    assert(p.works.length>=2&&p.works.some(w=>w.id===p.cover))
    const guide=p.works.find(w=>w.id===p.cover).diagram
    ;[guide.name,guide.caption].forEach(nonempty)
    if(guide.box){
      const [a,b]=guide.box
      const r=collection[p.cover]
      assert(Math.abs((a/b)/(r.width/r.height)-1)<.003)
      assert.match(guide.main,/^M/)
      assert.match(guide.other,/^M/)
    }else{
      assert.equal(guide.focus.length,2)
      assert(guide.lines.length>=2)
    }
    assert(pages.get('trace.html').includes('data-plate="art-'+p.cover+'"'))
    assert(p.quiz.length>=2)
    for(const [q,opts,answer,feedback] of p.quiz){
      assert(opts.length>=2&&Number.isInteger(answer))
      ;[q,opts[answer],feedback,...opts].forEach(nonempty)
    }
    assert.notEqual(p.guide.name,p.look.name)
    for(const g of [p.guide,p.look]){
      ;[g.name,g.alt,g.outfit,g.material,g.color,g.idea].forEach(nonempty)
      assert.equal(g.palette.length,5)
      g.palette.forEach(([hex,name])=>{assert.match(hex,/^#[a-f0-9]{6}$/i);nonempty(name)})
    }
    const html=pages.get(route(p.id))
    if(i<rooms.length-1)assert(html.includes('href="'+route(rooms[i+1].id)+'"'))
    const routeVolume=volumeFor(p.id)
    assert(pages.get(volumePath('timeline',routeVolume)).includes('id="period-'+p.id+'"'))
    assert(pages.get(volumePath('gallery',routeVolume)).includes('data-state="'+p.id+'"'))
    for(const [name,hint,place,url] of p.visits||[]){
      ;[name,hint,place].forEach(nonempty)
      webAddress(url)
      assert(html.includes(url))
    }
  })
  assert(overlap)
})

test('catalogue matches the exact selection and all three detail points per exhibit',()=>{
  assert.equal(works.length,89)
  assert.deepEqual(works.map(w=>w.id).sort(),Object.keys(collection).sort())
  for(const w of works){
    const record=collection[w.id]
    ;[w.name,w.alt,w.history,w.analysis,w.author,w.date,w.medium,record.original,w.place||museums[record.archive]].forEach(nonempty)
    assert(record.width>500&&record.height>400)
    assert.match(record.sourceHash,/^[0-9a-f]{64}$/)
    webAddress(record.url)
    webAddress(record.image)
    assert(['CC BY 4.0','CC BY-SA 4.0','CC0','Public Domain','No known restrictions on publication'].includes(record.rights))
    if(record.rights.startsWith('CC BY')||record.archive==='loc')nonempty(record.credit)
    if(record.rights.startsWith('No known'))assert.equal(record.archive,'loc')
    assert.equal(w.details.length,3)
    w.details.forEach(([name,x,y,note])=>{
      nonempty(name);nonempty(note)
      assert(x>0&&x<100&&y>0&&y<100)
    })
    assert(pages.get('sources.html').includes('id="source-'+w.id+'"'))
  }
})

test('comparisons cover every room and cross-volume windows lead to dated exhibits',()=>{
  const index=new Map(works.map(w=>[w.id,w.period]))
  assert.equal(dialogues.length,26)
  const unique=new Set()
  for(const [a,b,...text] of dialogues){
    assert(index.has(a)&&index.has(b)&&a!==b)
    assert.equal(text.length,3)
    text.forEach(nonempty)
    unique.add([a,b].sort().join('+'))
  }
  assert.equal(unique.size,dialogues.length)
  for(const p of rooms){
    const pairs=dialogues.filter(([a,b])=>index.get(a)===p.id||index.get(b)===p.id)
    assert(pairs.some(pair=>pages.get(route(p.id)).includes(pairUrl(...pair).replace('&','&amp;'))),p.name)
  }
  assert.equal(parallels.length,6)
  for(const [years,title,prompt,ids] of parallels){
    ;[years,title,prompt].forEach(nonempty)
    assert(ids.length>=3&&ids.length===new Set(ids).size)
    assert(ids.every(id=>index.has(id)))
    assert(new Set(ids.map(id=>volumeFor(index.get(id)).id)).size>=2)
  }
  assert.deepEqual(segments('26'),[[1200,1300],[1700,1800]])
})

test('each experiment has its own mode and legal slider defaults',()=>{
  assert.equal(new Set(Object.values(experiments).map(e=>e.mode)).size,rooms.length)
  for(const p of rooms){
    const ex=experiments[p.id]
    ;[ex.field,ex.name,ex.en,ex.prompt,ex.caption,ex.observe].forEach(nonempty)
    assert(ex.ranges.length>=2)
    for(const [label,min,max,start,,step=1] of ex.ranges){
      nonempty(label)
      assert(min<max&&min<=start&&max>=start&&(start-min)%step===0,label)
    }
    for(const name of ['atelier.html',route(p.id)])assert(pages.get(name).includes('data-lab="'+ex.mode+'"'))
  }
})

test('239 models have an original, thumbnail, exercise and independent draft key',async()=>{
  assert.equal(templates.length,239)
  // Published draft IDs and anchors from the first edition must remain addressable.
  const legacy=templates.slice(0,111).map(t=>t.key).join('|')
  assert.equal(createHash('sha256').update(legacy).digest('hex'),'3a59895887f3fd6a10027999fb6bc5ed550c08adfaf8990156b0dcf1fc947c16')
  assert.equal(templates.length,1+rooms.length*2+works.length+sheets.length+extraModels().length)
  assert.equal(new Set(templates.map(t=>t.key)).size,templates.length)
  assert.equal(new Set(templates.map(t=>t.hint)).size,templates.length)
  for(const t of templates){
    ;[t.era,t.title,t.artist,t.hint].forEach(nonempty)
    for(const path of [t.src,t.src.replace('.webp','-sm.webp')]){
      const bytes=await readFile(join(output,path))
      assert.equal(bytes.toString('ascii',8,12),'WEBP',path)
    }
  }
})

test('tracing subjects span every room, with separate draft keys, valid frames and an attributed source',()=>{
  assert.deepEqual(topics.map(t=>[t.key,t.count]),[['painting',61],['architecture',22],['pattern',42],['object',14],['photo',3]])
  for(const topic of topics)assert(templates.some(t=>t.key===topic.start&&t.subject===topic.key))
  assert.equal(sheets.length,56)
  assert.equal(Object.keys(studies).length,26)
  assert.equal(sheets.filter(t=>t.key.startsWith('detail-')).length,30)
  for(const [id,record] of Object.entries(studies)){
    assert.equal(record.rights,'CC0')
    assert.equal(record.archive,'met')
    assert.equal(record.url,'https://www.metmuseum.org/art/collection/search/'+id.slice(3))
    assert.equal(new URL(record.image).hostname,'images.metmuseum.org')
    assert.match(record.sourceHash,/^[0-9a-f]{64}$/)
    assert(record.width>0&&record.height>0)
    ;[record.artist,record.number,record.original,record.medium,record.date,record.credit].forEach(nonempty)
    assert(sheets.some(t=>t.key==='study-'+id))
  }
  for(const p of rooms){
    const html=pages.get(route(p.id))
    const set=forRoom(p.id)
    assert(html.includes('id="studies"'))
    if(volumeFor(p.id).id===1){
      for(const key of ['architecture','pattern'])assert(set.some(t=>t.subject===key),p.name+' '+key)
    }else{
      assert(set.some(t=>t.crop&&t.subject),p.name)
      assert(set.filter(t=>t.kind==='art').every(t=>t.subject&&t.label))
    }
    assert(html.includes('era='+p.id+'#'))
  }
  for(const t of sheets){
    ;[t.label,t.context,t.reference,t.frame].forEach(nonempty)
    assert(pages.get('sources.html').includes('id="source-'+t.source+'"'))
    assert(pages.get('sources.html').includes('href="trace.html?from=room#'+t.key+'"'))
    if(t.crop){
      const [x,y,w,h]=t.crop
      assert(x>=0&&y>=0&&w>0&&h>0&&x+w<=100&&y+h<=100,t.key)
    }
    if(t.key.startsWith('detail-'))assert(templates.some(m=>m.source===t.source&&m.key!==t.key))
  }
})

test('all published images and previews carry the corresponding source or illustration brief',async()=>{
  const gallery=new Set(['assets/guide/entrance.webp',...templates.map(t=>t.src)])
  for(const path of gallery){
    const prompts=await Promise.all([path,path.replace('.webp','-sm.webp')].map(async file=>{
      const record=JSON.parse(await readFile(join(output,file+'.json'),'utf8'))
      nonempty(record.prompt)
      return record.prompt
    }))
    assert.equal(...prompts)
    if(!path.startsWith('assets/guide/')){
      if(path.startsWith('assets/fifth/')){
        const p=plates[path.split('/').at(-1).slice(0,-5)]
        if(p)for(const field of [p.url,p.image,p.rights])assert(prompts[0].includes(field))
        else assert.match(prompts[0],/Graphtea/)
        continue
      }
      const index=path.startsWith('assets/study/')?studies:collection
      const item=index[path.split('/').at(-1).split('.')[0]]
      for(const field of [item.url,item.image,item.rights])assert(prompts[0].includes(field))
    }else assert.match(prompts[0],/Graphtea|original|same|preserve/i)
  }
})

test('both languages have identical routes, anchors, answer keys, detail coordinates and drawing references',()=>{
  assert.equal(pages.size,174)
  const han=/\p{Script=Han}/u
  const attrs=(html,attr)=>[...html.matchAll(new RegExp('\\s'+attr+'="([^"]+)"','g'))].map(m=>m[1])
  for(const [file,html] of pages){
    const en=file.startsWith('en/')
    const other=en?'../'+file.slice(3):'en/'+file
    const lang=en?'en':'zh-CN',to=en?'zh-CN':'en'
    assert(html.includes('<html lang="'+lang+'">'),file)
    assert(html.includes('href="'+other+'" data-language="'+to+'"'),file)
    assert(html.includes('rel="alternate" hreflang="'+to+'" href="'+other+'"'),file)
    assert.doesNotMatch(html,/\$\{|@[{]|\[object Object\]/,file)
    if(en){
      assert.doesNotMatch(html.replaceAll('切换到中文','').replace('>中文</a>','></a>'),han,file)
      const source=pages.get(file.slice(3))
      for(const attr of ['id','data-correct','data-plate','data-work-tab','data-spot','data-save','data-lab','data-period']){
        assert.deepEqual(attrs(html,attr),attrs(source,attr),file+' '+attr)
      }
    }
  }
  const en=inLanguage('en',edition)
  assert.equal(edition().rooms,rooms)
  assert(!han.test(JSON.stringify(en)))
  assert.throws(()=>inLanguage('en',()=>localize('尚未译出的测试句')),/Missing English translation/)
  assert.deepEqual(en.works.map(w=>[w.id,w.details.map(d=>d.slice(1,3))]),works.map(w=>[w.id,w.details.map(d=>d.slice(1,3))]))
  const drawingKeys=t=>[t.key,t.src,t.frame,t.subject,t.crop,t.id,t.volume]
  const englishModels=inLanguage('en',models)
  assert.deepEqual(englishModels.map(drawingKeys),templates.map(drawingKeys))
  assert.equal(new Set(englishModels.map(m=>m.hint)).size,templates.length)
  for(const p of en.rooms){
    const original=rooms.find(r=>r.id===p.id)
    assert.equal(p.sources.length,original.sources.length)
    assert.deepEqual(p.sources.map(x=>x[1]),original.sources.map(x=>x[1]))
    assert.deepEqual(p.quiz.map(q=>q[2]),original.quiz.map(q=>q[2]))
    for(const [q,options,answer,feedback] of p.quiz){
      ;[q,options[answer],feedback,...options].forEach(nonempty)
      assert.equal(new Set(options).size,options.length,q)
    }
  }
})

test('all static pages, image candidates, search entries, labels and anchor destinations resolve',async()=>{
  const validAnchor=(file,id)=>{
    if(!id)return true
    const route=file.replace(/^en\//,'')
    if(route==='trace.html')return templates.some(m=>m.key===id)
    if(route==='wardrobe.html'&&id.startsWith('look-'))id=id.replace('look-','plate-')
    return pages.get(file).includes('id="'+id+'"')
  }
  const assets=new Set()
  function check(page,ref){
    if(ref.startsWith('https://'))return
    const u=new URL(ref,'https://test.invalid/'+page)
    assert.equal(u.origin,'https://test.invalid')
    const name=u.pathname.slice(1)
    if(!name.endsWith('.html')){assets.add(name);return}
    assert(pages.has(name),page+' → '+ref)
    assert(validAnchor(name,u.hash.slice(1)),page+' → '+ref)
  }
  for(const [file,html] of pages){
    assert.doesNotMatch(html,/\r|[ \t]+$/m,file+' noncanonical line endings')
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
    assert.equal(ids.length,new Set(ids).size,file+' duplicate ID')
    assert.equal((html.match(/<h1[\s>]/g)||[]).length,1,file)
    assert(!html.includes('undefined'),file)
    assert(!html.includes('00 _初始资料')&&!html.includes('D:\\')&&!html.includes('C:\\'))
    for(const [,id] of html.matchAll(/\s(?:aria-controls|aria-labelledby|for)="([^"]+)"/g))assert(ids.includes(id),file+' #'+id)
    for(const [,ref] of html.matchAll(/\s(?:href|src|data-full)="([^"]+)"/g))check(file,ref)
    for(const [,srcset] of html.matchAll(/\ssrcset="([^"]+)"/g))for(const src of srcset.split(','))check(file,src.trim().split(/\s+/)[0])
  }
  const rows=indexRows()
  assert.equal(rows.length,rooms.length*4+works.length+2+topics.length+sheets.length+volumes.length+dialogues.length+fifthRows().length)
  for(const prefix of ['','en/']){
    const text=await readFile(join(output,'assets',prefix?'catalog-en.js':'catalog.js'),'utf8')
    const published=JSON.parse(text.replace('window.museumIndex=',''))
    assert.equal(published.length,rows.length)
    for(const [i,[title,subtitle,url,thumb,category,keywords]] of published.entries()){
      ;[title,subtitle,category,keywords].forEach(nonempty)
      assert.equal(url,rows[i][2])
      if(prefix){
        assert.doesNotMatch(title+subtitle+category,/\p{Script=Han}/u,url)
        assert(keywords.includes(rows[i][0]))
      }
      check(prefix+'index.html',url);check(prefix+'index.html',thumb)
    }
  }
  const lookup=JSON.parse((await readFile(join(output,'assets/reference-names.js'),'utf8')).replace('window.referenceNames=',''))
  for(const t of [...templates,...inLanguage('en',models)]){
    assert(lookup[t.key].includes(t.title),t.key)
  }
  for(const path of assets)await local(path)
})

test('published styles, scripts and the changing font subset have content versions for browser caches',async()=>{
  const seen=new Map()
  for(const html of pages.values()){
    assert(html.includes('assets/base.css?v='))
    for(const [,path,suffix] of html.matchAll(/(?:href|src)="(?:\.\.\/)?(assets\/[\w./-]+\.(?:js|css|woff2))([^"]*)"/g)){
      if(!seen.has(path)){
        const bytes=await readFile(join(output,path))
        seen.set(path,'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,12))
      }
      assert.equal(suffix,seen.get(path),path)
    }
  }
  const font='fonts/journey-serif.woff2'
  const css=await readFile(join(output,'assets/base.css'),'utf8')
  assert(css.includes('url('+font+seen.get('assets/'+font)+')'))
})

test('reader and maintainer documentation links point to available pages, drawings and source files',async()=>{
  const site=new URL('https://aurophyllis.github.io/Graphtea_s-Art-Journey/')
  const offline=new URL('http://127.0.0.1:4174/')
  for(const file of ['README.md','docs/maintenance.md','docs/illustration-prompts.md','docs/continuations-prompts.md','PRODUCT.md']){
    const md=await readFile(file,'utf8')
    if(file==='README.md')assert(md.includes(']('+site.href+')'))
    for(const [,path] of md.matchAll(/\]\(([^)]+)\)/g)){
      if(!/^https?:\/\//.test(path)){
        await stat(join(dirname(file),path))
        continue
      }
      const link=new URL(path)
      if(link.protocol==='https:'&&link.host!==site.host)continue
      const root=link.host===site.host?site:offline
      assert.equal(link.origin,root.origin)
      assert(link.pathname.startsWith(root.pathname),path)
      const relative=link.pathname.slice(root.pathname.length)
      const page=relative.endsWith('/')||!relative?relative+'index.html':relative
      assert(pages.has(page),path)
      const hash=link.hash.slice(1)
      if(page.endsWith('trace.html')&&hash){
        assert(templates.some(t=>t.key===hash),path)
        const kind=link.searchParams.get('pick')
        if(kind)assert(topics.some(t=>t.key===kind&&t.start===hash),kind)
      }else if(page.endsWith('wardrobe.html')&&hash.startsWith('compare-')){
        for(const id of hash.split('-').slice(1))assert(rooms.some(r=>r.id===id),id)
      }else if(hash)assert(pages.get(page).includes('id="'+hash+'"'),hash)
    }
  }
})

test('Volume V has 30 bilingual stations, distinct experiments and first-party collections',()=>{
  assert.equal(v5topics().length,30)
  assert.equal(new Set(Object.values(settings).map(a=>a[0])).size,30)
  assert.equal(extraModels().length,21)
  for(const row of v5topics()){
    assert.ok(/^https:\/\//.test(row.url))
    for(const entry of [row.context,row.question,row.analysis,row.reflection,row.exercise])nonempty(entry)
    for(const prefix of ['','en/']){
      const html=pages.get(prefix+route(row.id))
      assert.ok(html.includes('data-study="'+settings[row.id][0]+'"')||html.includes('data-special="'+row.id+'"'))
      for(const name of ['lab','reflection','studies'])assert.ok(html.includes('id="'+name+'"'))
      assert.ok(pages.get(prefix+'timeline-v5.html').includes('id="period-'+row.id+'"'))
      assert.ok(pages.get(prefix+'journal.html').includes('data-note="'+row.id+'"'))
    }
  }
  for(const [key,r] of Object.entries(plates)){
    assert.equal(r.rights,'CC0')
    assert.match(r.sourceHash,/^[a-f0-9]{64}$/)
    assert.ok(pages.get('sources.html').includes('id="v5-'+key+'"'))
    assert.ok(templates.some(t=>t.key==='fifth-'+key))
  }
})
