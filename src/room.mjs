import {recordPanel} from './fifth/record.mjs'
import {say,english,localize} from './locale.mjs'
import {edition,volumeFor} from './edition.mjs'
import { icon, flourish } from './icons.mjs'
import {volumePath} from './content/volumes.mjs'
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
        <a class="plain breadcrumb" href="${volumePath('timeline',volumeFor(p.id))}#period-${p.id}">${icon('back',17)}${volumeFor(p.id).name} <span>/</span> ${say(`第 ${p.id} 厅`,`Gallery ${p.id}`)}</a>
        <h1>${p.name}${english()?'':`<em lang="en">${p.en}</em>`}</h1>
        <p class="period-date">${p.date}</p>
        <h2>${p.question}</h2><p>${p.prologue}</p>
        <a href="#history" class="filled">${say("开始导览","Begin tour")} ${icon('down',17)}</a>
      </div>
      <figure>
        <a href="#work-${p.cover}" aria-label="${say(`细读《${cover.name}》`,`Look closely at ${cover.name}`)}">${painting(p.cover,cover.alt,{eager:true})}</a>
        <figcaption><span>${say(`${cover.author}《${cover.name}》`,`${cover.author} · ${cover.name}`)}${['23','24','25','26','30','33','36'].includes(p.id)?'':say(" · 局部"," · Detail")}</span>${fullButton('art',p.cover,cover.name,say("看全图","Full image"))}</figcaption>
      </figure>
    </div>
  </section>`
}
function objectLabel(w) {
  const obj=collection[w.id]
  return `<div class="object-data">
      <h3>${w.name}</h3>
      <p>${w.author} <span>·</span> ${w.date}</p>
      <p>${w.medium} <span>·</span> ${w.place||localize(museums)[obj.archive]}</p>
      <div class="object-links">${external(obj.url, obj.number?say("馆藏 ","Collection ")+obj.number:['stonehenge','lascaux'].includes(obj.archive)?say("遗址资料","Site record"):say("馆方记录","Museum record"))}
        <a class="external" href="sources.html#source-${w.id}">${say("图源与许可","Image and licence")} ${icon('upper',14)}</a></div>
  </div>`
}
function workView(w,i,count) {
  const obj=collection[w.id]
  return `<article class="artwork" id="work-${w.id}" data-art="${w.id}">
    <div class="art-stage">
      <div class="frame" style="--ratio:${obj.width}/${obj.height};--proportion:${obj.width/obj.height}">
        ${painting(w.id,w.alt,{sizes:'(max-width: 900px) 100vw, 58vw'})}
        ${w.diagram?overlay(w.diagram):''}
        <div class="spots">${w.details.map(([name,x,y],n)=>`<button type="button" data-spot="${n}" aria-label="${n+1} ${say("查看局部","View detail")} · ${name}" style="left:${x}%;top:${y}%">${n+1}</button>`).join('')}</div>
        <button type="button" class="zoom-out" data-whole hidden>${icon('reset',16)}${say("返回全图","Full view")}</button>
      </div>
      <div class="stage-caption" hidden aria-live="polite"><strong></strong><p></p></div>
      ${w.diagram?`<div class="diagram-tools"><button type="button" data-diagram class="plain" aria-pressed="false">${icon('grid',17)}${w.diagram.name}</button><span hidden>${w.diagram.caption}</span></div>`:''}
      <div class="stage-tools"><span>${String(i+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}</span>
        <button class="plain" type="button" data-pins aria-pressed="true">${icon('pin',16)}<span>${say("隐藏标记","Hide pins")}</span></button>
        ${fullButton('art',w.id,w.name,say("沉浸看画","Enlarge"))}
        ${traceLink('art',w.id)}
        <button class="plain" data-save="${w.id}" aria-pressed="false">${icon('bookmark',17)}<span>${say("收藏","Save")}</span></button>
      </div>
    </div>
    <div class="label-text">
      ${objectLabel(w)}
      <p>${w.history}</p><p>${w.analysis}</p>
      <h4>${icon('magnify',18)} ${say("局部观察","A closer look")}</h4>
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
    <div class="section-row">${sectionTitle(say("作品细读","Works"),'The Collection')}
      <p>${say("选一件作品，点击编号观察细节。","Choose a work, then select a number to explore a detail.")}</p></div>
    ${p.works.length>1?`<nav class="work-tabs" aria-label="${say("本厅作品","Works in this gallery")}">${p.works.map((w,i)=>`<a href="#work-${w.id}" data-work-tab="${w.id}" ${i===0?'aria-current="true"':''}>${painting(w.id,'',{small:true})}<span>${w.name}</span></a>`).join('')}</nav>`:''}
    <div class="work-body">${p.works.map((w,i)=>workView(w,i,p.works.length)).join('')}</div>
    ${across(p)}
    ${p.visits?`<aside class="beyond">
      <h3>${say("馆外细读","Beyond this gallery")}</h3><p>${say("以下链接在馆方网站打开，需要联网。图像未收入本馆的离线展品与描摹室。","These links open museum websites and need an internet connection. The images are unavailable offline and in the drawing room.")}</p>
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
      <details class="guide-note"><summary>${icon('eye',18)}${say("看看 Graphtea 的发现","What Graphtea noticed")} ${icon('down',17)}</summary><p>${answer}</p></details>
    </div>
    <figure><div class="reveal">${[right,left].map(id=>painting(id,p.works.find(w=>w.id===id).alt)).join('')}
      <div class="handle">${icon('swap',19)}</div><input type="range" min="0" max="100" value="50" aria-label="${say("调节两幅画的分界位置","Move the divider between the two paintings")}">
      <span>${labels[0]}</span><span>${labels[1]}</span>
    </div><figcaption>${note}</figcaption></figure>
  </section>`
}

function guide(p) {
  return `<section class="wrap chapter couture" id="guide">
    <div class="costume-heading">
      ${sectionTitle(say("时代造型","Portraits"),'Graphtea')}
      <div class="choices" role="group" aria-label="${say("选择造型版本","Select a portrait")}">
        <button type="button" data-costume="story" aria-pressed="true">${say("旅行造型","Travel portrait")}</button>
        <button type="button" data-costume="study" aria-pressed="false">${say("画法研究","Style study")}</button>
      </div>
    </div>
    ${[p.look,p.guide].map((g,i)=>{
      const id=p.id+(i?'':'-story')
      return `<figure data-edition="${i?'study':'story'}" ${i?'hidden':''}>
        ${portrait(p,g.alt,false,false,!!i)}${fullButton('guide',id,g.name,say("放大造型","Enlarge portrait"))}</figure>
        <div class="costume" data-edition="${i?'study':'story'}" ${i?'hidden':''}>
          <h3>${g.name}</h3>
          <p>${g.idea}</p>
          <dl><dt>${say("服饰","Dress")}</dt><dd>${g.outfit}</dd><dt>${say("材质","Materials")}</dt><dd>${g.material}</dd><dt>${say("色彩","Colour")}</dt><dd>${g.color}</dd></dl>
          ${swatches(g.palette)}
          <div class="actions">${traceLink('guide',id,'room',say("描摹造型","Trace portrait"))}<a class="plain" href="wardrobe.html#look-${p.id}${i?'-study':''}">${say("去时代衣橱对比","Compare in the wardrobe")} ${icon('arrow',18)}</a></div>
          <p class="fine">${say("向导插画 · 融合时代风格与幻想元素。","An illustration of our guide blending period styles with fantasy.")}</p>
        </div>`
    }).join('')}
  </section>`
}

function questions(p) {
  return `<section class="chapter reflection" id="reflection">
    <div class="wrap">
      ${sectionTitle(say("带着问题离开","Looking back"),'Looking Back')}
      <div class="reflection-cols">
        <div class="quizzes">${p.quiz.map(([question,choices,correct,feedback],i)=>`<fieldset data-correct="${correct}"><legend>${question}</legend>
        ${choices.map((choice,n)=>`<label><input type="radio" value="${n}" name="quiz-${p.id}-${i}">${choice}</label>`).join('')}
        <p class="feedback" role="status" hidden><strong></strong> ${feedback}</p>
        </fieldset>`).join('')}</div>
        <div class="notebook">
          <label for="note">${icon('quill',24)}${say("我的观察","My notes")}</label>
          <p>${p.reflection}</p>
          <textarea maxlength="2000" rows="5" id="note" placeholder="${say("写下一处让你停留的细节……","What detail made you pause?")}"></textarea>
          <div class="note-actions"><span role="status" id="note-state">${say("只保存在当前浏览器","Saved in this browser only")}</span><a class="plain" href="journal.html">${say("打开手册","Open journal")} ${icon('arrow',16)}</a></div>
        </div>
      </div>
      ${recordPanel(p.id)}
    </div>
  </section>`
}

function ending(p){
  const {periods}=edition()
  const idx=periods.indexOf(periods.find(q=>q.id===p.id))
  const next=periods[idx+1]
  const prev=periods[idx-1]
  return `<section class="wrap chapter echo" id="echo">
    ${flourish()}
    <h2>${say("时代回响","Echoes")}</h2>
    <p>${p.echo}</p>
    <button class="filled" type="button" data-complete="${p.id}" aria-pressed="false">${icon('check',20)}<span>${say("完成本厅巡礼","Mark gallery complete")}</span></button>
    <details class="bibliography"><summary>${say("参考资料与延伸阅读","References and further reading")} ${icon('down',17)}</summary>
      <ul>${p.sources.map(([title,url])=>`<li>${external(url,title)}</li>`).join('')}</ul>
      <a href="sources.html#era-${p.id}">${say("查阅每件展品的记录与图片来源","See all object records and image credits")}</a>
    </details>
  </section>
  <nav class="turn wrap" aria-label="${say("相邻展厅","Adjacent galleries")}">
    <a href="${prev?route(prev.id):'timeline.html'}">${icon('back')} ${prev?prev.id+' '+prev.name:say("时间长河","Timeline")}</a>
    <a href="${next?route(next.id):'gallery-v5.html'}">${next?(volumeFor(p.id)!==volumeFor(next.id)?volumeFor(next.id).label+' · ':'')+next.id+' '+next.name:say("第五卷 · 当你走进作品","Volume V · Enter the work")} ${icon('arrow')}</a>
  </nav>`
}

export function roomPage(p){
  const sections = [['opening',say("序章","Introduction")],['history',say("时代背景","Context")],['works',say("作品细读","Works")],...(p.pairing?[['compare',say("并置比较","Compare")]]:[]),['lab',say("互动实验","Experiment")],['studies',say("描摹练习","Drawing")],['guide',say("时代造型","Portraits")],['reflection',say("我的观察","My notes")],['echo',say("时代回响","Echoes")]]
  return page({area:'gallery',title:p.name+' · '+p.title,description:p.prologue,period:p,styles:['room','lab'], scripts:[...labScripts(p.id),'room'],
    body:`${roomIntro(p)}
      <nav aria-label="${say("本厅导览","In this gallery")}" class="chapters"><div class="wrap">
        ${sections.map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}
      </div></nav>
      <section class="wrap chapter history" id="history">
        ${sectionTitle(say("时代背景","Context"),'In Context')}
        <div class="context">${p.context.map(([heading,text])=>`<article><h3>${heading}</h3><p>${text}</p></article>`).join('')}</div>
        <aside class="talk">${portrait(p,'',true)}<p><em lang="en">Graphtea</em>${p.thesis}</p></aside>
      </section>
      ${works(p)}
      ${p.pairing?comparison(p):''}
      <section class="chapter studio" id="lab"><div class="wrap">
        ${sectionTitle(say("互动实验","Experiment"),'Atelier') }
        ${lab(p)}
        ${practice(p)}
      </div></section>
      ${guide(p)}
      ${questions(p)}
      ${ending(p)}`})
}
