import {icon} from './icons.mjs'
import {rooms,works} from './content/index.mjs'
import {page,sectionTitle,progress,route,painting,fullButton,traceLink,jsonData,esc} from './layout.mjs'
import {models} from './drawing.mjs'
import {heading} from './route.mjs'
import {volumes,volumeName,volumeRooms} from './content/volumes.mjs'

function ledger(){
  return `<section class="ledger">
    <div class="wrap">
      <div class="section-row">${sectionTitle('参观足迹','Visits')}
        <a class="filled" data-resume href="gallery-01.html">${icon('star',19)}<span>开启巡礼</span>${icon('arrow',18)}</a>
      </div>
      ${volumes.map(v=>`<section class="volume-ledger" id="volume-${v.id}">
      <div><h3>${volumeName(v)}</h3>${progress(v)}</div>
      <ol aria-label="${v.label}各厅完成情况">${volumeRooms(v,rooms).map(p=>`<li>
        <a href="${route(p.id)}" data-state="${p.id}" title="${p.name}"><span>${p.id}${icon('check',16)}</span>${p.name}<small data-status></small></a>
      </li>`).join('')}</ol>
      </section>`).join('')}
      <p class="fine" id="report" role="status"></p>
    </div>
  </section>`
}

function drawingShelf(){
  return `<section class="wrap journal-part" id="drawings">
    <div class="section-row">${sectionTitle('我的线稿','Sketchbook')}
      <a class="plain" href="trace.html?from=journal#guide-atelier">${icon('nib',17)}打开描摹室</a>
    </div>
    <p class="fine" id="drawing-state" role="status">正在翻看本机练习……</p>
    <div class="shelf" id="sketches"></div>
  </section>`
}

function favourites(){
  return `<section class="wrap journal-part" id="favourites">
    <div class="section-row">${sectionTitle('收藏的作品','Collection')}
      <a class="plain" href="gallery.html">回看展厅 ${icon('arrow',16)}</a>
    </div>
    <p class="fine" id="empty-saved">在作品下方点「收藏」，想再看一眼的画就会留在这里。</p>
    <div class="shelf">
      ${works.map(w=>`<article data-favourite="${w.id}" hidden>
        <figure>
          <a href="${route(w.period)}#work-${w.id}">${painting(w.id,w.alt,{small:true})}</a>
          ${fullButton('art',w.id,w.name)}
        </figure>
        <h3><a href="${route(w.period)}#work-${w.id}">${w.name}</a></h3>
        <p class="fine">${w.author}</p>
        <div class="actions">${traceLink('art',w.id,'journal')}
          <button type="button" class="plain" data-save="${w.id}" aria-pressed="true" title="从收藏移除">${icon('bookmark',17)}<span>已收藏</span></button>
        </div>
      </article>`).join('')}
    </div>
  </section>`
}

function observations(){
  return `<section class="wrap journal-part" id="observations">
    <div class="section-row">${sectionTitle('我的观察','Notes')}
      <button class="plain" id="export-notes" type="button" disabled>${icon('download',18)}导出笔记</button>
    </div>
    <p class="fine" id="empty-notes">在展厅的「我的观察」里留下一句感想，就能在这里把不同时代的发现连起来。</p>
    <div class="entries">
      ${rooms.map(p=>`<article class="entry" data-note="${p.id}" data-label="${esc(p.name)}" hidden>
        <div><h3>${p.id}　${p.name}</h3><a href="${route(p.id)}#reflection" class="plain">回厅编辑 ${icon('upper',16)}</a></div>
        <div><p class="fine">${p.reflection}</p><p class="note"></p></div>
      </article>`).join('')}
    </div>
  </section>`
}

export function journalPage(){
  const choices=rooms.map(p=>p.quiz.map(q=>q[2]))
  return page({area:'journal',title:'巡礼手册',styles:['halls','journal'],scripts:['vendor/perfect-freehand','sketchbook','journal'],
    body:heading('巡礼手册','Journal','记录保存在当前浏览器和地址下。清除网站数据前，请导出想保留的笔记和线稿。',progress())+`
      <nav class="wrap journal-nav" aria-label="手册章节">
        <a class="plain" href="#drawings">${icon('nib',17)}我的线稿</a>
        <a class="plain" href="#favourites">${icon('bookmark',17)}收藏的作品</a>
        <a class="plain" href="#observations">${icon('quill',17)}我的观察</a>
      </nav>
      ${ledger()}${drawingShelf()}${favourites()}${observations()}
      ${jsonData('keys',choices)}
      ${jsonData('drawing-index',models().map(({key,title,era})=>({key,title,era})))}
    `})
}
