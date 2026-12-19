import {say} from './locale.mjs'
import {edition,volumeFor} from './edition.mjs'
import {pairUrl} from './content/dialogues.mjs'
import {heading} from './route.mjs'
import {icon} from './icons.mjs'
import {page,painting,route,esc,fullButton,traceLink,jsonData} from './layout.mjs'

export function across(p){
  const {workById,dialogues,periodById}=edition()
  const [a,b,topic,question]=dialogues.find(([left,right])=>
    [left,right].some(id=>workById[id].period===p.id))
  const other=periodById[workById[workById[a].period===p.id?b:a].period]
  return `<aside class="across"><a href="${esc(pairUrl(a,b))}">
    <span class="glimpse">${[a,b].map(id=>painting(id,'',{small:true})).join('')}</span>
    <span><strong>${topic}</strong><span>${question}</span></span>
    <span class="plain">${say(`与${other.name}并看`,`Compare with ${other.name}`)} ${icon('compare',20)}</span>
  </a></aside>`
}

function panel(w){
  const {periodById}=edition()
  const p=periodById[w.period]
  return `<figure class="comparison-panel">
    <div class="compare-image">
      ${painting(w.id,w.alt,{sizes:'(max-width:720px) 95vw, 44vw'})}
      ${fullButton('art',w.id,w.name,say("放大","Enlarge"))}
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
  const {rooms,dialogues}=edition()
  return `<label class="compare-select"><span>${i===0?say("左幅","Left"):say("右幅","Right")}</span><select data-side="${i}" disabled aria-label="${i===0?say("选择左幅作品","Choose the left work"):say("选择右幅作品","Choose the right work")}">
    ${rooms.map(p=>`<optgroup label="${volumeFor(p.id).label}　${p.id} ${p.name}">
      ${p.works.map(w=>`<option value="${w.id}" ${dialogues[0][i]===w.id?'selected':''}>${esc(w.name)}</option>`).join('')}
    </optgroup>`).join('')}
  </select></label>`
}

export function comparePage(){
  const {works,workById,dialogues}=edition()
  const [a,b,,question,reading]=dialogues[0]
  return page({area:'gallery',file:'compare.html',title:say("作品并看","Compare works"),styles:['halls','compare'],scripts:['compare'],body:
    heading(say("作品并看","Compare works"),'In Dialogue',`${say(`从 ${dialogues.length} 组问题出发，或自由挑选两件作品。图像按画面空间缩放，不能用来比较实物大小。`,`Explore ${dialogues.length} guided pairs or choose any two works. Images fit the space on screen. Actual sizes may differ.`)}`,
      `<a class="plain" href="gallery-all.html">${icon('grid',18)} ${say("全部展厅","All galleries")}</a>`)+`
    <section class="parallel" aria-label="${say("比较两件作品","Compare two works")}">
      <div class="wrap">
        <div class="question-row">
          <label>${say("观察主题","Theme")}
            <select id="pairing" disabled>
              <option value="" disabled>${say("自由并看","Your pairing")}</option>
              ${dialogues.map((p,n)=>`<option value="${n}">${n+1}　${p[2]}</option>`).join('')}
            </select>
          </label>
          <button class="plain" id="next-question" disabled>${say("下一组","Next pair")} ${icon('arrow',18)}</button>
          <button class="plain" id="gray" aria-pressed="false" disabled>${icon('eye',18)} <span>${say("只看明暗","View in greyscale")}</span></button>
        </div>
        <p id="question" aria-live="polite">${question}</p>
        <div class="pick-pair">${sidePicker(0)}
          <button class="icon-button" id="swap-pair" disabled aria-label="${say("交换两幅作品","Swap works")}">${icon('swap',23)}</button>${sidePicker(1)}
        </div>
        <div id="pair-display">${panel(workById[a])}${panel(workById[b])}</div>
        <details class="guide-note" id="observation"><summary>${icon('eye',18)} ${say("看看 Graphtea 的发现","What Graphtea noticed")} ${icon('down',16)}</summary>
          <p>${reading}</p>
        </details>
      </div>
    </section>
    <p class="wrap comparison-note">${say("这里比较的是你能从画面里观察到的关系。两件作品看起来相似，仍需要其他证据才能说明它们有过直接交流。","Use the images to compare what you can see. A claim of direct contact between two traditions needs evidence beyond a visual resemblance.")}</p>
    ${works.map(w=>`<template id="compare-${w.id}">${panel(w)}</template>`).join('')}
    ${jsonData('pair-index',dialogues)}`})
}
