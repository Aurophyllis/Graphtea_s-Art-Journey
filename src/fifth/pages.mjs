import {say as t,english} from '../locale.mjs'
import {edition} from '../edition.mjs'
import {page,progress,volumeNav,languageLink,fullButton,external,route,esc,jsonData} from '../layout.mjs'
import {icon} from '../icons.mjs'
import {topics,volumeV,families,select,art,plates,author,medium,year,museum,fifthImage,printType,studyImage as picFor} from './data.mjs'
import {works as flowers} from './flowers.mjs'
import {outfits} from './looks.mjs'
import {recordPanel,senses} from './record.mjs'
import {looking} from './looking.mjs'
import {experiment} from './workshop.mjs'

const image=(key,alt='',small=true,extra='')=>`<img src="${fifthImage(key,small)}" alt="${esc(alt)}" ${small?'loading="lazy"':'fetchpriority="high"'} decoding="async" ${extra}>`
const tag=()=>`<span class="v5-eyebrow">${icon('spark',16)} ${t('第五卷　·　七条线索','Volume V　·　Seven paths')}</span>`
const trLink=k=>`<a class="plain" href="trace.html?from=room#fifth-${k}">${icon('nib',16)}${t('描摹','Trace')}</a>`
const printLabel=a=>({detail:t('作品局部','Detail'),portrait:t('导览插画','Guide illustration'),model:t('实验示意','Teaching model')})[printType(a)]
function frontispiece(a,o){
 const type=printType(a)
 const key=a.id==='63'?'redon':a.cover
 const caption=type==='model'?a.name:type==='portrait'?o.name:a.id==='41'?a.example:select(art[key][1])
 const alt=type==='model'?a.exercise:type==='portrait'?o.alt:a.id==='41'?t('橘色壁纸上的浅色花朵与细茎。','Pale flowers on orange wallpaper.'):select(art[key][2])
 return `<figure class="art-${type}"><img src="${picFor(a,false)}" alt="${esc(alt)}" fetchpriority="high"><figcaption>${printLabel(a)} · ${esc(caption)}</figcaption></figure>`
}
const stops=()=>topics()
function exhibitImage(a,key){
 const [,name,alt]=art[key],label=select(name)
 return `<figure class="object">${image(key,select(alt),false)}${fullButton('fifth',key,label)}
  <figcaption><strong>${label}</strong><span>${esc(author(key))} · ${year(key)} · ${esc(medium(key))}</span>
  <span>${external(plates[key].url,museum(key))} · ${plates[key].number} · CC0</span>
  <div class="v5-cross">${trLink(key)}<a class="plain" href="sources.html#v5-${key}">${t('图源','Credits')}</a></div></figcaption>
 </figure>`
}
function related(a){
 const p=edition().periodById[a.room]
 return `<a href="${route(p.id)}" class="plain">${t('对读','Compare')} ${p.id} · ${p.name} ${icon('upper',16)}</a>`
}
function chapter(a){
 const n=Number(a.id),prev=stops()[n-38],next=stops()[n-36],o=outfits()[a.family+1],v=volumeV()
 const work=a.images.length?`<div class="v5-pieces count-${a.images.length}">${a.images.map(key=>exhibitImage(a,key)).join('')}</div>`:n===41?`<figure class="object"><img src="assets/study/met375808.webp" alt="${t('橘色壁纸上的浅色花朵与细茎。','Pale flowers and stems on orange wallpaper.')}"><figcaption>${a.example} · 1884 · The Met · 23.163.4f · CC0 <a class="plain" href="trace.html?from=room#study-met375808">${t('描摹','Trace')}</a></figcaption></figure>`:''
 const prompt=looking[n]
 const primary=work||`<aside class="v5-offsite"><span>${t('馆外细读','Look with the collection')}</span><h3>${t(prompt[0],prompt[1])}</h3><p>${t(prompt[2],prompt[3])}</p>${external(a.url2||a.url,t('前往机构查看作品或档案','Visit the collection or archive'))}</aside>`
 const flower=a.plate===null?'':`<a class="plain" href="flowers.html#${flowers[a.plate].id}">${t('蒙住展签再看 · 花与初见','Look again without a label')} →</a>`
 return page({area:'gallery',volume:v,file:route(a.id),styles:['fifth',...([56,59].includes(n)?['fifth-special']:[])],scripts:[...([56,59].includes(n)?['fifth-special']:[]),'fifth-work'],title:a.name+' · '+a.question,description:a.lead,
 body:`<article class="fifth-chapter" data-stop-id="${a.id}" style="--theme:${a.ink};--tint:${a.paper}">
 <nav class="v5-way wrap"><a href="gallery-v5.html">${t('第五卷','Volume V')}　/　${a.group}</a><a href="timeline-v5.html#period-${n}">${t('在年代中看','Locate in time')}　${a.date}</a></nav>
 <header class="study-heading"><div class="wrap"><div class="text">
 <span class="v5-eyebrow">${n}　·　${a.name}</span><h1>${a.question}</h1><p>${a.lead}</p>
 <div class="actions"><a class="filled" href="#lab">${t('动手试试','Try the experiment')} ${icon('down',16)}</a>
 <button type="button" class="plain" data-save="topic-${n}" aria-pressed="false">${icon('bookmark',18)}<span>${t('收藏','Save')}</span></button></div>
 </div>${frontispiece(a,o)}</div></header>
 <div class="v5-body wrap">
 <section class="v5-study" id="studies"><div class="v5-piece">${primary}</div>
 <div class="v5-copy"><p class="v5-eyebrow">${a.name}</p><h2>${a.example}</h2>
 <p class="v5-date">${a.date} · ${t('例作或事件','Selected work or event')}</p>
 <p>${a.context}</p><h3>${t('目光落在哪里？','Where does your eye land?')}</h3><p>${a.analysis}</p>
 <div class="v5-cross">${work||a.url2?external(a.url,t('馆藏与研究资料','Museum reference')):''}${flower}</div></div></section>
 </div>
 <section class="v5-lab" id="lab"><div class="wrap">
 <div class="lab-intro"><span class="v5-eyebrow">${t('互动实验　·　教学示意','Experiment　·　Teaching study')}</span>
 <h2>${t('轮到你了','Your turn')}</h2><p>${a.exercise}</p></div>
 ${experiment(a)}
 </div></section>
 <div class="wrap"><aside class="v5-companion">
 <a href="wardrobe-v5.html#${o.key}">${image(o.key,o.alt)}</a>
 <div><p class="v5-eyebrow">Graphtea　·　${o.name}</p><p>${o.detail}</p>
 <div class="v5-cross"><a class="plain" href="wardrobe-v5.html#${o.key}">${t('翻开这套造型','See this look')} →</a>${trLink(o.key)}${related(a)}</div></div></aside>
 <section id="reflection" class="v5-reflection"><div>
 <label for="note">${t('我的观察','My notes')}</label><h2>${a.reflection}</h2>
 <textarea id="note" rows="4" maxlength="2000" placeholder="${t('一开始我觉得……后来我发现……','At first I felt… Then I noticed…')}"></textarea>
 <span class="fine" role="status" id="note-state">${t('只保存在当前浏览器','Stored in this browser')}</span></div>${recordPanel(a.id)}</section>
 <div class="v5-finish"><button type="button" data-complete="${a.id}" class="filled" aria-pressed="false">${icon('check',18)}<span>${t('完成本厅巡礼','Mark gallery complete')}</span></button>${progress(v)}</div>
 <nav class="v5-turn"><a href="${prev?route(prev.id):'gallery-36.html'}">← ${prev?prev.id+' '+prev.name:'36 '+edition().periodById['36'].name}</a><a href="gallery-v5.html">${t('全卷','All studies')}</a><a href="${next?route(next.id):'aesthetics.html'}">${next?next.id+' '+next.name:t('我的审美史','My history of looking')} →</a></nav>
 </div></article>`})
}
const sourceLink=a=>external(a.url2||a.url,t('出处','Source'))
function indexPage(time){
 const v=volumeV(),area=time?'timeline':'gallery',file=area+'-v5.html'
 const list=stops().sort((a,b)=>time?a.sort-b.sort:0)
 const name=time?t('同一年，另一条路','Another path through time'):t('当你走进作品','When you enter the work')
 return page({area,volume:v,file,styles:['fifth'],scripts:['fifth-index'],title:name,description:t('从镜里的行人到交给下一位访客的一朵花，三十次观看与参与。','Thirty studies of seeing and making, from a tiny reflected street to a flower you can fold.'),body:`
 <header class="v5-intro wrap ${time?'chronology':''}"><div>${tag()}<h1>${name}</h1>
 <p>${time?t('沿 30 件作品与事件穿行。日期属于具体例子，不能当作一个流派统一的生日。折返、并行和交叠也是艺术史的一部分。','Follow thirty works and events. A date belongs to an example. Movements cross paths, overlap and return.'):t('如果一件作品要等到你来才完成，你想留下什么？沿七条线索，在 30 个专题里试试自己的判断。','If a work were waiting for you to finish it, what would you leave behind? Follow seven threads through thirty hands-on studies.')}</p>
 <div class="actions"><a class="filled" href="${time?'#paths':'gallery-59.html#lab'}">${time?t('沿年代走','Follow the dates'):t('折一朵花','Fold a flower')} ${icon('arrow',18)}</a>
 <a class="plain" href="${time?'gallery-v5.html':'flowers.html'}">${time?t('按主题浏览','Browse by theme'):t('特展 · 花与初见','Flowers at First Sight')} ↗</a></div>${progress(v)}</div>
 ${time?image('irises-left',select(art['irises-left'][2]),false):image('guide',outfits()[0].alt,false)}
 </header>
 ${volumeNav(area,v)}
 <div class="wrap"><nav class="v5-paths">${[['gallery-56.html#lab',t('让线条起伏','Bend the lines')],['wardrobe-v5.html',t('第五卷衣橱','Volume V wardrobe')],[time?'gallery-v5.html':'timeline-v5.html',time?t('主题地图','Theme map'):t('年代轴','Timeline')],['aesthetics.html',t('我的审美史','My history of looking')]].map(([url,label])=>`<a class="plain" href="${url}">${label} ↗</a>`).join('')}</nav>
 <section class="v5-directory" id="paths">
 <h2>${time?t('作品与事件','Works and events'):t('三十个入口','Thirty ways in')}</h2>
 <div class="v5-filters">
 <label>${t('主题','Theme')} <select id="v5-group"><option value="">${t('全部','All')}</option>${families.map((f,i)=>`<option value="${i}">${select(f)}</option>`).join('')}</select></label>
 <label>${t('排序','Order')} <select id="v5-sort"><option value="id">${t('专题编号','Study number')}</option><option value="year" ${time?'selected':''}>${t('作品与事件年代','Example date')}</option></select></label>
 <button type="button" class="plain" id="only-saved" aria-pressed="false">${icon('bookmark',17)}${t('只看收藏','Saved only')}</button>
 <span role="status" class="fine" id="v5-count"></span>
 <button type="button" class="plain" id="download-list">${icon('download',17)}${t('导出清单','Save list')}</button></div>
 <p id="v5-empty" hidden>${t('这个范围还没有收藏。可以关闭筛选，再挑一个想回来的地方。','No saved studies here. Turn off the filter and choose one to return to.')}</p>
 <ol id="atlas-list" class="${time?'by-time':''}">${list.map(a=>`
 <li data-state="${a.id}" id="period-${a.id}" data-theme="${a.family}" data-date="${a.sort}" style="--theme:${a.ink};--tint:${a.paper}">
 <div class="line-date">${a.date}</div>
 <a class="atlas-image" href="${route(a.id)}" aria-label="${printLabel(a)} · ${esc(a.name)}"><img loading="lazy" src="${picFor(a)}" alt=""><span>${printLabel(a)}</span></a>
 <div class="atlas-copy"><p class="v5-eyebrow">${a.id}　${a.group}　<small data-status></small></p><h3><a href="${route(a.id)}">${a.name} →</a></h3>
 <p class="fine">${a.example}</p><p>${a.question}</p><div class="v5-cross"><a class="plain" href="${route(a.id)}#lab">${t('动手试试','Experiment')}</a>${sourceLink(a)}${related(a)}</div></div>
 <button class="plain" data-save="topic-${a.id}" aria-pressed="false" aria-label="${t('收藏 ','Save ')+a.name}">${icon('bookmark',19)}<span>${t('收藏','Save')}</span></button>
 </li>`).join('')}</ol>
 </section></div>`})
}
function album(){
 const looks=outfits()
 return page({area:'wardrobe',file:'wardrobe-v5.html',title:t('第五卷衣橱','Volume V wardrobe'),styles:['fifth'],scripts:['fifth-index'],body:`<div class="wrap fifth-album">
 <header>${tag()}<h1>${t('穿过七种目光','Seven ways of seeing')}</h1><p>${t('卷首与七组主题的幻想造型。看同一个轮廓怎样进入金箔、纸纤维与屏幕光。','The cover and seven interpretations for this volume. Follow a familiar silhouette into gold leaf, torn paper and screen light.')}</p>
 <div class="v5-cross"><a href="wardrobe.html" class="plain">← ${t('前四卷衣橱','Volumes I–IV')}</a><a href="gallery-v5.html" class="plain">${t('第五卷目录','Volume V')} →</a></div></header>
 <nav class="look-rail">${looks.map(o=>`<a href="#${o.key}">${image(o.key,'')}${o.name}</a>`).join('')}</nav>
 <div id="look-pair">${[1,2].map((index,i)=>`<section>
 <label>${i?t('右侧造型','Right portrait'):t('左侧造型','Left portrait')} <select data-outfit="${i}">${looks.map((o,n)=>`<option value="${o.key}" ${index===n?'selected':''}>${o.name}</option>`).join('')}</select></label>
 ${looks.map((o,n)=>`<article data-outfit-key="${o.key}" ${i?'':'id="'+o.key+'"'} ${n===index?'':'hidden'}>
 <figure>${image(o.key,o.alt,false)}${fullButton('fifth',o.key,o.name)}</figure>
 <h2>${o.name}</h2><div class="v5-swatches" aria-hidden="true">${o.palette.map(c=>`<i style="background:${c}"></i>`).join('')}</div><p>${o.detail}</p>
 <div class="v5-cross">${trLink(o.key)}<a href="${route(o.id)}" class="plain">${t('进入专题','Study')} ${o.id} →</a></div></article>`).join('')}
 </section>`).join('')}</div></div>`})
}
function showFlowers(){
 const fields=flowers.map(w=>Object.fromEntries(Object.entries(w).map(([k,v])=>[k,Array.isArray(v)&&!['start','art','trip'].includes(k)?select(v):k==='trip'?[select(v),v[2]]:v])))
 return page({area:'flowers',file:'flowers.html',workspace:true,title:t('花与初见','Flowers at First Sight'),styles:['flowers'],scripts:['keepsake','flowers'],body:`
 <header id="header"><a id="imprint" href="index.html" aria-label="Graphtea’s Art Journey"><img src="assets/emblem.svg" width="45" height="45" alt=""><span>Graphtea’s <em>Art Journey</em></span></a>
 <nav id="nav" aria-label="${t('特展','Exhibition')}"><a href="gallery-v5.html">${t('第五卷','Volume V')}</a></nav>${languageLink('flowers.html')}</header>
 <div id="no-store" hidden role="alert">${t('本机未能保存，请在离开前导出花笺。','Saving is unavailable. Export before leaving.')}</div>
 ${[...flowers.map(w=>w.id),'notes'].map(k=>`<span hidden id="${k}"></span>`).join('')}
 <div id="book"><article class="wrap"><h1>${t('花与初见','Flowers at First Sight')}</h1>${fields.map(w=>`<h2>${w.title}</h2><p>${w.name} · ${w.year}</p><p>${w.story}</p>${external(w.url,w.museum)}`).join('')}</article></div>
 <dialog id="theatre" aria-labelledby="lab-title"><h2 id="lab-title">${t('看图','View')}</h2></dialog>
 <div class="sr-only" role="status" id="live"></div>${jsonData('flower-records',fields)}`})
}
function historyPage(){
 const items=[...edition().rooms.map(r=>[r.id,r.name,'assets/art/'+r.cover+'-sm.webp',r.reflection]),...stops().map(a=>[a.id,a.name,picFor(a),a.reflection])]
 return page({area:'journal',file:'aesthetics.html',styles:['fifth'],scripts:['aesthetics'],title:t('我的审美史','My history of looking'),body:`<div class="wrap aesthetics">
 <header>${tag()}<h1>${t('我的审美史','My history of looking')}</h1>
 <p>${t('哪些光、颜色和形状，让你在不同的日子里停下来？在任一展厅记下此刻，重访时可以保留新的判断。','What makes you pause on different days? Keep a moment in any gallery. Return another day and add a different reading.')}</p>
 <div class="v5-cross"><a class="plain" href="journal.html">← ${t('巡礼手册','Journal')}</a><a class="plain" href="flowers.html#notes">${t('花笺','Flower journal')}</a><button class="outlined" id="print-life">${t('打印图文','Print')}</button><button class="filled" id="export-life">${t('导出文字','Export text')}</button></div>
 <p class="fine">${t('仅汇总你主动留下的记录，保存在当前浏览器。清除网站数据前请导出。','Only entries you choose to keep appear here. They stay in this browser. Export before clearing site data.')}</p></header>
 <div id="life-stats"></div><div id="life-empty" hidden><h2>${t('从第一次停留开始','Begin with a pause')}</h2><p>${t('先选一幅画，写一句，或选一个打动你的词。','Start with a work. Add a thought or a word that matters.')}</p><div class="v5-cross"><a href="flowers.html" class="filled">${t('去看花','Visit the flowers')}</a><a href="gallery-15.html#reflection" class="plain">${t('去看雪','See the snow')} →</a></div></div>
 <div id="life-list"></div>
 ${jsonData('life-data',{items,senses:senses(),flowers:flowers.map((w,i)=>[w.id,select(w.title),['assets/fifth/irises-right-sm.webp','assets/study/met375808-sm.webp','assets/fifth/mucha-sm.webp','assets/fifth/redon-sm.webp','assets/art/aic16568-sm.webp'][i]]),works:edition().works.map(w=>[w.id,w.name,w.period])})}
 </div>`})
}
export function fifthPages(){
 return new Map([['gallery-v5.html',indexPage(false)],['timeline-v5.html',indexPage(true)],['wardrobe-v5.html',album()],['flowers.html',showFlowers()],['aesthetics.html',historyPage()],...stops().map(a=>[route(a.id),chapter(a)])])
}
export function fifthRows(){
 const guide=fifthImage('guide',true),label=t('第五卷','Volume V')
 return [[t('当你走进作品','When you enter the work'),label,'gallery-v5.html',guide,t('分卷','Volume'),t('专题地图 互动','atlas participation')],
 [t('花与初见','Flowers at First Sight'),t('揭签前后的五次相遇','Five encounters before and after the label'),'flowers.html',fifthImage('irises-right',true),t('特展','Exhibition'),t('花笺 盲看','flower journal')],
 [t('我的审美史','My history of looking'),t('为自己保留感受','Keep your impressions'),'aesthetics.html',guide,t('手记','Journal'),'feeling'],
 ...stops().map(a=>[a.name,a.example,route(a.id),picFor(a),t('专题','Study'),[a.id,a.question,a.group,a.lead,a.exercise,label].join(' ')]),
 ...outfits().map(o=>[o.name,label,'wardrobe-v5.html#'+o.key,fifthImage(o.key,true),t('造型','Portrait'),o.alt]),
 ...Object.entries(art).map(([key,[n,name]])=>[select(name),author(key),route(n)+'#studies',fifthImage(key,true),t('作品','Work'),plates[key].original+' '+plates[key].number])]
}
