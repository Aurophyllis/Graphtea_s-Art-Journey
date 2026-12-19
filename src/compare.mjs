import {works,workById,rooms} from './content/index.mjs'
import {dialogues,pairUrl} from './content/dialogues.mjs'
import {periodById} from './content/periods.mjs'
import {volumeFor} from './content/volumes.mjs'
import {heading} from './route.mjs'
import {icon} from './icons.mjs'
import {page,painting,route,esc,fullButton,traceLink,jsonData} from './layout.mjs'

export function across(p){
  const [a,b,topic,question]=dialogues.find(([left,right])=>
    [left,right].some(id=>workById[id].period===p.id))
  const other=periodById[workById[workById[a].period===p.id?b:a].period]
  return `<aside class="across"><a href="${esc(pairUrl(a,b))}">
    <span class="glimpse">${[a,b].map(id=>painting(id,'',{small:true})).join('')}</span>
    <span><strong>${topic}</strong><span>${question}</span></span>
    <span class="plain">与${other.name}并看 ${icon('compare',20)}</span>
  </a></aside>`
}

function panel(w){
  const p=periodById[w.period]
  return `<figure class="comparison-panel">
    <div class="compare-image">
      ${painting(w.id,w.alt,{sizes:'(max-width:720px) 95vw, 44vw'})}
      ${fullButton('art',w.id,w.name,'放大')}
    </div>
    <figcaption>
      <h2><a href="${route(p.id)}#work-${w.id}">${esc(w.name)} ${icon('upper',17)}</a></h2>
      <p>${esc(w.author)} · ${esc(w.date)}</p>
      <div><a href="${route(p.id)}#work-${w.id}" class="plain">${p.id}　${p.name} ${icon('arrow',16)}</a>
        ${traceLink('art',w.id,'compare')}
      </div>
    </figcaption>
  </figure>`
}

function sidePicker(i) {
  return `<label class="compare-select"><span>${i===0?'左幅':'右幅'}</span><select data-side="${i}" disabled aria-label="选择${i===0?'左':'右'}幅作品">
    ${rooms.map(p=>`<optgroup label="${volumeFor(p.id).label}　${p.id} ${p.name}">
      ${p.works.map(w=>`<option value="${w.id}" ${dialogues[0][i]===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}
    </optgroup>`).join('')}
  </select></label>`
}

export function comparePage(){
  const [a,b,,question,reading]=dialogues[0]
  return page({area:'gallery',title:'作品并看',styles:['halls','compare'],scripts:['compare'],body:
    heading('作品并看','In Dialogue',`从 ${dialogues.length} 组问题出发，或自由挑选两件作品。图像按画面空间缩放，不能用来比较实物大小。`,
      `<a class="plain" href="gallery-all.html">${icon('grid',18)} 全部展厅</a>`)+`
    <section class="parallel" aria-label="比较两件作品">
      <div class="wrap">
        <div class="question-row">
          <label>观察主题
            <select id="pairing" disabled>
              <option value="" disabled>自由并看</option>
              ${dialogues.map((p,n)=>`<option value="${n}">${n+1}　${p[2]}</option>`).join('')}
            </select>
          </label>
          <button class="plain" id="next-question" disabled>下一组 ${icon('arrow',18)}</button>
          <button class="plain" id="gray" aria-pressed="false" disabled>${icon('eye',18)} <span>只看明暗</span></button>
        </div>
        <p id="question" aria-live="polite">${question}</p>
        <div class="pick-pair">${sidePicker(0)}
          <button class="icon-button" id="swap-pair" disabled aria-label="交换两幅作品">${icon('swap',23)}</button>${sidePicker(1)}
        </div>
        <div id="pair-display">${panel(workById[a])}${panel(workById[b])}</div>
        <details class="guide-note" id="observation"><summary>${icon('eye',18)} 看看 Graphtea 的发现 ${icon('down',16)}</summary>
          <p>${reading}</p>
        </details>
      </div>
    </section>
    <p class="wrap comparison-note">这里比较的是你能从画面里观察到的关系。两件作品看起来相似，仍需要其他证据才能说明它们有过直接交流。</p>
    ${works.map(w=>`<template id="compare-${w.id}">${panel(w)}</template>`).join('')}
    ${jsonData('pair-index',dialogues)}`})
}
