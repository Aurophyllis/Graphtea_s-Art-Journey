import {smallIndex} from './fifth/sections.mjs'
import {say,english} from './locale.mjs'
import {edition,volumeFor} from './edition.mjs'
import { icon } from './icons.mjs'
import { page, painting, route, themeStyle, progress, volumeNav } from './layout.mjs'
import {volumeWindows,segments,groupAt} from './content/route.mjs'
import {volumePath,volumeRooms,volumeName,belongs} from './content/volumes.mjs'
import {pairUrl} from './content/dialogues.mjs'

export function heading(name,translation,copy,extra=''){
  return `<div class="wrap hall-intro">
    <div><h1>${name} ${english()?'':`<em lang="en">${translation}</em>`}</h1><p>${copy}</p></div>
    ${extra}
  </div>`
}

export function volumeFilter(id,what){
  const {volumes}=edition()
  return `<label class="select-era">${say("分卷 ","Volume ")}<select id="${id}" aria-label="${say(`按分卷筛选${what}`,`Filter${what} by volume`)}">
    <option value="">${say("全馆","All volumes")}</option>
    ${volumes.map(v=>`<option value="${v.id}">${v.name}</option>`).join('')}
  </select></label>`
}

export function periodSelect(id,label,chosen='01') {
  const {periods,volumes}=edition()
  return `<label class="select-era">${label} <select id="${id}" aria-label="${label}" disabled>
    ${volumes.map(v=>`<optgroup label="${volumeName(v)}">${volumeRooms(v,periods).map(p=>
      `<option value="${p.id}" data-timeline="${volumePath('timeline',v)}" ${p.id===chosen?'selected':''}>${p.id}　${p.name}</option>`
    ).join('')}</optgroup>`).join('')}
  </select></label>`
}

