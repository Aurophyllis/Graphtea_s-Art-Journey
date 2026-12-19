import { icon } from './icons.mjs'
import { page, painting, route, themeStyle, progress, volumeNav } from './layout.mjs'
import { periods } from './content/periods.mjs'
import { windows, volumeWindows, segments, groups, bridges, groupAt, parallels } from './content/route.mjs'
import { volumes, volumeFor, volumePath, volumeRooms, volumeName, belongs } from './content/volumes.mjs'
import {dialogues,pairUrl} from './content/dialogues.mjs'
import {workById} from './content/index.mjs'

export function heading(name,translation,copy,extra=''){
  return `<div class="wrap hall-intro">
    <div><h1>${name} <em lang="en">${translation}</em></h1><p>${copy}</p></div>
    ${extra}
  </div>`
}

export function volumeFilter(id,what){
  return `<label class="select-era">分卷 <select id="${id}" aria-label="按分卷筛选${what}">
    <option value="">全馆</option>
    ${volumes.map(v=>`<option value="${v.id}">${v.name}</option>`).join('')}
  </select></label>`
}

export function periodSelect(id,label,chosen='01') {
  return `<label class="select-era">${label} <select id="${id}" aria-label="${label}" disabled>
    ${volumes.map(v=>`<optgroup label="${volumeName(v)}">${volumeRooms(v,periods).map(p=>
      `<option value="${p.id}" data-timeline="${volumePath('timeline',v)}" ${p.id===chosen?'selected':''}>${p.id}　${p.name}</option>`
    ).join('')}</optgroup>`).join('')}
  </select></label>`
}

function elsewhere(v){
  const first=[1,5,3,4][v.id-1]
  return `<details class="elsewhere" id="parallel-time">
    <summary>${icon('clock',18)} 同一段年月，世界别处在做什么？ ${icon('down',17)}</summary>
    <div class="same-era">
      <label class="select-era">跨卷对照
        <select id="centuries" aria-label="选择跨卷对照的年份" disabled>
          ${parallels.map(([years],i)=>`<option value="${i}" ${i===first?'selected':''}>${years}</option>`).join('')}
        </select>
      </label>
      <p>展品断代与所选时段相交。并列便于比较，不能由此推断直接影响。</p>
    </div>
    ${parallels.map(([,title,question,ids],i)=>`<section data-same-time="${i}" ${i===first?'':'hidden'}>
      <h3>${title}</h3><p>${question}</p>
      <ul>${ids.map(id=>{
        const w=workById[id],room=periods[Number(w.period)-1]
        return `<li><a href="${route(w.period)}#work-${id}">
          ${painting(id,'',{small:true})}
          <span>${room.name} · ${w.date}</span><strong>${w.name}</strong>
        </a></li>`
      }).join('')}</ul>
      <a class="plain" href="${pairUrl(ids[0],ids[1]).replace('&','&amp;')}">并看前两件，可自由换画 ${icon('compare',17)}</a>
    </section>`).join('')}
  </details>`
}

function strata(v){
  const panes=volumeWindows[v.id-1].map(i=>windows[i])
  return `<section class="strata" aria-label="年代对照">
  <div class="wrap">
    <div role="group" class="era-tabs" aria-label="选择要比较的年代">
      ${panes.map(([name],i)=>`<button type="button" data-window="${i}" aria-controls="span-${i}" aria-pressed="${!i}">${name}</button>`).join('')}
    </div>
    ${panes.map(([,from,to,dates,hint],i)=>`<figure id="span-${i}" ${i?'hidden':''}>
      <div class="chart">
        <div class="ticks">${dates.map(d=>`<span>${d<0?'前':''}${Math.abs(d)}</span>`).join('')}</div>
        ${volumeRooms(v,periods).map(p=>{
          const shown=segments(p.id).filter(([s,e])=>s<to&&e>from)
          if(!shown.length)return ''
          const pct = value => 100*(Math.min(to,Math.max(from,value))-from)/(to-from)
          return `<a href="#period-${p.id}" style="${themeStyle(p)}" aria-label="沿时间长河前往${p.name}，${p.date}">
            <span>${painting(p.cover,'',{small:true})}${p.name}</span><div class="time-axis">${shown.map(([s,e])=>
              `<i class="${s<from?'before':''} ${e>to?'after':''}" style="left:${pct(s)}%;width:${pct(e)-pct(s)}%" title="${p.date}"></i>`
            ).join('')}</div>
          </a>`
        }).join('')}
      </div>
      <figcaption>${icon('clock',17)}<span>${hint} 色带两端的箭头表示年代还在延伸。</span></figcaption>
    </figure>`).join('')}
    ${elsewhere(v)}
  </div>
  </section>`
}

