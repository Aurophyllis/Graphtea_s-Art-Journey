import {say,localize} from './locale.mjs'
import {edition,volumeFor} from './edition.mjs'
import {icon} from './icons.mjs'
import {models,topics} from './drawing.mjs'
import {lab,labScripts} from './lab.mjs'
import {volumeFilter} from './route.mjs'
import {volumeRooms,volumeName} from './content/volumes.mjs'
import {page,sectionTitle,painting,themeStyle,traceLink,fullButton} from './layout.mjs'

function drawing(){
  return `<section class="drawing-invite">
    <div class="wrap">
      <div>
        ${sectionTitle(say("艺术工坊","Studio"),'Atelier',1)}
        <p>${say("我坐好了。要从发梢开始，还是先画一对龙角？","I’m ready. Shall we start with a curl of hair or the tips of my horns?")}</p>
        <div class="actions">
          <a href="trace.html?from=atelier#guide-atelier" class="filled">${icon('nib',20)}${say("进入描摹室","Open drawing room")}</a>
          <a href="journal.html#drawings" class="plain">${say("我的线稿","My sketches")} ${icon('arrow',17)}</a>
        </div>
        <small>${say(`数位笔压感 · 鼠标等宽 · ${models().length} 张底图`,`Pen pressure · Fixed-width mouse strokes · ${models().length} references`)}</small>
        <nav class="subject-links" aria-label="${say("按题材选底图","Choose a drawing subject")}">
          ${localize(topics).map(t=>`<a href="${t.entry.replace('&','&amp;')}">${t.name}<span>${t.count}</span>${icon('upper',14)}</a>`).join('')}
        </nav>
      </div>
      <figure>
        <img width="1536" height="1024" src="assets/guide/atelier.webp" srcset="assets/guide/atelier-sm.webp 684w, assets/guide/atelier.webp 1536w" sizes="(max-width:700px) 100vw, 48vw" fetchpriority="high" alt="${say("铅笔画里的 Graphtea 偏过头望向观众，银发和龙角由细线勾成。","A pencil sketch of Graphtea looking towards us. Fine lines trace her silver hair and dragon horns.")}">
        ${fullButton('guide','atelier',say("白龙娘的铅笔肖像","A Pencil Portrait of Graphtea"),say("看原图","Full image"))}
      </figure>
    </div>
  </section>`
}

function entries(){
  const {rooms,experiments}=edition()
  const fields=[...new Set(rooms.map(p=>experiments[p.id].field))]
  return `<section class="wrap directory" id="directory">
    <div class="section-row">
      ${sectionTitle(say("实验目录","Experiments"),'Index')}
      ${volumeFilter('lab-volume',say("实验"," experiments"))}
      <label class="select-era">${say("主题","Subject")}
        <select id="field" aria-label="${say("按主题筛选实验","Filter experiments by subject")}">
          <option value="">${say("全部主题","All subjects")}</option>
          ${fields.map(k=>`<option>${k}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="v5-cross"><a class="plain" href="gallery-v5.html#paths">${say('第五卷 · 30 个专题实验','Volume V · 30 more experiments')} ${icon('arrow',18)}</a><a class="plain" href="gallery-59.html#lab">${say('折一朵花','Fold a flower')}</a><a class="plain" href="gallery-56.html#lab">${say('欧普线条','Op art')}</a></div>
    <nav aria-label="${say("按时期选择实验","Choose an experiment by period")}" class="lab-index">${rooms.map(p=>{
      const e=experiments[p.id]
      return `<a href="#lab-${p.id}" data-volume="${volumeFor(p.id).id}" data-exercise="${p.id}" data-field="${e.field}">
        ${painting(p.cover,'',{small:true})}
        <div><span>${p.id}　${p.name} · ${e.field}</span><h3>${e.name}</h3></div>
        ${icon('arrow',18)}
      </a>`
    }).join('')}</nav>
    <p id="lab-empty" hidden role="status">${say("这一卷还没有这个主题的实验。","No experiments in this volume match your subject. ")}<button type="button" class="plain" id="all-labs">${say("查看所有实验","Show all experiments")} ${icon('reset',17)}</button></p>
  </section>`
}

function bench(p){
  const {experiments,artExercises}=edition()
  const e=experiments[p.id]
  const w=p.works.find(w=>w.id===p.cover)
  return `<section id="lab-${p.id}" class="activity studio" style="${themeStyle(p)}" data-title="${e.name}" hidden>
    <div class="wrap">
      <div class="section-row">
        ${sectionTitle(e.field+say("实验"," experiments"),e.en)}
        <span>${p.id}　${p.name}</span>
      </div>
      ${lab(p,true)}
      <div class="warm-up">
        ${painting(w.id,'',{small:true})}
        <div><h3>${say(`用线条试试 · 《${w.name}》`,`Try drawing ${w.name}`)}</h3>
        <p>${w.exercise||artExercises[w.id]}</p></div>
        ${traceLink('art',w.id,'atelier',say("描摹这件作品","Trace this work"))}
      </div>
    </div>
  </section>`
}

export function atelierPage(){
  const {rooms,experiments,volumes}=edition()
  return page({area:'atelier',title:say("艺术工坊","Studio"),styles:['halls','lab','atelier'],scripts:[...labScripts(),'atelier'],
    body:drawing()+`
      <nav class="worktop" aria-label="${say("切换互动实验","Switch experiments")}"><div class="wrap">
        <a class="plain" href="#directory">${icon('grid',19)}${say("实验目录","Index")}</a>
        <div>
          <button class="icon-button" data-move="-1" aria-label="${say("上一个实验","Previous experiment")}">${icon('left',18)}</button>
          <select aria-label="${say("选择一个实验","Choose an experiment")}" id="pick-lab">
            ${volumes.map(v=>`<optgroup label="${volumeName(v)}">${volumeRooms(v,rooms).map(p=>`<option value="${p.id}">${p.id}　${experiments[p.id].name}</option>`).join('')}</optgroup>`).join('')}
          </select>
          <button class="icon-button" data-move="1" aria-label="${say("下一个实验","Next experiment")}">${icon('right',18)}</button>
        </div>
        <a class="plain" href="trace.html?from=atelier#guide-atelier">${icon('nib',18)}${say("去描摹","Draw")}</a>
      </div></nav>
      ${rooms.map(bench).join('')}
      ${entries()}`})
}
