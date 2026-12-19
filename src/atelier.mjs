import {icon} from './icons.mjs'
import {rooms} from './content/index.mjs'
import {experiments} from './content/experiments.mjs'
import {artExercises} from './content/exercises.mjs'
import {models,topics} from './drawing.mjs'
import {lab,labScripts} from './lab.mjs'
import {volumeFilter} from './route.mjs'
import {volumes,volumeFor,volumeRooms,volumeName} from './content/volumes.mjs'
import {page,sectionTitle,painting,themeStyle,traceLink,fullButton} from './layout.mjs'

function drawing(){
  return `<section class="drawing-invite">
    <div class="wrap">
      <div>
        ${sectionTitle('艺术工坊','Atelier',1)}
        <p>我坐好了。要从发梢开始，还是先画一对龙角？</p>
        <div class="actions">
          <a href="trace.html?from=atelier#guide-atelier" class="filled">${icon('nib',20)}进入描摹室</a>
          <a href="journal.html#drawings" class="plain">我的线稿 ${icon('arrow',17)}</a>
        </div>
        <small>数位笔压感 · 鼠标等宽 · ${models().length} 张底图</small>
        <nav class="subject-links" aria-label="按题材选底图">
          ${topics.map(t=>`<a href="${t.entry.replace('&','&amp;')}">${t.name}<span>${t.count}</span>${icon('upper',14)}</a>`).join('')}
        </nav>
      </div>
      <figure>
        <img width="1536" height="1024" src="assets/guide/atelier.webp" srcset="assets/guide/atelier-sm.webp 684w, assets/guide/atelier.webp 1536w" sizes="(max-width:700px) 100vw, 48vw" fetchpriority="high" alt="铅笔画里的 Graphtea 偏过头望向观众，银发和龙角由细线勾成。">
        ${fullButton('guide','atelier','白龙娘的铅笔肖像','看原图')}
      </figure>
    </div>
  </section>`
}

function entries(){
  const fields=[...new Set(rooms.map(p=>experiments[p.id].field))]
  return `<section class="wrap directory" id="directory">
    <div class="section-row">
      ${sectionTitle('实验目录','Index')}
      ${volumeFilter('lab-volume','实验')}
      <label class="select-era">主题
        <select id="field" aria-label="按主题筛选实验">
          <option value="">全部主题</option>
          ${fields.map(k=>`<option>${k}</option>`).join('')}
        </select>
      </label>
    </div>
    <nav aria-label="按时期选择实验" class="lab-index">${rooms.map(p=>{
      const e=experiments[p.id]
      return `<a href="#lab-${p.id}" data-volume="${volumeFor(p.id).id}" data-exercise="${p.id}" data-field="${e.field}">
        ${painting(p.cover,'',{small:true})}
        <div><span>${p.id}　${p.name} · ${e.field}</span><h3>${e.name}</h3></div>
        ${icon('arrow',18)}
      </a>`
    }).join('')}</nav>
    <p id="lab-empty" hidden role="status">这一卷还没有这个主题的实验。<button type="button" class="plain" id="all-labs">查看所有实验 ${icon('reset',17)}</button></p>
  </section>`
}

function bench(p){
  const e=experiments[p.id]
  const w=p.works.find(w=>w.id===p.cover)
  return `<section id="lab-${p.id}" class="activity studio" style="${themeStyle(p)}" data-title="${e.name}" hidden>
    <div class="wrap">
      <div class="section-row">
        ${sectionTitle(e.field+'实验',e.en)}
        <span>${p.id}　${p.name}</span>
      </div>
      ${lab(p,true)}
      <div class="warm-up">
        ${painting(w.id,'',{small:true})}
        <div><h3>用线条试试 · 《${w.name}》</h3>
        <p>${w.exercise||artExercises[w.id]}</p></div>
        ${traceLink('art',w.id,'atelier','描摹这件作品')}
      </div>
    </div>
  </section>`
}

export function atelierPage(){
  return page({area:'atelier',title:'艺术工坊',styles:['halls','lab','atelier'],scripts:[...labScripts(),'atelier'],
    body:drawing()+`
      <nav class="worktop" aria-label="切换互动实验"><div class="wrap">
        <a class="plain" href="#directory">${icon('grid',19)}实验目录</a>
        <div>
          <button class="icon-button" data-move="-1" aria-label="上一个实验">${icon('left',18)}</button>
          <select aria-label="选择一个实验" id="pick-lab">
            ${volumes.map(v=>`<optgroup label="${volumeName(v)}">${volumeRooms(v,rooms).map(p=>`<option value="${p.id}">${p.id}　${experiments[p.id].name}</option>`).join('')}</optgroup>`).join('')}
          </select>
          <button class="icon-button" data-move="1" aria-label="下一个实验">${icon('right',18)}</button>
        </div>
        <a class="plain" href="trace.html?from=atelier#guide-atelier">${icon('nib',18)}去描摹</a>
      </div></nav>
      ${rooms.map(bench).join('')}
      ${entries()}`})
}
