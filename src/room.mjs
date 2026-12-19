import { icon, flourish } from './icons.mjs'
import { periods } from './content/periods.mjs'
import {volumePath, volumeFor} from './content/volumes.mjs'
import { collection, external, fullButton, museums, page, painting, portrait, route, sectionTitle, swatches, traceLink } from './layout.mjs'
import { lab, labScripts } from './lab.mjs'
import { practice } from './drawing.mjs'
import { overlay } from './diagrams.mjs'
import {across} from './compare.mjs'

function roomIntro(p) {
  const cover = p.works.find(w=>w.id===p.cover)
  return `<section class="opening" id="opening">
    <div class="wrap opening-inner">
      <div class="opening-text">
        <a class="plain breadcrumb" href="${volumePath('timeline',volumeFor(p.id))}#period-${p.id}">${icon('back',17)}${volumeFor(p.id).name} <span>/</span> 第 ${p.id} 厅</a>
        <h1>${p.name}<em lang="en">${p.en}</em></h1>
        <p class="period-date">${p.date}</p>
        <h2>${p.question}</h2><p>${p.prologue}</p>
        <a href="#history" class="filled">开始导览 ${icon('down',17)}</a>
      </div>
      <figure>
        <a href="#work-${p.cover}" aria-label="细读《${cover.name}》">${painting(p.cover,cover.alt,{eager:true})}</a>
        <figcaption><span>${cover.author}《${cover.name}》${['23','24','25','26','30','33','36'].includes(p.id)?'':' · 局部'}</span>${fullButton('art',p.cover,cover.name,'看全图')}</figcaption>
      </figure>
    </div>
  </section>`
}
function objectLabel(w) {
  const obj=collection[w.id]
  return `<div class="object-data">
      <h3>${w.name}</h3>
      <p>${w.author} <span>·</span> ${w.date}</p>
      <p>${w.medium} <span>·</span> ${w.place||museums[obj.archive]}</p>
      <div class="object-links">${external(obj.url, obj.number?'馆藏 '+obj.number:['stonehenge','lascaux'].includes(obj.archive)?'遗址资料':'馆方记录')}
        <a class="external" href="sources.html#source-${w.id}">图源与许可 ${icon('upper',14)}</a></div>
  </div>`
}
function workView(w,i,count) {
  const obj=collection[w.id]
  return `<article class="artwork" id="work-${w.id}" data-art="${w.id}">
    <div class="art-stage">
      <div class="frame" style="--ratio:${obj.width}/${obj.height};--proportion:${obj.width/obj.height}">
        ${painting(w.id,w.alt,{sizes:'(max-width: 900px) 100vw, 58vw'})}
        ${w.diagram?overlay(w.diagram):''}
        <div class="spots">${w.details.map(([name,x,y],n)=>`<button type="button" data-spot="${n}" aria-label="${n+1} 查看局部 · ${name}" style="left:${x}%;top:${y}%">${n+1}</button>`).join('')}</div>
        <button type="button" class="zoom-out" data-whole hidden>${icon('reset',16)}返回全图</button>
      </div>
      <div class="stage-caption" hidden aria-live="polite"><strong></strong><p></p></div>
      ${w.diagram?`<div class="diagram-tools"><button type="button" data-diagram class="plain" aria-pressed="false">${icon('grid',17)}${w.diagram.name}</button><span hidden>${w.diagram.caption}</span></div>`:''}
      <div class="stage-tools"><span>${String(i+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}</span>
        <button class="plain" type="button" data-pins aria-pressed="true">${icon('pin',16)}<span>隐藏标记</span></button>
        ${fullButton('art',w.id,w.name,'沉浸看画')}
        ${traceLink('art',w.id)}
        <button class="plain" data-save="${w.id}" aria-pressed="false">${icon('bookmark',17)}<span>收藏</span></button>
      </div>
    </div>
    <div class="label-text">
      ${objectLabel(w)}
      <p>${w.history}</p><p>${w.analysis}</p>
      <h4>${icon('magnify',18)} 局部观察</h4>
      <div class="detail-list">${w.details.map(([name,x,y,detail],n)=>`<div>
        <button type="button" data-look="${n}" data-x="${x}" data-y="${y}" aria-expanded="false" aria-controls="${w.id}-${n}">
          <span>${n+1}</span>${name}${icon('plus',17)}${icon('minus',17)}
        </button><p id="${w.id}-${n}" hidden>${detail}</p>
      </div>`).join('')}</div>
    </div>
  </article>`
}

