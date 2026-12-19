import {page, route, progress, sectionTitle, painting, volumeNav, esc} from './layout.mjs'
import {icon,flourish} from './icons.mjs'
import {periodById,periods} from './content/periods.mjs'

import {volumes,volumePath,volumeName,volumeRooms} from './content/volumes.mjs'
import {dialogues,pairUrl} from './content/dialogues.mjs'
import {workById} from './content/index.mjs'

const highlights = [
  ['08','athens','拉斐尔《雅典学院》局部'],
  ['17','aic87045','马蒂斯《有天竺葵的静物》局部'],
  ['27','met45434','葛饰北斋《神奈川冲浪里》局部'],
  ['30','met452163','《鲁斯塔姆与伊斯凡迪亚尔开战》局部'],
  ['15','aic16568','莫奈《睡莲》局部'],
  ['18','cma715339','布朗夏尔《静物》局部'],
  ['23','met39915','传屈鼎《夏山图》局部'],
  ['34','met675980','瓦里织衣局部'],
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
      <a class="plain" href="gallery-all.html">全部展厅 ${icon('upper',16)}</a>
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

function riverPanel(v) {
  const stops=volumeRooms(v,periods)
  const path=stops.map((_,i)=>Math.round(48+19*Math.sin(i*.66-.2)+9*Math.sin(i*1.37)))
  const width=stops.length*100
  return `<div id="river-${v.id}" data-river="${v.id}" ${v.id===1?'':'hidden'}>
    <div class="river-scroll">
      <div class="river-course" style="--stops:${stops.length}" role="group" aria-label="${v.label}时间长河，选择展厅">
        <svg aria-hidden="true" viewBox="0 0 ${width} 100" preserveAspectRatio="none">
          <path d="M0 50 ${path.map((y,i)=>`C${i*100} ${path[i-1]||48},${100*i} ${y},${100*i+50} ${y}`).join(' ')} Q${width} 41 ${width} 49"/>
        </svg>
        ${stops.map((p,i)=>`<button type="button" style="--y:${path[i]}%" data-stop="${p.id}" aria-label="${p.id} ${p.name}" aria-pressed="${!i}" aria-controls="stop-${p.id}">${p.id}<i></i></button>`).join('')}
      </div>
    </div>
    <div aria-live="polite">
      ${stops.map((p,i)=>`<article class="river-focus" id="stop-${p.id}" ${i?'hidden':''}>
        <a href="${route(p.id)}" aria-label="进入${p.name}展厅">${painting(p.cover,'',{small:true})}</a>
        <div><h3>${p.name}</h3><p>${p.date}</p><p>${p.thread}</p>
          <a class="plain" href="${route(p.id)}">进入展厅 ${icon('arrow',17)}</a>
        </div>
      </article>`).join('')}
    </div>
    <div class="river-more">
      <a href="${volumePath('timeline',v)}">探索${volumeName(v)} ${icon('upper',17)}</a>
      <a href="${volumePath('timeline',v)}#parallel-time">跨卷年代对照 ${icon('clock',17)}</a>
    </div>
  </div>`
}

function river(){
  return `<section class="river">
    <div class="wrap">
      ${flourish()}
      <h2>人类如何用形、色、光与想象，<br>回答「美是什么」？</h2>
      <div role="group" class="river-pick" aria-label="切换时间长河">
        ${volumes.map(v=>`<button type="button" aria-controls="river-${v.id}" data-current="${v.id}" aria-pressed="${v.id===1}">${v.name}</button>`).join('')}
      </div>
      ${volumes.map(riverPanel).join('')}
    </div>
  </section>`
}

function encounter(){
  const [a,b,,question]=dialogues[0]
  return `<section class="wrap encounter" aria-label="作品并看">
    <a href="${esc(pairUrl(a,b))}">
      <div class="paired-prints">${[a,b].map(id=>painting(id,workById[id].name,{small:true})).join('')}</div>
      <div>${sectionTitle('作品并看','In Dialogue')}
        <p>${question}</p>
        <span class="plain">跟 Graphtea 一起找 ${icon('arrow',18)}</span>
      </div>
    </a>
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
      <div>${sectionTitle('时代衣橱','Wardrobe')}<p>当彩窗的光穿过龙翼，建筑也能穿在身上。翻开 Graphtea 的旅行画册。</p>
      <span class="plain">翻阅造型 ${icon('arrow',18)}</span></div>
    </a>
  </section>`
}

export function homePage(){
  return page({area:'index', body:hero()+volumeNav('gallery')+featured()+river()+encounter()+onward(), styles:['home'], scripts:['home']})
}
