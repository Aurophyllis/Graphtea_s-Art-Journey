import { icon } from './icons.mjs'
import { page, painting, route, themeStyle, progress } from './layout.mjs'
import { periods } from './content/periods.mjs'
import { windows, spans, groups, bridges, groupAt } from './content/route.mjs'

export function heading(name,translation,copy,extra=''){
  return `<div class="wrap hall-intro">
    <div><h1>${name} <em lang="en">${translation}</em></h1><p>${copy}</p></div>
    ${extra}
  </div>`
}

export function periodSelect(id,label,chosen='01') {
  return `<label class="select-era">${label} <select id="${id}" aria-label="${label}" disabled>
    ${periods.map(p=>`<option value="${p.id}" ${p.id===chosen?'selected':''}>${p.id}　${p.name}</option>`).join('')}
  </select></label>`
}

function strata(){
  return `<section class="strata" aria-label="年代对照">
  <div class="wrap">
    <div role="group" class="era-tabs" aria-label="选择要比较的年代">
      ${windows.map(([name],i)=>`<button type="button" data-window="${i}" aria-controls="span-${i}" aria-pressed="${!i}">${name}</button>`).join('')}
    </div>
    ${windows.map(([,from,to,dates,hint],i)=>`<figure id="span-${i}" ${i?'hidden':''}>
      <div class="chart">
        <div class="ticks">${dates.map(d=>`<span>${d<0?'前':''}${Math.abs(d)}</span>`).join('')}</div>
        ${periods.map((p,n)=>{
          const [s,e]=spans[n]
          if(s>=to || e<=from)return ''
          const pct = v => 100*(Math.min(to,Math.max(from,v))-from)/(to-from)
          return `<a href="#period-${p.id}" style="${themeStyle(p)}" aria-label="沿时间长河前往${p.name}，${p.date}">
            <span>${painting(p.cover,'',{small:true})}${p.name}</span><div class="time-axis"><i class="${s<from?'before':''} ${e>to?'after':''}" style="left:${pct(s)}%;width:${pct(e)-pct(s)}%" title="${p.date}"></i></div>
          </a>`
        }).join('')}
      </div>
      <figcaption>${icon('clock',17)}<span>${hint} 色带两端的箭头表示年代还在延伸。</span></figcaption>
    </figure>`).join('')}
  </div>
  </section>`
}

function itinerary(p,n){
  const next=periods[(n+1)%periods.length]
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
      <div class="bridge"><p>${bridges[n]}</p>
      <a class="plain" href="#period-${next.id}">${n===periods.length-1?'回到起点':next.name} ${icon(n===periods.length-1?'up':'down',16)}</a></div>
    </div>
  </li>`
}

export function timelinePage(){
  return page({area:'timeline',title:'时间长河',styles:['halls'],scripts:['route'],body:
    heading('时间长河','Timeline','第一卷沿着西方艺术史的线索展开。年代是便于比较的近似范围，艺术传统常常并行。这条路线无法涵盖世界艺术的全部。',progress())
    +strata()+`<div class="journey-strip"><div class="wrap">
      <span>${icon('compass',21)} 沿途十六站</span>
      ${periodSelect('jump','跳至展厅')}
      <a class="plain" href="#top">年代对照 ${icon('up',15)}</a>
    </div></div>
    <ol class="wrap itinerary">${periods.map(itinerary).join('')}</ol>`})
}

export function galleryPage(){
  return page({area:'gallery',title:'艺术展厅',styles:['halls'],scripts:['route'],body:
    heading('艺术展厅','Galleries','第一卷 · 西方艺术史。选一件让你想停下来的作品，或从第一厅顺着年代参观。',progress())+`
    <div class="wrap">
    <div class="era-tabs filter-tabs" role="group" aria-label="筛选展厅">
      <button type="button" data-part="all" aria-pressed="true">全部展厅</button>
      ${groups.map(([,name],n)=>`<button type="button" data-part="${n}" aria-pressed="false">${name}</button>`).join('')}
    </div>
    <div class="catalogue">
      ${periods.map((p,n)=>`<a href="${route(p.id)}" style="${themeStyle(p)}" data-part-id="${groupAt(n+1)}" data-state="${p.id}">
        <figure class="era-image">${painting(p.cover,'',{small:true,eager:n<3})}</figure>
        <div><h2><span>${p.id}</span>${p.name}</h2><span data-status></span>${icon('arrow',19)}</div>
        <p>${p.date}</p>
        <h3>${p.title}</h3>
      </a>`).join('')}
    </div>
    </div>`})
}