function works(p) {
  return `<section class="wrap chapter works" id="works">
    <div class="section-row">${sectionTitle('作品细读','The Collection')}
      <p>选一件作品，点击编号观察细节。</p></div>
    ${p.works.length>1?`<nav class="work-tabs" aria-label="本厅作品">${p.works.map((w,i)=>`<a href="#work-${w.id}" data-work-tab="${w.id}" ${i===0?'aria-current="true"':''}>${painting(w.id,'',{small:true})}<span>${w.name}</span></a>`).join('')}</nav>`:''}
    <div class="work-body">${p.works.map((w,i)=>workView(w,i,p.works.length)).join('')}</div>
    ${across(p)}
    ${p.visits?`<aside class="beyond">
      <h3>馆外细读</h3><p>以下链接在馆方网站打开，需要联网。图像未收入本馆的离线展品与描摹室。</p>
      <ul>${p.visits.map(([title,hint,place,url])=>`<li><h4>${external(url,title)}</h4><small>${place}</small><p>${hint}</p></li>`).join('')}</ul>
    </aside>`:''}
  </section>`
}

function comparison(p) {
  const {left,right,intro,note,answer,title,labels} = p.pairing
  return `<section class="wrap compare chapter" id="compare">
    <div>
      ${sectionTitle(title,'Compare')}
      <p>${intro}</p>
      <details class="guide-note"><summary>${icon('eye',18)}看看 Graphtea 的发现 ${icon('down',17)}</summary><p>${answer}</p></details>
    </div>
    <figure><div class="reveal">${[right,left].map(id=>painting(id,p.works.find(w=>w.id===id).alt)).join('')}
      <div class="handle">${icon('swap',19)}</div><input type="range" min="0" max="100" value="50" aria-label="调节两幅画的分界位置">
      <span>${labels[0]}</span><span>${labels[1]}</span>
    </div><figcaption>${note}</figcaption></figure>
  </section>`
}

function guide(p) {
  return `<section class="wrap chapter couture" id="guide">
    <div class="costume-heading">
      ${sectionTitle('时代造型','Graphtea')}
      <div class="choices" role="group" aria-label="选择造型版本">
        <button type="button" data-costume="story" aria-pressed="true">旅行造型</button>
        <button type="button" data-costume="study" aria-pressed="false">画法研究</button>
      </div>
    </div>
    ${[p.look,p.guide].map((g,i)=>{
      const id=p.id+(i?'':'-story')
      return `<figure data-edition="${i?'study':'story'}" ${i?'hidden':''}>
        ${portrait(p,g.alt,false,false,!!i)}${fullButton('guide',id,g.name,'放大造型')}</figure>
        <div class="costume" data-edition="${i?'study':'story'}" ${i?'hidden':''}>
          <h3>${g.name}</h3>
          <p>${g.idea}</p>
          <dl><dt>服饰</dt><dd>${g.outfit}</dd><dt>材质</dt><dd>${g.material}</dd><dt>色彩</dt><dd>${g.color}</dd></dl>
          ${swatches(g.palette)}
          <div class="actions">${traceLink('guide',id,'room','描摹造型')}<a class="plain" href="wardrobe.html#look-${p.id}${i?'-study':''}">去时代衣橱对比 ${icon('arrow',18)}</a></div>
          <p class="fine">向导插画 · 融合时代风格与幻想元素。</p>
        </div>`
    }).join('')}
  </section>`
}

