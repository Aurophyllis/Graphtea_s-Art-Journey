import {fifthSources} from './fifth/sections.mjs'
import {say,english,localize} from './locale.mjs'
import {edition} from './edition.mjs'
import {heading,periodSelect} from './route.mjs'
import {collection,museums,page,external,route,painting,sectionTitle,esc} from './layout.mjs'
import {icon} from './icons.mjs'
import {sheets,studies} from './drawing.mjs'

const licenses=()=>({
  'CC0':['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
  'CC BY 4.0':[say("CC BY 4.0 署名","CC BY 4.0 Attribution"),'https://creativecommons.org/licenses/by/4.0/'],
  'CC BY-SA 4.0':[say("CC BY-SA 4.0 署名 · 相同方式共享","CC BY-SA 4.0 Attribution–ShareAlike"),'https://creativecommons.org/licenses/by-sa/4.0/'],
  'No known restrictions on publication':[say("馆方未发现已知出版限制","No known restrictions on publication"),'https://www.loc.gov/rr/print/res/482_high.html'],
})

function practiceLinks(source){
  const related=localize(sheets).filter(t=>t.source===source&&t.key.startsWith('detail-'))
  if(!related.length)return ''
  return `<div class="related-studies">${related.map(t=>`<a href="trace.html?from=room#${t.key}">${icon('nib',15)}${say("练局部 · ","Draw detail · ")}${esc(t.title)}</a>`).join('')}</div>`
}

function record(p,w){
  const r=collection[w.id]
  const original=external('https://commons.wikimedia.org/wiki/File:Lascaux_012.jpg',say("JoJan 原图","JoJan’s photograph"))
  const rights=licenses()[r.rights]
  const source=r.image.includes('commons.wikimedia.org')?say("维基共享资源 · 文件页","Wikimedia Commons file"):r.archive==='loc'?say("图书馆数字图像","Library image"):say("馆藏原始图像","Collection image")
  const destination=r.archive==='stonehenge'||r.archive==='lascaux'?say("遗址资料","Site record"):say("馆方记录","Institution record")
  return `<article id="source-${w.id}">
    <a href="${route(p.id)}#work-${w.id}" aria-label="${say(`回展厅细读${esc(w.name)}`,`Return to ${esc(w.name)}`)}">${painting(w.id,'',{small:true})}</a>
    <div class="source-label">
      <h3><a href="${route(p.id)}#work-${w.id}">${esc(w.name)} ${icon('arrow',17)}</a></h3>
      ${english()&&r.original===w.name?'':'<p lang="en">'+esc(r.original)+'</p>'}
      <p>${esc(w.author)} · ${esc(w.date)} · ${esc(w.medium)}</p>
      <p>${esc(w.place||localize(museums)[r.archive])}${r.number?' · '+esc(r.number):''}</p>
      ${r.size?`<details><summary>${say("原始尺寸记录","Recorded dimensions")} ${icon('down',14)}</summary><p>${esc(r.size)}</p></details>`:''}
    </div>
    <div class="source-rights">
      <p>${rights?external(rights[1],rights[0]):say("公有领域 · Public Domain","Public domain")}</p>
      ${r.credit?`<p class="fine">${esc(localize(r.credit))}</p>`:''}
      ${r.rights==='CC BY-SA 4.0'?` <p class="fine">${say("此摄影图版缩放并转为 WebP，局部画面只用于展示和观察。调整后的图版按同一许可分享。","We resized this photograph, converted it to WebP and show details for study. Adaptations including colour studies share this licence.")}</p>`:''}
      ${r.archive==='loc'?`<p class="fine">${say("照片档案 · ","Photograph · ")}${esc(r.artist)} · ${esc(r.date)}${say("。此处记录针对图像。",". This notice covers the photograph. ")}${r.rights==='Public Domain'?external('https://www.loc.gov/rr/print/res/071_fsab.html',say("档案使用说明","Archive rights statement")):''}</p>`:''}
      ${w.id==='lascaux'?`<p class="fine">${say(`据${original}`,`After ${original}`)}${say("的衍生版本。本网站缩放、转码并在部分版面裁切展示。",". Resized, converted to WebP and cropped in some views.")}</p>`:''}
      <div>${external(r.url,destination)} ${external(r.image,source)}</div>
      ${practiceLinks(w.id)}
    </div>
  </article>`
}

function drawingPlates(p){
  const pages=localize(sheets).filter(t=>t.id===p.id&&t.key.startsWith('study-'))
  if(!pages.length)return ''
  return `<h3 class="supplements">${say("描摹补充图版","Additional drawing references")}</h3>${pages.map(t=>{
    const r=studies[t.source]
    const url='trace.html?from=room#'+t.key
    const ancient=['met548305','met557676'].includes(t.source)
    return `<article id="source-${t.source}">
      <a href="${url}" aria-label="${say(`描摹${esc(t.title)}`,`Trace ${esc(t.title)}`)}"><img width="${r.width}" height="${r.height}" src="${t.src.replace('.webp','-sm.webp')}" alt="" loading="lazy" decoding="async"></a>
      <div class="source-label">
        <h4><a href="${url}">${esc(t.title)} ${icon('nib',17)}</a></h4>
        <p lang="en">${esc(r.original)}</p>
        <p>${r.artist==='Unrecorded'?say("作者未详","Maker unknown"):esc(r.artist)} · ${ancient?say("原型年代 ","Original dated "):''}${esc(r.date)} · ${esc(r.medium)}</p>
        <p>${localize(museums)[r.archive]} · ${esc(r.number)}</p>
        <p class="plate-context">${esc(t.context)}${t.crop?say(" 练习显示局部。"," The exercise uses a detail."):''}</p>
      </div>
      <div class="source-rights">
        <p>${external(licenses()[r.rights][1],licenses()[r.rights][0])}</p>
        <p class="fine">${esc(localize(r.credit))}</p>
        <div>${external(r.url,say("馆方记录","Institution record"))} ${external(r.image,say("大都会 · 原始图像","The Met · Original image"))}</div>
        ${practiceLinks(t.source)}
      </div>
    </article>`
  }).join('')}`
}

function folio(p){
  return `<section class="dossier" id="era-${p.id}">
    <div class="section-row">
      ${sectionTitle(p.id+'　'+p.name,p.en)}
      <a class="plain" href="${route(p.id)}">${say("参观本厅","Visit gallery")} ${icon('arrow',18)}</a>
    </div>
    ${p.works.map(w=>record(p,w)).join('')}
    ${drawingPlates(p)}
    <div class="references">
      <h3>${say("延伸阅读","Further reading")}</h3><ul>${p.sources.map(([label,url])=>`<li>${external(url,label)}</li>`).join('')}
      ${(p.visits||[]).map(([name,,place,url])=>`<li>${external(url,place+' · '+name+say("（馆外）"," (external)"))}</li>`).join('')}</ul>
    </div>
  </section>`
}

function colophon(){
  const {rooms}=edition()
  const fonts=[['NotoSerifSC',say("思源宋体 · Noto Serif SC","Noto Serif SC")],['eb-garamond','EB Garamond'],['pinyon-script','Pinyon Script'],['cinzel','Cinzel']]
  return `<section class="dossier colophon" id="guide-images">
    ${sectionTitle(say("向导与工坊","Guide and studio"),'Colophon')}
    <p>${say(`Graphtea 的身份与形象依据项目方提供的角色设定图。第一卷旅行造型还参考了原有海报。入口插画、${rooms.length} 幅旅行造型、${rooms.length} 幅画法研究和工坊肖像以 OpenAI ImageGen 制作、修订，并转为 WebP。它们含有幻想设计，不能据此推断历史服装和建筑的原貌。`,`Graphtea follows the project’s original character sheet. Earlier posters also informed the travel portraits in Volume I. The entrance scene, ${rooms.length} travel portraits, ${rooms.length} style studies and the studio portrait were made and revised with OpenAI ImageGen and converted to WebP. Their clothing and architecture include elements of fantasy.`)}</p>
    <p>${say("实验中的图形和光照为教学示意。作品上的金线与虚线由本馆依图版估读，提供一种观察路径，无法据此认定艺术家的原始起稿方式。描摹时的笔迹单独保存在浏览器中，导出文件只含线稿。涉及具体作品的使用请查看上方记录。","The experiments model form and light for study. Our gold and dashed lines suggest one way of looking at the images. They cannot establish how an artist first laid out a work. Your browser stores your strokes separately. Exports contain only your drawing. Check individual records above for image use.")}</p>
    <p>${say("角色参考资料与向导插画不采用本页所列的馆藏开放许可。原始参考图未随网站发布。","Collection licences do not cover the character references or guide illustrations. The original reference sheets remain private. ")}${external('https://github.com/Aurophyllis/Graphtea_s-Art-Journey/blob/main/docs/illustration-prompts.md',say("第一卷制作与替换记录","Production notes for Volume I"))}　${external('https://github.com/Aurophyllis/Graphtea_s-Art-Journey/blob/main/docs/continuations-prompts.md',say("第二至四卷插画记录","Illustration notes for Volumes II–IV"))}</p>
    <h3>${say("开源工具与字体","Open-source tools and typefaces")}</h3>
    <p>${say("描摹室使用 ","The drawing room uses ")}${external('https://github.com/steveruizok/perfect-freehand','perfect-freehand')}${say(" 1.2.3，将采样点和笔压转换成笔画轮廓。"," 1.2.3 to turn sampled points and pressure into stroke outlines. ")}<a href="assets/vendor/perfect-freehand-LICENSE.txt">${say("MIT 许可 · Stephen Ruiz Ltd","MIT licence · Stephen Ruiz Ltd")}</a></p>
    <p>${say("以下本地字体使用 SIL Open Font License 1.1。中文字体经过子集化，点击字体名称可查看授权文本。","These bundled fonts use the SIL Open Font License 1.1. The Chinese typeface is a subset. Choose any name to read its licence.")}</p>
    <ul class="licenses">${fonts.map(([file,name])=>`<li><a href="assets/fonts/${file}-OFL.txt">${name}</a></li>`).join('')}</ul>
  </section>`
}

export function sourcesPage(){
  const {rooms,works}=edition()
  return page({area:'sources',title:say("图源与参考","Sources and credits"),styles:['halls','sources'],scripts:['sources'],
    body:heading(say("图源与参考","Sources and credits"),'Sources',`${say(`前四卷收录 ${works.length} 件展品的图像，另有 ${Object.keys(studies).length} 张描摹补充图版。作品名为中文导览用译名，可按原名、编号和文件页核对。`,`The first four volumes hold images of ${works.length} works and sites plus ${Object.keys(studies).length} additional drawing references. Check the catalogue titles, accession numbers and linked files for each edition.`)}`)+`
      <aside class="source-note"><div class="wrap">
        <p>${say("年代为教学分段，允许相互交叠。图像说明依据馆方记录与考古资料。观察问题、局部标记、服饰解读与跨时代比较由本馆编写，供你检验和质疑。","Our dates are approximate and periods overlap. Captions draw on collection records and archaeological sources. Questions, detail pins, costume readings and comparisons are our own proposals. Test them against the works.")}</p>
        <p>${say("描摹图版依练习主题归入展厅。建筑可能由后世画家、摄影师记录，图版年代与建筑年代有别。部分纹样取自同时代的其他地区或艺术流派，便于对照。","Drawing references follow the subject of each exercise. A building may appear in a much later photograph or painting. Some patterns come from other regions or movements of the same period for comparison.")}</p>
        <p>${say("馆藏图像与作品本身分开标注。开放图像可查","Images and the objects they show have separate credits. See the open access policies of ")}${external('https://www.metmuseum.org/hubs/open-access',say("大都会艺术博物馆","The Met"))}${say('和',' and ')}${external('https://www.clevelandart.org/open-access',say("克利夫兰艺术博物馆","the Cleveland Museum of Art"))}${say("的开放说明。维基共享资源的图片按文件页标注，许可可能与机构官网另行提供的版本不同。本站缩放、转码为 WebP，并在封面等处展示局部。",". Wikimedia Commons licences follow the file page and may differ from other versions supplied by museums. Images are resized, converted to WebP and sometimes shown in detail.")}</p>
        <a class="plain" href="#v5-sources">${say("第五卷图版和研究资料","Volume V plates and references")} ↓</a>　<a class="plain" href="#guide-images">${say("查看向导插画、笔刷与字体","Guide illustrations, brush and fonts")} ${icon('down',17)}</a>
      </div></aside>
      <nav class="source-nav" aria-label="${say("查阅来源","Browse sources")}"><div class="wrap">
        ${periodSelect('source-jump',say("查阅展厅","Gallery"))}
        <a class="plain" href="#top">${say("回到页首","Back to top")} ${icon('up',16)}</a>
      </div></nav>
      <div class="wrap">${rooms.map(folio).join('')}${fifthSources()}${colophon()}</div>`})
}
