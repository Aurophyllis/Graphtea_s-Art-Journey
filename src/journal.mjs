import {topics as fifthTopics,volumeV,studyImage} from './fifth/data.mjs'
import {say} from './locale.mjs'
import {edition} from './edition.mjs'
import {icon} from './icons.mjs'
import {page,sectionTitle,progress,route,painting,fullButton,traceLink,jsonData,esc} from './layout.mjs'
import {models} from './drawing.mjs'
import {heading} from './route.mjs'
import {volumeName,volumeRooms} from './content/volumes.mjs'

function ledger(){
  const rooms=[...edition().rooms,...fifthTopics()],volumes=[...edition().volumes,volumeV()]
  return `<section class="ledger">
    <div class="wrap">
      <div class="section-row">${sectionTitle(say("参观足迹","Your visits"),'Visits')}
        <a class="filled" data-resume href="gallery-01.html">${icon('star',19)}<span>${say("开启巡礼","Start exploring")}</span>${icon('arrow',18)}</a>
      </div>
      ${volumes.map(v=>`<section class="volume-ledger" id="volume-${v.id}">
      <div><h3>${volumeName(v)}</h3>${progress(v)}</div>
      <ol aria-label="${say(`${v.label}各厅完成情况`,`${v.label} gallery progress`)}">${volumeRooms(v,rooms).map(p=>`<li>
        <a href="${route(p.id)}" data-state="${p.id}" title="${p.name}"><span>${p.id}${icon('check',16)}</span>${p.name}<small data-status></small></a>
      </li>`).join('')}</ol>
      </section>`).join('')}
      <p class="fine" id="report" role="status"></p>
    </div>
  </section>`
}

function drawingShelf(){
  return `<section class="wrap journal-part" id="drawings">
    <div class="section-row">${sectionTitle(say("我的线稿","My sketches"),'Sketchbook')}
      <a class="plain" href="trace.html?from=journal#guide-atelier">${icon('nib',17)}${say("打开描摹室","Open drawing room")}</a>
    </div>
    <p class="fine" id="drawing-state" role="status">${say("正在翻看本机练习……","Looking for sketches on this device…")}</p>
    <div class="shelf" id="sketches"></div>
  </section>`
}

function favourites(){
  const {works}=edition()
  return `<section class="wrap journal-part" id="favourites">
    <div class="section-row">${sectionTitle(say("收藏的作品与专题","Saved works and studies"),'Collection')}
      <a class="plain" href="gallery.html">${say("回看展厅","Browse galleries")} ${icon('arrow',16)}</a>
    </div>
    <p class="fine" id="empty-saved">${say("在作品或专题页点「收藏」，想再看一眼的内容就会留在这里。","Select Save on a work or a study to keep it here.")}</p>
    <div class="shelf">
      ${works.map(w=>`<article data-favourite="${w.id}" hidden>
        <figure>
          <a href="${route(w.period)}#work-${w.id}">${painting(w.id,w.alt,{small:true})}</a>
          ${fullButton('art',w.id,w.name)}
        </figure>
        <h3><a href="${route(w.period)}#work-${w.id}">${w.name}</a></h3>
        <p class="fine">${w.author}</p>
        <div class="actions">${traceLink('art',w.id,'journal')}
          <button type="button" class="plain" data-save="${w.id}" aria-pressed="true" title="${say("从收藏移除","Remove from saved works")}">${icon('bookmark',17)}<span>${say("已收藏","Saved")}</span></button>
        </div>
      </article>`).join('')}
      ${fifthTopics().map(a=>`<article data-favourite="topic-${a.id}" hidden>
        <figure><a href="${route(a.id)}"><img loading="lazy" src="${studyImage(a)}" alt="${esc(a.name)}"></a></figure>
        <h3><a href="${route(a.id)}">${a.id} · ${a.name}</a></h3>
        <p class="fine">${a.question}</p>
        <div class="actions"><a href="${route(a.id)}#lab" class="plain">${say('回到实验','Experiment')}</a>
         <button type="button" class="plain" data-save="topic-${a.id}" aria-pressed="true">${icon('bookmark',17)}<span>${say("已收藏","Saved")}</span></button>
        </div>
      </article>`).join('')}
    </div>
  </section>`
}

function observations(){
  const {rooms}=edition()
  return `<section class="wrap journal-part" id="observations">
    <div class="section-row">${sectionTitle(say("我的观察","My notes"),'Notes')}
      <button class="plain" id="export-notes" type="button" disabled>${icon('download',18)}${say("导出笔记","Export notes")}</button>
    </div>
    <p class="fine" id="empty-notes">${say("在展厅的「我的观察」里留下一句感想，就能在这里把不同时代的发现连起来。","Leave a thought in My notes in any gallery. Return here to connect what you found across periods.")}</p>
    <div class="entries">
      ${[...rooms,...fifthTopics()].map(p=>`<article class="entry" data-note="${p.id}" data-label="${esc(p.name)}" hidden>
        <div><h3>${p.id}　${p.name}</h3><a href="${route(p.id)}#reflection" class="plain">${say("回厅编辑","Edit in gallery")} ${icon('upper',16)}</a></div>
        <div><p class="fine">${p.reflection}</p><p class="note"></p></div>
      </article>`).join('')}
    </div>
  </section>`
}

export function journalPage(){
  const {rooms}=edition()
  const choices=rooms.map(p=>p.quiz.map(q=>q[2]))
  return page({area:'journal',title:say("巡礼手册","Journal"),styles:['halls','journal'],scripts:['vendor/perfect-freehand','sketchbook','journal'],
    body:heading(say("巡礼手册","Journal"),'Journal',say("记录保存在当前浏览器和地址下。清除网站数据前，请导出想保留的笔记和线稿。","Your journal stays in this browser at this address. Export any notes and drawings you want to keep before clearing site data."),progress())+`
      <nav class="wrap journal-nav" aria-label="${say("手册章节","Journal sections")}">
        <a class="plain" href="aesthetics.html">${icon('star',17)}${say("我的审美史","My history of looking")}</a>
        <a class="plain" href="flowers.html#notes">${say("我的花笺","Flower journal")}</a>
        <a class="plain" href="#drawings">${icon('nib',17)}${say("我的线稿","My sketches")}</a>
        <a class="plain" href="#favourites">${icon('bookmark',17)}${say("收藏的作品与专题","Saved works and studies")}</a>
        <a class="plain" href="#observations">${icon('quill',17)}${say("我的观察","My notes")}</a>
      </nav>
      ${ledger()}${drawingShelf()}${favourites()}${observations()}
      ${jsonData('keys',[...choices,...fifthTopics().map(()=>[])])}
      ${jsonData('drawing-index',models().map(({key,title,era})=>({key,title,era})))}
    `})
}
