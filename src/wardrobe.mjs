import {say} from './locale.mjs'
import {edition,volumeFor} from './edition.mjs'
import {page,fullButton,portrait,swatches,traceLink,themeStyle,route,sectionTitle} from './layout.mjs'
import {periodSelect,heading,volumeFilter} from './route.mjs'
import {icon} from './icons.mjs'

function plate(p,study){
  const g=study?p.guide:p.look
  const id=p.id+(study?'':'-story')
  const key=p.id+(study?'-study':'')
  return `<template id="plate-${key}" data-name="${p.name} · ${g.name}">
    <figure style="${themeStyle(p)}">
      ${portrait(p,g.alt,false,true,study)}
      ${fullButton('guide',id,g.name,say("放大造型","Enlarge portrait"))}
    </figure>
    <div class="design" style="${themeStyle(p)}">
      <h2>${g.name}</h2>
      <p class="look-date">${p.name} <span>·</span> ${p.date}</p>
      <p class="concept">${g.idea}</p>
      ${swatches(g.palette)}
      <dl>
        <dt>${say("服饰结构","Dress")}</dt><dd>${g.outfit}</dd>
        <dt>${say("材质装饰","Materials")}</dt><dd>${g.material}</dd>
        <dt>${say("色彩来源","Colour")}</dt><dd>${g.color}</dd>
      </dl>
      <div class="actions">
        ${traceLink('guide',id,'wardrobe',say("描摹这幅","Trace portrait"))}
        <a class="plain" href="${route(p.id)}${study?'?look=study':''}#guide">${say("回到展厅","Visit gallery")} ${icon('upper',16)}</a>
        <a class="plain solo" href="#look-${key}">${say("单独查看","View alone")} ${icon('arrow',16)}</a>
      </div>
    </div></template>`
}

function station(side){
  const name=side==='first'?say("第一幅","First"):say("第二幅","Second")
  return `<article class="look" id="${side}" aria-label="${say(`${name}造型`,`${name} portrait`)}" ${side==='second'?'hidden':''}>
    <div class="look-controls">
      <div class="pick-look">
        <button type="button" class="icon-button" aria-label="${say(`${name}的上一个时期`,`${name} portrait, previous period`)}" data-step="-1">${icon('left',18)}</button>
        ${periodSelect('period-'+side,name+say("时期"," period"),'15')}
        <button type="button" class="icon-button" aria-label="${say(`${name}的下一个时期`,`${name} portrait, next period`)}" data-step="1">${icon('right',18)}</button>
      </div>
      <div class="edition" role="group" aria-label="${say(`${name}造型版本`,`${name} portrait edition`)}">
        <button type="button" data-version="story" aria-pressed="true">${say("旅行造型","Travel portrait")}</button>
        <button type="button" data-version="study" aria-pressed="false">${say("画法研究","Style study")}</button>
      </div>
    </div>
    <div class="plate"></div>
  </article>`
}

export function wardrobePage(){
  const {rooms}=edition()
  return page({area:'wardrobe',title:say("时代衣橱","Wardrobe"),styles:['halls','wardrobe'],scripts:['wardrobe'],
    body:`<div class="v5-cross wrap"><a class="plain" href="wardrobe-v5.html">${say('第五卷 · 八幅新造型','Volume V · Eight new looks')} ${icon('arrow',18)}</a></div>`+heading(say("时代衣橱","Wardrobe"),'Wardrobe',`${say(`${rooms.length} 段旅程，${rooms.length*2} 幅白龙娘的肖像。可以跨卷挑选两幅并排看。`,`${rooms.length} journeys, ${rooms.length*2} portraits of Graphtea. Choose any two from the four volumes to see them side by side.`)}`,
      `<div class="actions"><a href="#album" class="plain">${icon('grid',18)}${say("浏览全部","All portraits")}</a>
       <button id="compare-looks" class="outlined" type="button" aria-pressed="false">${icon('compare',20)}<span>${say("并置比较","Compare")}</span></button></div>`)+`
     <section id="display" aria-label="${say("造型鉴赏","Portrait viewer")}">
       <div class="wrap display-inner">${station('first')}${station('second')}</div>
       <p id="look-message" class="sr-label" role="status"></p>
     </section>
     <section class="wrap" id="album">
       <div class="section-row">${sectionTitle(say("旅行图册","The album"),'The Album')}
         ${volumeFilter('album-volume',say("图册"," portraits"))}
         <div class="edition" role="group" aria-label="${say("选择图册版本","Select an edition")}">
           <button data-collection="story" aria-pressed="true">${say("旅行造型","Travel portrait")}</button>
           <button data-collection="study" aria-pressed="false">${say("画法研究","Style study")}</button>
         </div>
       </div>
       <p class="fine">${say("旅行造型让她走入时代，画法研究让她试用那个时代的视觉语言。插画融入幻想设计，服饰与场景可在","Travel portraits take Graphtea into a period. Style studies let her try its visual language. Read about the imagined settings and costumes in the ")}<a href="sources.html#guide-images">${say("创作说明","illustration notes")}</a>${say("中查阅。",".")}</p>
       <div class="plates">${rooms.map(p=>`<a href="#look-${p.id}" data-volume="${volumeFor(p.id).id}" data-select="${p.id}">
         ${portrait(p,p.look.alt,true)}<span>${p.id}</span>${p.name}
       </a>`).join('')}</div>
     </section>
     ${rooms.flatMap(p=>[plate(p,false),plate(p,true)]).join('')}
   `})
}
