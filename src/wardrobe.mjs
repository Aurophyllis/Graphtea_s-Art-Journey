import {page,fullButton,portrait,swatches,traceLink,themeStyle,route,sectionTitle} from './layout.mjs'
import {rooms} from './content/index.mjs'
import {periodSelect,heading,volumeFilter} from './route.mjs'
import {volumeFor} from './content/volumes.mjs'
import {icon} from './icons.mjs'

function plate(p,study){
  const g=study?p.guide:p.look
  const id=p.id+(study?'':'-story')
  const key=p.id+(study?'-study':'')
  return `<template id="plate-${key}" data-name="${p.name} · ${g.name}">
    <figure style="${themeStyle(p)}">
      ${portrait(p,g.alt,false,true,study)}
      ${fullButton('guide',id,g.name,'放大造型')}
    </figure>
    <div class="design" style="${themeStyle(p)}">
      <h2>${g.name}</h2>
      <p class="look-date">${p.name} <span>·</span> ${p.date}</p>
      <p class="concept">${g.idea}</p>
      ${swatches(g.palette)}
      <dl>
        <dt>服饰结构</dt><dd>${g.outfit}</dd>
        <dt>材质装饰</dt><dd>${g.material}</dd>
        <dt>色彩来源</dt><dd>${g.color}</dd>
      </dl>
      <div class="actions">
        ${traceLink('guide',id,'wardrobe','描摹这幅')}
        <a class="plain" href="${route(p.id)}${study?'?look=study':''}#guide">回到展厅 ${icon('upper',16)}</a>
        <a class="plain solo" href="#look-${key}">单独查看 ${icon('arrow',16)}</a>
      </div>
    </div></template>`
}

function station(side){
  const name=side==='first'?'第一幅':'第二幅'
  return `<article class="look" id="${side}" aria-label="${name}造型" ${side==='second'?'hidden':''}>
    <div class="look-controls">
      <div class="pick-look">
        <button type="button" class="icon-button" aria-label="${name}的上一个时期" data-step="-1">${icon('left',18)}</button>
        ${periodSelect('period-'+side,name+'时期','15')}
        <button type="button" class="icon-button" aria-label="${name}的下一个时期" data-step="1">${icon('right',18)}</button>
      </div>
      <div class="edition" role="group" aria-label="${name}造型版本">
        <button type="button" data-version="story" aria-pressed="true">旅行造型</button>
        <button type="button" data-version="study" aria-pressed="false">画法研究</button>
      </div>
    </div>
    <div class="plate"></div>
  </article>`
}

export function wardrobePage(){
  return page({area:'wardrobe',title:'时代衣橱',styles:['halls','wardrobe'],scripts:['wardrobe'],
    body:heading('时代衣橱','Wardrobe',`${rooms.length} 段旅程，${rooms.length*2} 幅白龙娘的肖像。可以跨卷挑选两幅并排看。`,
      `<div class="actions"><a href="#album" class="plain">${icon('grid',18)}浏览全部</a>
       <button id="compare-looks" class="outlined" type="button" aria-pressed="false">${icon('compare',20)}<span>并置比较</span></button></div>`)+`
     <section id="display" aria-label="造型鉴赏">
       <div class="wrap display-inner">${station('first')}${station('second')}</div>
       <p id="look-message" class="sr-label" role="status"></p>
     </section>
     <section class="wrap" id="album">
       <div class="section-row">${sectionTitle('旅行图册','The Album')}
         ${volumeFilter('album-volume','图册')}
         <div class="edition" role="group" aria-label="选择图册版本">
           <button data-collection="story" aria-pressed="true">旅行造型</button>
           <button data-collection="study" aria-pressed="false">画法研究</button>
         </div>
       </div>
       <p class="fine">旅行造型让她走入时代，画法研究让她试用那个时代的视觉语言。插画融入幻想设计，服饰与场景可在<a href="sources.html#guide-images">创作说明</a>中查阅。</p>
       <div class="plates">${rooms.map(p=>`<a href="#look-${p.id}" data-volume="${volumeFor(p.id).id}" data-select="${p.id}">
         ${portrait(p,p.look.alt,true)}<span>${p.id}</span>${p.name}
       </a>`).join('')}</div>
     </section>
     ${rooms.flatMap(p=>[plate(p,false),plate(p,true)]).join('')}
   `})
}