function itinerary(p){
  const n=Number(p.id)
  const next=periods[n%periods.length],v=volumeFor(n),to=volumeFor(next.id)
  return `<li style="${themeStyle(p)}" data-state="${p.id}" id="period-${p.id}">
    <div class="era-name"><span class="chapter-num">${p.id}</span>
      <p>${p.date}</p>
      <h2>${p.name}</h2><em lang="en">${p.en}</em><small data-status></small>
    </div>
    <div class="era-content">
      <div class="era-stop">
        <a href="${route(p.id)}" class="era-image" aria-label="参观${p.name}">${painting(p.cover,'',{small:true})}</a>
        <div class="era-info">
          <h3>${p.thread}</h3>
          <dl><dt>看点</dt><dd>${p.features}</dd><dt>人物</dt><dd>${p.artists}</dd></dl>
          <a href="${route(p.id)}" class="plain">进入展厅 ${icon('arrow',17)}</a>
        </div>
      </div>
      <div class="bridge"><p>${bridges[n-1]}</p>
      <a class="plain" href="${v===to?'#period-'+next.id:volumePath('timeline',to)}">${v===to?next.name:volumeName(to)} ${icon(v===to?'down':'arrow',16)}</a></div>
    </div>
  </li>`
}

export function timelinePage(v=volumes[0]){
  const stops=volumeRooms(v,periods)
  return page({area:'timeline',title:'时间长河 · '+v.name,volume:v,styles:['halls'],scripts:['route'],body:
    heading('时间长河','Timeline',v.intro,progress(v))+volumeNav('timeline',v)
    +strata(v)+`<div class="journey-strip"><div class="wrap">
      <span>${icon('compass',21)} ${v.name} · ${stops.length} 站</span>
      ${periodSelect('jump','跳至展厅',stops[0].id)}
      <a class="plain" href="#top">年代对照 ${icon('up',15)}</a>
    </div></div>
    <ol class="wrap itinerary">${stops.map(itinerary).join('')}</ol>`})
}

export function galleryPage(v=volumes[0]){
  const list=v?volumeRooms(v,periods):periods
  const pair=v?dialogues.find(([a,b])=>[a,b].some(id=>belongs(v,workById[id].period))):dialogues[0]
  const description=v?v.intro:'四条独立路线，按兴趣选一间走进去。也可以自由挑选两件作品，放在一起观察。'
  const tabs=v?groups.map(([first,name],n)=>belongs(v,first)?`<button type="button" data-part="${n}" aria-pressed="false">${name}</button>`:'').join(''):''
  return page({area:'gallery',title:v?'艺术展厅 · '+v.name:'全部展厅',volume:v||volumes[0],styles:['halls'],scripts:['route'],body:
    heading(v?'艺术展厅':'全部展厅','Galleries',description,progress(v))+volumeNav('gallery',v)+`
    <div class="wrap">
    <div class="catalogue-tools">
      ${v?`<div class="era-tabs filter-tabs" role="group" aria-label="筛选展厅">
        <button type="button" data-part="all" aria-pressed="true">本卷全部</button>${tabs}
      </div>`:`<span>共 ${list.length} 座展厅</span>`}
      <div class="catalogue-links">
        ${v?' <a class="plain" href="gallery-all.html">全馆目录</a>':''}
        <a class="plain" href="${pairUrl(...pair).replace('&','&amp;')}">${icon('compare',18)} 作品并看</a>
      </div>
    </div>
    <div class="catalogue">
      ${list.map((p,n)=>`<a href="${route(p.id)}" style="${themeStyle(p)}" data-part-id="${groupAt(Number(p.id))}" data-state="${p.id}">
        <figure class="era-image">${painting(p.cover,'',{small:true,eager:n<3})}</figure>
        <div><h2><span>${p.id}</span>${p.name}</h2><span data-status></span>${icon('arrow',19)}</div>
        <p>${p.date}</p>
        <h3>${p.title}</h3>
      </a>`).join('')}
    </div>
    </div>`})
}
