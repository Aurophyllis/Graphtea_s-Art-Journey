import {heading,periodSelect} from './route.mjs'
import {collection,museums,page,external,route,painting,sectionTitle,esc} from './layout.mjs'
import {icon} from './icons.mjs'
import {rooms,works} from './content/index.mjs'
import {sheets,studies} from './drawing.mjs'

const licenses={
  'CC0':['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],
  'CC BY 4.0':['CC BY 4.0 署名','https://creativecommons.org/licenses/by/4.0/'],
  'CC BY-SA 4.0':['CC BY-SA 4.0 署名 · 相同方式共享','https://creativecommons.org/licenses/by-sa/4.0/'],
  'No known restrictions on publication':['馆方未发现已知出版限制','https://www.loc.gov/rr/print/res/482_high.html'],
}

function practiceLinks(source){
  const related=sheets.filter(t=>t.source===source&&t.key.startsWith('detail-'))
  if(!related.length)return ''
  return `<div class="related-studies">${related.map(t=>`<a href="trace.html?from=room#${t.key}">${icon('nib',15)}练局部 · ${esc(t.title)}</a>`).join('')}</div>`
}

function record(p,w){
  const r=collection[w.id]
  const rights=licenses[r.rights]
  const source=r.image.includes('commons.wikimedia.org')?'维基共享资源 · 文件页':r.archive==='loc'?'图书馆数字图像':'馆藏原始图像'
  const destination=r.archive==='stonehenge'||r.archive==='lascaux'?'遗址资料':'馆方记录'
  return `<article id="source-${w.id}">
    <a href="${route(p.id)}#work-${w.id}" aria-label="回展厅细读${esc(w.name)}">${painting(w.id,'',{small:true})}</a>
    <div class="source-label">
      <h3><a href="${route(p.id)}#work-${w.id}">${esc(w.name)} ${icon('arrow',17)}</a></h3>
      <p lang="en">${esc(r.original)}</p>
      <p>${esc(w.author)} · ${esc(w.date)} · ${esc(w.medium)}</p>
      <p>${esc(w.place||museums[r.archive])}${r.number?' · '+esc(r.number):''}</p>
      ${r.size?`<details><summary>原始尺寸记录 ${icon('down',14)}</summary><p>${esc(r.size)}</p></details>`:''}
    </div>
    <div class="source-rights">
      <p>${rights?external(rights[1],rights[0]):'公有领域 · Public Domain'}</p>
      ${r.credit?`<p class="fine">${esc(r.credit)}</p>`:''}
      ${r.rights==='CC BY-SA 4.0'?' <p class="fine">此摄影图版缩放并转为 WebP，局部画面只用于展示和观察。调整后的图版按同一许可分享。</p>':''}
      ${r.archive==='loc'?`<p class="fine">照片档案 · ${esc(r.artist)} · ${esc(r.date)}。此处记录针对图像。${r.rights==='Public Domain'?external('https://www.loc.gov/rr/print/res/071_fsab.html','档案使用说明'):''}</p>`:''}
      ${w.id==='lascaux'?`<p class="fine">据${external('https://commons.wikimedia.org/wiki/File:Lascaux_012.jpg','JoJan 原图')}的衍生版本。本网站缩放、转码并在部分版面裁切展示。</p>`:''}
      <div>${external(r.url,destination)} ${external(r.image,source)}</div>
      ${practiceLinks(w.id)}
    </div>
  </article>`
}

function drawingPlates(p){
  const pages=sheets.filter(t=>t.id===p.id&&t.key.startsWith('study-'))
  if(!pages.length)return ''
  return `<h3 class="supplements">描摹补充图版</h3>${pages.map(t=>{
    const r=studies[t.source]
    const url='trace.html?from=room#'+t.key
    const ancient=['met548305','met557676'].includes(t.source)
    return `<article id="source-${t.source}">
      <a href="${url}" aria-label="描摹${esc(t.title)}"><img width="${r.width}" height="${r.height}" src="${t.src.replace('.webp','-sm.webp')}" alt="" loading="lazy" decoding="async"></a>
      <div class="source-label">
        <h4><a href="${url}">${esc(t.title)} ${icon('nib',17)}</a></h4>
        <p lang="en">${esc(r.original)}</p>
        <p>${r.artist==='Unrecorded'?'作者未详':esc(r.artist)} · ${ancient?'原型年代 ':''}${esc(r.date)} · ${esc(r.medium)}</p>
        <p>${museums[r.archive]} · ${esc(r.number)}</p>
        <p class="plate-context">${esc(t.context)}${t.crop?' 练习显示局部。':''}</p>
      </div>
      <div class="source-rights">
        <p>${external(licenses[r.rights][1],licenses[r.rights][0])}</p>
        <p class="fine">${esc(r.credit)}</p>
        <div>${external(r.url,'馆方记录')} ${external(r.image,'大都会 · 原始图像')}</div>
        ${practiceLinks(t.source)}
      </div>
    </article>`
  }).join('')}`
}

function folio(p){
  return `<section class="dossier" id="era-${p.id}">
    <div class="section-row">
      ${sectionTitle(p.id+'　'+p.name,p.en)}
      <a class="plain" href="${route(p.id)}">参观本厅 ${icon('arrow',18)}</a>
    </div>
    ${p.works.map(w=>record(p,w)).join('')}
    ${drawingPlates(p)}
    <div class="references">
      <h3>延伸阅读</h3><ul>${p.sources.map(([label,url])=>`<li>${external(url,label)}</li>`).join('')}
      ${(p.visits||[]).map(([name,,place,url])=>`<li>${external(url,place+' · '+name+'（馆外）')}</li>`).join('')}</ul>
    </div>
  </section>`
}

function colophon(){
  const fonts=[['NotoSerifSC','思源宋体 · Noto Serif SC'],['eb-garamond','EB Garamond'],['pinyon-script','Pinyon Script'],['cinzel','Cinzel']]
  return `<section class="dossier colophon" id="guide-images">
    ${sectionTitle('向导与工坊','Colophon')}
    <p>Graphtea 的身份与形象依据项目方提供的角色设定图。第一卷旅行造型还参考了原有海报。入口插画、${rooms.length} 幅旅行造型、${rooms.length} 幅画法研究和工坊肖像以 OpenAI ImageGen 制作、修订，并转为 WebP。它们含有幻想设计，不能据此推断历史服装和建筑的原貌。</p>
    <p>实验中的图形和光照为教学示意。作品上的金线与虚线由本馆依图版估读，提供一种观察路径，无法据此认定艺术家的原始起稿方式。描摹时的笔迹单独保存在浏览器中，导出文件只含线稿。涉及具体作品的使用请查看上方记录。</p>
    <p>角色参考资料与向导插画不采用本页所列的馆藏开放许可。原始参考图未随网站发布。${external('https://github.com/Aurophyllis/Graphtea_s-Art-Journey/blob/main/docs/illustration-prompts.md','第一卷制作与替换记录')}　${external('https://github.com/Aurophyllis/Graphtea_s-Art-Journey/blob/main/docs/continuations-prompts.md','第二至四卷插画记录')}</p>
    <h3>开源工具与字体</h3>
    <p>描摹室使用 ${external('https://github.com/steveruizok/perfect-freehand','perfect-freehand')} 1.2.3，将采样点和笔压转换成笔画轮廓。<a href="assets/vendor/perfect-freehand-LICENSE.txt">MIT 许可 · Stephen Ruiz Ltd</a></p>
    <p>以下本地字体使用 SIL Open Font License 1.1。中文字体经过子集化，点击字体名称可查看授权文本。</p>
    <ul class="licenses">${fonts.map(([file,name])=>`<li><a href="assets/fonts/${file}-OFL.txt">${name}</a></li>`).join('')}</ul>
  </section>`
}

export function sourcesPage(){
  return page({area:'sources',title:'图源与参考',styles:['halls','sources'],scripts:['sources'],
    body:heading('图源与参考','Sources',`全馆收录 ${works.length} 件展品的图像，另有 ${Object.keys(studies).length} 张描摹补充图版。作品名为中文导览用译名，可按原名、编号和文件页核对。`)+`
      <aside class="source-note"><div class="wrap">
        <p>年代为教学分段，允许相互交叠。图像说明依据馆方记录与考古资料。观察问题、局部标记、服饰解读与跨时代比较由本馆编写，供你检验和质疑。</p>
        <p>描摹图版依练习主题归入展厅。建筑可能由后世画家、摄影师记录，图版年代与建筑年代有别。部分纹样取自同时代的其他地区或艺术流派，便于对照。</p>
        <p>馆藏图像与作品本身分开标注。开放图像可查${external('https://www.metmuseum.org/hubs/open-access','大都会艺术博物馆')}和${external('https://www.clevelandart.org/open-access','克利夫兰艺术博物馆')}的开放说明。维基共享资源的图片按文件页标注，许可可能与机构官网另行提供的版本不同。本站缩放、转码为 WebP，并在封面等处展示局部。</p>
        <a class="plain" href="#guide-images">查看向导插画、笔刷与字体 ${icon('down',17)}</a>
      </div></aside>
      <nav class="source-nav" aria-label="查阅来源"><div class="wrap">
        ${periodSelect('source-jump','查阅展厅')}
        <a class="plain" href="#top">回到页首 ${icon('up',16)}</a>
      </div></nav>
      <div class="wrap">${rooms.map(folio).join('')}${colophon()}</div>`})
}