function questions(p) {
  return `<section class="chapter reflection" id="reflection">
    <div class="wrap">
      ${sectionTitle('带着问题离开','Looking Back')}
      <div class="reflection-cols">
        <div class="quizzes">${p.quiz.map(([question,choices,correct,feedback],i)=>`<fieldset data-correct="${correct}"><legend>${question}</legend>
        ${choices.map((choice,n)=>`<label><input type="radio" value="${n}" name="quiz-${p.id}-${i}">${choice}</label>`).join('')}
        <p class="feedback" role="status" hidden><strong></strong> ${feedback}</p>
        </fieldset>`).join('')}</div>
        <div class="notebook">
          <label for="note">${icon('quill',24)}我的观察</label>
          <p>${p.reflection}</p>
          <textarea maxlength="2000" rows="5" id="note" placeholder="写下一处让你停留的细节……"></textarea>
          <div class="note-actions"><span role="status" id="note-state">只保存在当前浏览器</span><a class="plain" href="journal.html">打开手册 ${icon('arrow',16)}</a></div>
        </div>
      </div>
    </div>
  </section>`
}

function ending(p){
  const idx=periods.indexOf(periods.find(q=>q.id===p.id))
  const next=periods[idx+1]
  const prev=periods[idx-1]
  return `<section class="wrap chapter echo" id="echo">
    ${flourish()}
    <h2>时代回响</h2>
    <p>${p.echo}</p>
    <button class="filled" type="button" data-complete="${p.id}" aria-pressed="false">${icon('check',20)}<span>完成本厅巡礼</span></button>
    <details class="bibliography"><summary>参考资料与延伸阅读 ${icon('down',17)}</summary>
      <ul>${p.sources.map(([title,url])=>`<li>${external(url,title)}</li>`).join('')}</ul>
      <a href="sources.html#era-${p.id}">查阅每件展品的记录与图片来源</a>
    </details>
  </section>
  <nav class="turn wrap" aria-label="相邻展厅">
    <a href="${prev?route(prev.id):'timeline.html'}">${icon('back')} ${prev?prev.id+' '+prev.name:'时间长河'}</a>
    <a href="${next?route(next.id):'journal.html'}">${next?(volumeFor(p.id)!==volumeFor(next.id)?volumeFor(next.id).label+' · ':'')+next.id+' '+next.name:'回到巡礼手册'} ${icon('arrow')}</a>
  </nav>`
}

export function roomPage(p){
  const sections = [['opening','序章'],['history','时代背景'],['works','作品细读'],...(p.pairing?[['compare','并置比较']]:[]),['lab','互动实验'],['studies','描摹练习'],['guide','时代造型'],['reflection','我的观察'],['echo','时代回响']]
  return page({area:'gallery',title:p.name+' · '+p.title,description:p.prologue,period:p,styles:['room','lab'], scripts:[...labScripts(p.id),'room'],
    body:`${roomIntro(p)}
      <nav aria-label="本厅导览" class="chapters"><div class="wrap">
        ${sections.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}
      </div></nav>
      <section class="wrap chapter history" id="history">
        ${sectionTitle('时代背景','In Context')}
        <div class="context">${p.context.map(([heading,text])=>`<article><h3>${heading}</h3><p>${text}</p></article>`).join('')}</div>
        <aside class="talk">${portrait(p,'',true)}<p><em lang="en">Graphtea</em>${p.thesis}</p></aside>
      </section>
      ${works(p)}
      ${p.pairing?comparison(p):''}
      <section class="chapter studio" id="lab"><div class="wrap">
        ${sectionTitle('互动实验','Atelier') }
        ${lab(p)}
        ${practice(p)}
      </div></section>
      ${guide(p)}
      ${questions(p)}
      ${ending(p)}`})
}
