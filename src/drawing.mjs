import {extraModels} from './fifth/looks.mjs'
import {say,localize} from './locale.mjs'
import {readFileSync} from 'node:fs'
import {collection,esc} from './layout.mjs'
import {rooms,workById} from './content/index.mjs'
import {artExercises,guideExercises} from './content/exercises.mjs'
import {subjects,fullBuildings,paintingEras,exercises} from './content/tracing.mjs'
import {icon} from './icons.mjs'
import {volumeFor} from './content/volumes.mjs'

export const studies=JSON.parse(readFileSync(new URL('./content/studies.json',import.meta.url)))
const subjectName=Object.fromEntries(subjects.map(s=>[s.key,s.name]))
const portrait={
  key:'guide-atelier',title:'白龙娘的铅笔肖像',artist:'Graphtea',kind:'sketch',id:'00',
  era:'艺术工坊',src:'assets/guide/atelier.webp',
  hint:'先从耳边挑一绺长发，一笔由重到轻画到发梢。接着画龙角两侧的长弧，最后用轻笔添上几道短短的鳞纹。按 V 隐藏底图，看看抬笔时的线尾。',
}

// A sheet and its thumbnail share the original photo and the same framing.
// The CSS window never changes the source image or existing draft coordinates.
function frameStyle(record,crop=[0,0,100,100],turn=false){
  const [x,y,w,h]=crop
  if(turn){
    const a=record.height*h,b=record.width*w
    return `--sheet-ratio:${a/b};--img-x:${-100*(100-y-h)/h}%;--img-y:${-100*x/w}%;--img-w:${10000*record.width/a}%;--img-h:${10000*record.height/b}%;--img-turn:rotate(90deg) translateY(-100%)`
  }
  return `--sheet-ratio:${record.width*w/(record.height*h)};--img-x:${-100*x/w}%;--img-y:${-100*y/h}%;--img-w:${10000/w}%;--img-h:${10000/h}%`
}

function toExercise(item){
  const {source,crop}=item
  const src=studies[source]?'study':'art'
  const r=studies[source]||collection[source]
  return {...item,kind:'exercise',label:subjectName[item.subject],src:'assets/'+src+'/'+source+'.webp',
    artist:workById[source]?.author||r.artist,reference:workById[source]?.name||r.original,
    frame:frameStyle(r,crop,item.turn)}
}

const series=rooms.flatMap(p=>[
  {key:'guide-'+p.id+'-story',title:p.look.name,artist:'Graphtea · 旅行造型',kind:'story',hint:p.look.exercise||guideExercises[p.id][0]},
  {key:'guide-'+p.id,title:p.guide.name,artist:'Graphtea · 画法研究',kind:'study',hint:p.guide.exercise||guideExercises[p.id][1]},
  ...p.works.map(w=>{
    const subject=w.subject||(
      fullBuildings.includes(w.id)?'architecture':
      p.id==='21'||w.id==='cma153326'?'photo':
      paintingEras.includes(p.id)?'painting':
      ['29','32','34','35'].includes(p.id)?'pattern':
      ['25','26','31','33','36'].includes(p.id)?'object':undefined
    )
    return {key:'art-'+w.id,title:w.name,artist:w.author,kind:'art',source:w.id,subject,label:subjectName[subject],
      frame:frameStyle(collection[w.id]),hint:w.exercise||artExercises[w.id]}
  }),
  ...exercises.filter(s=>s.id===p.id).map(toExercise),
].map(d=>({...d,id:p.id,era:p.name,volume:'v'+volumeFor(p.id).id,volumeName:volumeFor(p.id).name,src:d.src||'assets/'+d.key.replace('-','/')+'.webp'})))

const library=[portrait,...series]
export const models=()=>[...localize(library),...extraModels()]
export const topics=subjects.map(s=>({...s,count:[...series,...extraModels()].filter(t=>t.subject===s.key).length,
  entry:'trace.html?from=atelier&pick='+s.key+'#'+s.start}))
export const forRoom=id=>localize(series).filter(model=>model.id===id)
export const sheets=series.filter(m=>m.kind==='exercise')

export function sample(t){
  return `<span class="paper-preview" aria-hidden="true"><span class="paper-window" style="${t.frame}">
    <img src="${t.src.replace('.webp','-sm.webp')}" alt="" loading="lazy" decoding="async">
  </span></span>`
}

export function practice(p){
  const set=forRoom(p.id)
  const featured=localize(topics).map(({key})=>{
    const entries=set.filter(t=>t.subject===key)
    return entries.find(t=>t.source===p.cover)||entries[0]
  }).filter(Boolean)
  const recommendations=Number(p.id)<=16?featured:
    [...new Set([...featured,...set.filter(t=>t.kind==='exercise'),...set.filter(t=>t.kind==='art')])].slice(0,3)
  return `<section class="room-practice" id="studies" aria-labelledby="study-title">
    <div class="section-row"><h3 id="study-title">${say("本厅描摹","Draw from this gallery")}</h3>
      <a class="plain" href="trace.html?from=room&amp;era=${p.id}#${recommendations[0].key}">${say(`全部 ${set.length} 张`,`All ${set.length} references`)} ${icon('grid',17)}</a>
    </div>
    <div class="study-examples">${recommendations.map(t=>`<a href="trace.html?from=room#${t.key}">
      ${sample(t)}<span><strong>${esc(t.title)}</strong><span>${t.label} · ${t.crop?say("描摹局部","Trace detail"):say("描摹全图","Trace image")} ${icon('nib',15)}</span></span>
    </a>`).join('')}</div>
  </section>`
}