function elsewhere(v){
  const {periods,parallels,workById}=edition()
  const first=[1,5,3,4][v.id-1]
  return `<details class="elsewhere" id="parallel-time">
    <summary>${icon('clock',18)} ${say("同一段年月，世界别处在做什么？","What was happening elsewhere?")} ${icon('down',17)}</summary>
    <div class="same-era">
      <label class="select-era">${say("跨卷对照","Compare dates")}
        <select id="centuries" aria-label="${say("选择跨卷对照的年份","Choose a period across volumes")}" disabled>
          ${parallels.map(([years],i)=>`<option value="${i}" ${i===first?'selected':''}>${years}</option>`).join('')}
        </select>
      </label>
      <p>${say("展品断代与所选时段相交。并列便于比较，不能由此推断直接影响。","Each work dates at least partly to this period. Overlapping dates alone cannot establish influence.")}</p>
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
      <a class="plain" href="${pairUrl(ids[0],ids[1]).replace('&','&amp;')}">${say("并看前两件，可自由换画","Compare the first two or choose another pair")} ${icon('compare',17)}</a>
    </section>`).join('')}
  </details>`
}

function strata(v){
  const {periods,windows}=edition()
  const panes=volumeWindows[v.id-1].map(i=>windows[i])
  return `<section class="strata" aria-label="${say("年代对照","Date ranges")}">
  <div class="wrap">
    <div role="group" class="era-tabs" aria-label="${say("选择要比较的年代","Choose a time span")}">
      ${panes.map(([name],i)=>`<button type="button" data-window="${i}" aria-controls="span-${i}" aria-pressed="${!i}">${name}</button>`).join('')}
    </div>
    ${panes.map(([,from,to,dates,hint],i)=>`<figure id="span-${i}" ${i?'hidden':''}>
      <div class="chart">
        <div class="ticks">${dates.map(d=>`<span>${d<0?say('前'+Math.abs(d),Math.abs(d)+' BCE'):from<0?say(d,d+' CE'):d}</span>`).join('')}</div>
        ${volumeRooms(v,periods).map(p=>{
          const shown=segments(p.id).filter(([s,e])=>s<to&&e>from)
          if(!shown.length)return ''
          const pct = value => 100*(Math.min(to,Math.max(from,value))-from)/(to-from)
          return `<a href="#period-${p.id}" style="${themeStyle(p)}" aria-label="${say(`沿时间长河前往${p.name}，${p.date}`,`Go to ${p.name}, ${p.date}`)}">
            <span>${painting(p.cover,'',{small:true})}${p.name}</span><div class="time-axis">${shown.map(([s,e])=>
              `<i class="${s<from?'before':''} ${e>to?'after':''}" style="left:${pct(s)}%;width:${pct(e)-pct(s)}%" title="${p.date}"></i>`
            ).join('')}</div>
          </a>`
        }).join('')}
      </div>
      <figcaption>${icon('clock',17)}<span>${hint} ${say("色带两端的箭头表示年代还在延伸。","Arrows show where dates extend beyond the chart.")}</span></figcaption>
    </figure>`).join('')}
    ${elsewhere(v)}
  </div>
  </section>`
}

function itinerary(p){
  const {periods,bridges}=edition()
  const n=Number(p.id)
  const next=periods[n%periods.length],v=volumeFor(n),to=volumeFor(next.id)
  return `<li style="${themeStyle(p)}" data-state="${p.id}" id="period-${p.id}">
    <div class="era-name"><span class="chapter-num">${p.id}</span>
      <p>${p.date}</p>
      <h2>${p.name}</h2>${english()?'':`<em lang="en">${p.en}</em>`}<small data-status></small>
    </div>
    <div class="era-content">
      <div class="era-stop">
        <a href="${route(p.id)}" class="era-image" aria-label="${say(`参观${p.name}`,`Visit ${p.name}`)}">${painting(p.cover,'',{small:true})}</a>
        <div class="era-info">
          <h3>${p.thread}</h3>
          <dl><dt>${say("看点","Look for")}</dt><dd>${p.features}</dd><dt>${say("人物","Makers")}</dt><dd>${p.artists}</dd></dl>
          <a href="${route(p.id)}" class="plain">${say("进入展厅","Enter gallery")} ${icon('arrow',17)}</a>
        </div>
      </div>
      <div class="bridge"><p>${bridges[n-1]}</p>
      <a class="plain" href="${v===to?'#period-'+next.id:volumePath('timeline',to)}">${v===to?next.name:volumeName(to)} ${icon(v===to?'down':'arrow',16)}</a></div>
    </div>
  </li>`
}

export function timelinePage(v=edition().volumes[0]){
  const {periods}=edition()
  const stops=volumeRooms(v,periods)
  return page({area:'timeline',title:say("时间长河 · ","Timeline · ")+v.name,volume:v,styles:['halls'],scripts:['route'],body:
    heading(say("时间长河","Timeline"),'Timeline',v.intro,progress(v))+volumeNav('timeline',v)
    +strata(v)+`<div class="journey-strip"><div class="wrap">
      <span>${icon('compass',21)} ${v.name} · ${say(`${stops.length} 站`,`${stops.length} stops`)}</span>
      ${periodSelect('jump',say("跳至展厅","Go to"),stops[0].id)}
      <a class="plain" href="#top">${say("年代对照","Date ranges")} ${icon('up',15)}</a>
    </div></div>
    <ol class="wrap itinerary">${stops.map(itinerary).join('')}</ol>`})
}

export function galleryPage(v=edition().volumes[0]){
  const {periods,groups,volumes,dialogues,workById}=edition()
  const list=v?volumeRooms(v,periods):periods
  const pair=v?dialogues.find(([a,b])=>[a,b].some(id=>belongs(v,workById[id].period))):dialogues[0]
  const description=v?v.intro:say("五条路线，按兴趣选一间走进去。也可以自由挑选两件作品，放在一起观察。","Explore five routes in any order, or bring any two works together for a closer look.")
  const tabs=v?groups.map(([first,name],n)=>belongs(v,first)?`<button type="button" data-part="${n}" aria-pressed="false">${name}</button>`:'').join(''):''
  return page({area:'gallery',file:v?volumePath('gallery',v):'gallery-all.html',title:v?say("艺术展厅 · ","Galleries · ")+v.name:say("全部展厅","All galleries"),volume:v||volumes[0],styles:['halls'],scripts:['route'],body:
    heading(v?say("艺术展厅","Galleries"):say("全部展厅","All galleries"),'Galleries',description,progress(v))+volumeNav('gallery',v)+`
    <div class="wrap">
    <div class="catalogue-tools">
      ${v?`<div class="era-tabs filter-tabs" role="group" aria-label="${say("筛选展厅","Filter galleries")}">
        <button type="button" data-part="all" aria-pressed="true">${say("本卷全部","All")}</button>${tabs}
      </div>`:`<span>${say(`36 座常设展厅 · 30 座专题展厅`,`36 galleries · 30 thematic studies`)}</span>`}
      <div class="catalogue-links">
        ${v?` <a class="plain" href="gallery-all.html">${say('全馆目录','All galleries')}</a>`:''}
        <a class="plain" href="${pairUrl(...pair).replace('&','&amp;')}">${icon('compare',18)} ${say("作品并看","Compare works")}</a>
      </div>
    </div>
    ${v?'':`<a class="plain" href="#fifth-index">${say("跳至 37–66 专题展厅","Skip to studies 37–66")} ${icon('down',15)}</a>`}
    <div class="catalogue">
      ${list.map((p,n)=>`<a href="${route(p.id)}" style="${themeStyle(p)}" data-part-id="${groupAt(Number(p.id))}" data-state="${p.id}">
        <figure class="era-image">${painting(p.cover,'',{small:true,eager:n<3})}</figure>
        <div><h2><span>${p.id}</span>${p.name}</h2><span data-status></span>${icon('arrow',19)}</div>
        <p>${p.date}</p>
        <h3>${p.title}</h3>
      </a>`).join('')}
    </div>
    ${v?'':smallIndex()}
    </div>`})
}
