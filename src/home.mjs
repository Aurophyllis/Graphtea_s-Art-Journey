import {page, route, progress, sectionTitle, painting} from './layout.mjs'
import {icon,flourish} from './icons.mjs'
import {periodById,periods} from './content/periods.mjs'

const highlights = [
  ['08','athens','拉斐尔《雅典学院》局部'],
  ['15','aic16568','莫奈《睡莲》局部'],
  ['10','pearl','维米尔《戴珍珠耳环的少女》局部'],
  ['16','met436535','梵高《有柏树的麦田》局部'],
  ['11','swing','弗拉戈纳尔《秋千》局部'],
  ['13','met10497','托马斯·科尔《牛轭湖》局部'],
  ['12','met436105','大卫《苏格拉底之死》局部'],
  ['14','met435702','罗莎·博纳尔《马市》局部'],
]

function hero(){
  return `<section class="hero" aria-labelledby="museum-title">
  <img class="hero-scene" src="assets/guide/entrance.webp" srcset="assets/guide/entrance-sm.webp 1340w, assets/guide/entrance.webp 2022w" sizes="(max-width: 700px) 185vw, 100vw" width="2022" height="778" alt="白龙娘 Graphtea 与蓝色小团子在云端画廊翻开画册，远方是鲜花与佛罗伦萨的穹顶。" fetchpriority="high">
  <div class="starlight" aria-hidden="true">${[12,17,22,10,14].map(s=>icon('spark',s)).join('')}</div>
  <div class="wrap hero-inner">
    <div class="hero-copy">
      <h1 id="museum-title"><span class="signature"><i lang="en">Graphtea</i> 的 ${icon('spark',24)}${icon('spark',10)}</span><span class="journey-title">艺术史巡礼</span></h1>
      <p>与龙娘一起，穿越人类的审美长河。</p>
      <div class="actions">
        <a href="${route('01')}" data-resume class="filled">${icon('star',21)}<span>开启巡礼</span>${icon('arrow',19)}</a>
        <a href="timeline.html" class="old-clock">${icon('compass',21)} 探索时间长河</a>
      </div>
      ${progress()}
    </div>
  </div>
</section>`
}

function featured() {
  return `<section class="wrap featured" aria-label="精选展厅">
  <div class="section-row">
    ${sectionTitle('精选展厅','Featured Galleries')}
    <div class="arrows">
      <a class="plain" href="gallery.html">全部展厅 ${icon('upper',16)}</a>
      <button type="button" aria-label="上一组展厅" aria-controls="featured" data-shift="-1" class="icon-button">${icon('left',19)}</button>
      <button type="button" aria-label="下一组展厅" aria-controls="featured" data-shift="1" class="icon-button">${icon('right',19)}</button>
    </div>
  </div>
  <ul id="featured">${highlights.map(([id,src,alt],i)=>{
    const p=periodById[id]
    return `<li><a href="${route(id)}" data-state="${id}">
      <figure class="exhibit exhibit-${id}">${painting(src,alt,{small:true,eager:i===0})}<span class="exhibit-num">${id}</span></figure>
      <div class="exhibit-line"><h3>${p.name}</h3>${icon('arrow',18)}</div>
      <div class="exhibit-date">${p.date} <span data-status></span></div>
    </a></li>`
  }).join('')}</ul>
</section>`
}

function river(){
  const path = Array.from({length:16},(_,i)=>Math.round(48+19*Math.sin(i*.66-.2)+9*Math.sin(i*1.37)))
  return `<section class="river">
    <div class="wrap">
      ${flourish()}
      <h2>人类如何用形、色、光与想象，<br>回答「美是什么」？</h2>
      <div class="river-scroll">
        <div class="river-course" role="group" aria-label="第一卷时间长河，选择时期">
          <svg aria-hidden="true" viewBox="0 0 1600 100" preserveAspectRatio="none">
            <path d="M0 50 ${path.map((y,i)=>`C${i*100} ${path[i-1]||48},${100*i} ${y},${100*i+50} ${y}`).join(' ')} Q1600 41 1600 49"/>
          </svg>
          ${periods.map((p,i)=>`<button type="button" style="--y:${path[i]}%" data-stop="${p.id}" aria-label="${p.id} ${p.name}" aria-pressed="${!i}" aria-controls="stop-${p.id}">${p.id}<i></i></button>`).join('')}
        </div>
      </div>
      <div aria-live="polite">
        ${periods.map((p,i)=>`<article class="river-focus" id="stop-${p.id}" ${i?'hidden':''}>
          <a href="${route(p.id)}" aria-label="进入${p.name}展厅">${painting(p.cover,'',{small:true})}</a>
          <div><h3>${p.name}</h3><p>${p.date}</p><p>${p.thread}</p>
            <a class="plain" href="${route(p.id)}">进入展厅 ${icon('arrow',17)}</a>
          </div>
        </article>`).join('')}
      </div>
      <a href="timeline.html" class="river-more">沿时间长河探索第一卷 · 西方艺术史 ${icon('upper',17)}</a>
    </div>
  </section>`
}

function onward(){
  return `<section class="wrap onward" aria-label="更多探索">
    <a href="atelier.html#lab-15">
      <div class="onward-art">${painting('aic81545','冰雪和晚霞里的蓝色笔触',{small:true})}</div>
      <div>${sectionTitle('艺术工坊','Atelier')}<p>走近是一笔蓝，退后是一片雪。试着改变笔触的大小，让颜色在眼里相遇。</p>
      <span class="plain">动手调色 ${icon('arrow',18)}</span></div>
    </a>
    <a href="wardrobe.html#look-07">
      <div class="onward-art"><img src="assets/guide/07-story-sm.webp" width="456" height="684" loading="lazy" alt="彩窗中的 Graphtea"></div>
      <div>${sectionTitle('时代衣橱','Wardrobe')}<p>当彩窗的光穿过龙翼，建筑也能穿在身上。翻开 Graphtea 的十六幅旅行札记。</p>
      <span class="plain">翻阅造型 ${icon('arrow',18)}</span></div>
    </a>
  </section>`
}

export function homePage(){
  return page({area:'index', body:hero()+featured()+river()+onward(), styles:['home'], scripts:['home']})
}
