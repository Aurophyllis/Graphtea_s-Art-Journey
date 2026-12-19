'use strict'
;(()=>{
const $=sel=>document.querySelector(sel)
const $$=sel=>Array.from(document.querySelectorAll(sel))
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const works=JSON.parse($('#flower-records').textContent)
const art=Object.fromEntries(Object.entries({
  korinB:'fifth/irises-left',korinA:'fifth/irises-right',mucha:'fifth/mucha',redon:'fifth/redon',monet:'art/aic16568',morris:'study/met375808',guide:'guide/15-sm'
}).map(([k,file])=>[k,assetBase+'assets/'+file+'.webp']))
const en=isEnglish,t=say,tr=p=>typeof p==='string'?p:p[0]
const home=(page='index.html')=>page
const external=(url,label,cls='text-link')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}<span aria-hidden="true"> ↗</span></a>`
const pad=n=>String(n).padStart(2,'0')
const roman=['I','II','III','IV','V']
const ico=(name)=>{
 const icons={
  'in':'M5 12H19M12 5V19','out':'M5 12H19','full':'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
  'left':'M21 12H3M10 5L3 12L10 19','right':'M3 12H21M14 5L21 12L14 19','close':'M5 5L19 19M5 19L19 5',
  'open':'M3 5L12 7L21 5V18L12 20L3 18ZM12 7V20','mark':'M12 2V6M12 18V22M2 12H6M18 12H22M12 5A7 7 0 1 1 11.999 5',
  'save':'M12 3V16M6 10L12 16L18 10M4 17V21H20V17','fold':'M2 21V5L8 3L16 6L22 3V19L16 21L8 18ZM8 3V18M16 6V21',
  'edit':'M4 20L5 15L17 3L21 7L9 19ZM14 6L18 10M5 15L9 19','switch':'M4 8H20L16 4M20 16H4L8 20',
  'check':'M4 12L10 18L20 6','star':'M12 2C13 10 14 11 22 12C14 13 13 14 12 22C11 14 10 13 2 12C10 11 11 10 12 2Z',
  'trash':'M3 6H21M6 6L7 21H17L18 6M9 6V3H15V6M10 10V17M14 10V17',
 }
 return `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[name]}"/></svg>`
}
const iBtn=(cmd,name,label)=>`<button data-do="${cmd}" aria-label="${label}" title="${label}" class="icon-btn">${ico(name)}</button>`
const guide=()=>`<span class="avatar"><img src="${art.guide}" alt="" width="68" height="68"></span>`
const num=n=>n.toFixed(1).replace(/\.0$/,'')+'%'
const book=$('#book'),stage=$('#theatre')
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
let state=works.map(()=>({open:false,seen:false,points:[null,null],notes:['','']}))
let index=0,view='flowers',mode='detail',factor=1,anchor,frame=null
let folded=28,lab=false,registration=null,inspect=false
const tell=text=>$('#live').textContent=text
const me=()=>state[index], at=()=>Number(me().open)
const iconPin=(which)=>which?'✧':'✦'
function tab(path,label,current){return `<a href="#${path}"${current?' aria-current="page"':''}>${label}</a>`}
function header(){
 document.title=t('花与初见','Flowers at First Sight')+' · Graphtea’s Art Journey'
 $('#nav').innerHTML=tab(works[index].id,t('花与初见','Flowers'),view==='flowers')+tab('notes',t('我的花笺','Notes'),view==='notes')+'<a href="gallery-v5.html">'+t('第五卷','Vol. V')+'</a>'
}
const stored=Keepsake.flowers()
for(const [i,w] of works.entries())if(stored[w.id])state[i]=stored[w.id]
function record(i=index){
 const entry=state[i]
 entry.time=Date.now()
 if(!Keepsake.flower(works[i].id,entry))$('#no-store').hidden=false
}
function route(top=false){
 const key=location.hash.slice(1)
 const k=works.findIndex(w=>w.id===key)
 if(k>=0)index=k
 view=key==='notes'?'notes':'flowers'
 if(view==='flowers'){me().seen=true;record()}
 if(stage.open)stage.close()
 inspect=false
 resetView()
 draw(top)
}
function resetView(){
 mode=me().open?'whole':'detail'
 factor=1;anchor=null;lab=false
}
function draw(top=false){
 header()
 document.body.dataset.view=view
 if(registration){registration.disconnect();registration=null}
 if(view==='flowers'){showPlate();observe()}
 else showJournal()
 if(top){window.scrollTo(0,0);$('#view-title')?.focus({preventScroll:true})}
}
function go(where){
 if(location.hash==='#'+where)route(true)
 else location.hash=where
}
window.addEventListener('hashchange',()=>route(true))
function strip(){
 return `<nav class="sequence" aria-label="${t('五件展品','Five works')}">${works.map((w,i)=>`<a aria-current="${i===index?'true':'false'}" class="page-no" href="#${w.id}" aria-label="${t('图版 ','Plate ')+roman[i]+(state[i].open?' · '+tr(w.title):'')}"><span>${roman[i]}</span><i></i></a>`).join('')}</nav>`
}
function groupHTML(w,extra=''){
 return `<span class="composition ${extra}">${w.art.map(key=>`<img src="${art[key]}" draggable="false" alt="">`).join('')}</span>`
}
function plate(){
 const w=works[index]
 return `<div class="rail">
   <div id="window" class="stage-window" style="--shade:${['#27261f','#372926','#2a2d2c','#332528','#1b2534'][index]}">
    <button id="ground" aria-label="${esc(tr(w.alt)+' '+t('点选画中位置。键盘可按回车在中心标记，再用方向键移动。','Pick a point, or press Enter and move the mark with arrow keys.'))}">
     ${groupHTML(w)}
     <span id="aid" hidden aria-hidden="true"></span>
     <span id="cursor" hidden aria-hidden="true"></span>
    </button>
    <button class="undo-lab" data-do="original" ${lab?'':'hidden'}>${ico('switch')}${t('看原作','Original')}</button>
   </div>
   <div class="bar">
    <div class="bar-pair">
     <button data-do="detail" aria-pressed="false">${t('近看','Detail')}</button>
     <button data-do="whole" aria-pressed="false">${t('全幅','Whole')}</button>
    </div>
    <div class="bar-zoom">${iBtn('minus','out',t('缩小','Zoom out'))}<span id="zoom" aria-hidden="true"></span>${iBtn('plus','in',t('放大','Zoom in'))}</div>
    ${iBtn('theatre','full',t('沉浸观看','Enlarge view'))}
   </div>
  </div>`
}
function showPlate(){
 const w=works[index],a=me(),side=at()
 const mark=a.points[side]
 const trace=['fifth-irises-right','study-met375808','fifth-mucha','fifth-redon','art-aic16568'][index]
 const before=`<div class="cover">
  <div class="eyeline">${ico('star')}<span>${t('五件作品 · 先看，后揭签','Five works · Look before the label')}</span></div>
  <h1 tabindex="-1" id="view-title">${t('花与初见','Flowers at<br>First Sight')}</h1>
  <div class="subtitle" lang="${t('en','zh-Hans')}">${t('Flowers at First Sight','花 与 初 见')}</div>
  <div class="question"><div class="portrait">${guide()}<span>Graphtea</span></div><p>${tr(w.first)}</p></div>
  </div>`
 const after=`<div class="label">
  <div class="eyeline">${ico('star')}<span>${tr(w.theme)}</span></div>
  <h1 id="view-title" tabindex="-1">${tr(w.title)}</h1>
  <p class="maker">${tr(w.name)} · ${tr(w.year)}</p>
  <p class="medium">${tr(w.medium)}<br>${external(w.url,tr(w.museum))} · ${w.accession}</p>
  <p class="story">${tr(w.story)}</p>
  <button id="lab-button" class="outlined" data-do="lab" ${index===0?'aria-haspopup="dialog"':'aria-pressed="'+lab+'"'}>${ico(index===0?'fold':'mark')}<span>${lab?t('看原作','Original'):tr(w.lab)}</span></button>
  <p class="lab-note" id="lab-note" ${lab?'':'hidden'}>${tr(w.hint)}</p>
  <p class="second">${tr(w.prompt)}</p></div>`
 book.innerHTML=`<article id="spread" data-id="${w.id}" data-open="${a.open}">
  ${plate()}
  <div class="panel">
  <div class="sheet">
   <div class="topline"><span>${t('图版','PLATE')}  ${pad(index+1)} <i>/ 05</i></span>${strip()}</div>
   <div class="editor">
   ${a.open?after:before}
   <section class="entry">
    <div class="point-row"><label for="word">${ico('edit')}${a.open?t('再看','Second look'):t('第一眼','First glance')}</label>
     <button data-do="remove-pin" class="pin-label" ${mark?'':'hidden'}><span id="pin-info"></span>${ico('close')}</button>
     <span id="explain" ${mark?'hidden':''}>${t('点画面留一颗星，或写一句话','Mark a spot or leave a few words')}</span>
    </div>
    <textarea id="word" rows="1" maxlength="320" placeholder="${a.open?t('现在，我又注意到……','Now I notice…'):t('我最先感到……','My first feeling…')}">${esc(a.notes[side])}</textarea>
   </section>
   <div class="decisions">
   ${a.open?`<button class="primary" data-do="next">${index===4?t('翻看花笺','Read journal'):t('下一幅','Next work')} ${ico('right')}</button>
    <button class="quiet" data-do="hide">${t('回到初见','First glance')}</button>`:
    `<button class="primary" data-do="reveal">${ico('open')} ${t('翻开展签','Reveal label')}</button>
    <button class="quiet" data-do="next">${index===4?t('翻看花笺','Read journal'):t('下一幅','Next work')} ${ico('right')}</button>`}
   </div>
   ${a.open?`<div class="extra">${external('trace.html?from=flowers#'+trace,t('描摹这件作品','Trace this work'))}${external('gallery-'+[40,41,42,39,15][index]+'.html',t('走进展厅','Gallery'))}<button data-do="source" class="text-link">${t('资料与图源','Sources')}</button></div>`:
    `<p class="small">${t('可以留白。花笺保存在此浏览器，可随时导出。','Both steps are optional. Your journal stays in this browser.')}</p>`}
   </div>
  </div>
  </div>
  </article>`
 const line=$('#word')
 line.addEventListener('input',()=>{a.notes[side]=line.value;autoSize(line);record()})
 if(line.value)autoSize(line)
}
function autoSize(el){el.style.height='auto';el.style.height=Math.min(145,el.scrollHeight+2)+'px'}

function observe(){
 const windowBox=$('#window'),g=$('#ground')
 registration?.disconnect()
 registration=new ResizeObserver(layout)
 registration.observe(windowBox)
 layout()
 let grab=null,ignore=false
 g.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  ignore=false
  grab={x:e.clientX,y:e.clientY,cx:frame.cx,cy:frame.cy,id:e.pointerId}
  g.setPointerCapture(e.pointerId)
 })
 g.addEventListener('pointermove',e=>{
  if(!grab||e.pointerId!==grab.id)return
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y
  if(!ignore&&Math.hypot(dx,dy)<6)return
  ignore=true
  if(mode==='whole')return
  anchor=[grab.cx-dx/frame.w,grab.cy-dy/frame.h]
  g.classList.add('panning')
  layout()
 })
 g.addEventListener('lostpointercapture',()=>{grab=null;g.classList.remove('panning')})
 g.addEventListener('click',e=>{
  if(e.detail&&ignore)return
  const box=g.getBoundingClientRect()
  const pt=e.detail?[(e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height]:[frame.cx,frame.cy]
  if(lab&&index===4&&Math.hypot(pt[0]-.39,(pt[1]-.49)/works[index].ratio)>.136){runLab();return}
  pick(pt)
 })
 g.addEventListener('keydown',e=>{
  const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!d)return
  e.preventDefault()
  const p=me().points[at()]||[frame.cx,frame.cy]
  const step=e.shiftKey?32:9
  pick([p[0]+step*d[0]/frame.w,p[1]+step*d[1]/frame.h])
  const [x,y]=me().points[at()]
  if(x*frame.w+frame.x<14||y*frame.h+frame.y<14||x*frame.w+frame.x>frame.W-14||y*frame.h+frame.y>frame.H-14){anchor=[x,y];layout()}
 })
}
function pick(p){
 me().points[at()]=p.map(x=>clamp(x,.001,.999))
 record();movePin()
 const [x,y]=me().points[at()]
 tell(t('已标记，横向 ','Marked at horizontal ')+num(x*100)+t('，纵向 ',', vertical ')+num(y*100))
}
function movePin(){
 const p=me().points[at()],cursor=$('#cursor')
 cursor.hidden=!p
 $('[data-do="remove-pin"]').hidden=!p
 $('#explain').hidden=!!p
 if(p){
  cursor.style.left=(p[0]*100)+'%';cursor.style.top=(p[1]*100)+'%'
  cursor.textContent=iconPin(at())
  const edge=p[0]*frame.w+frame.x<0||p[1]*frame.h+frame.y<0||p[0]*frame.w+frame.x>frame.W||p[1]*frame.h+frame.y>frame.H
  $('#pin-info').textContent=edge?t('标记在画外 · 移除','Off view · Remove'):t('已标记 · 移除','Marked · Remove')
 }
}
function layout(){
 const box=$('#window'),g=$('#ground')
 if(!box||!box.clientWidth)return
 const w=works[index],W=box.clientWidth,H=box.clientHeight
 const fit=Math.min((W-28)/w.ratio,H-28),cover=Math.max(W/w.ratio,H)*w.start[2]
 const ratio=cover/fit
 let f=mode==='whole'?1:mode==='detail'?ratio:clamp(factor,1,Math.max(ratio*1.65,4))
 const h=fit*f,width=h*w.ratio
 const [ax,ay]=anchor||w.start
 const x=width<=W?(W-width)/2:clamp(W/2-width*ax,W-width,0)
 const y=h<=H?(H-h)/2:clamp(H/2-h*ay,H-h,0)
 frame={W,H,x,y,w:width,h,cx:(W*.5-x)/width,cy:(H*.5-y)/h,ratio:ratio,f,max:Math.max(ratio*1.65,4)}
 Object.assign(g.style,{width:width+'px',height:h+'px',transform:`translate(${x}px,${y}px)`})
 g.classList.toggle('whole',mode==='whole')
 $('#zoom').textContent=f.toFixed(1)+'×'
 $('[data-do="minus"]').disabled=f<=1.001
 $('[data-do="plus"]').disabled=f>=frame.max-.001
 for(const val of ['detail','whole'])$('[data-do="'+val+'"]').setAttribute('aria-pressed',mode===val)
 movePin();aid()
}
function aid(){
 const layer=$('#aid')
 layer.hidden=!lab
 $('#ground .composition').classList.toggle('grey',lab&&index===3)
 if(!lab){layer.innerHTML='';return}
 if(index===1){
  layer.innerHTML=`<svg viewBox="0 0 1512 1912" preserveAspectRatio="none" width="100%" height="100%"><g stroke-linecap="round" fill="none" stroke="#382540" stroke-width="7" stroke-dasharray="22 15"><path d="M493 647H926"/><circle cx="360" cy="647" r="133"/><circle cx="1059" cy="647" r="133"/></g></svg>`
 }else if(index===2){
  layer.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 332 474" preserveAspectRatio="none"><path d="M130 272 Q158 218 193 214 Q228 209 258 267" fill="none" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/><path d="M130 272 Q158 218 193 214 Q228 209 258 267" fill="none" stroke="#663554" stroke-width="2.8" stroke-dasharray="5 4" stroke-linecap="round"/></svg>`
 }else if(index===4){
  layer.innerHTML='<i class="iris-mask"></i>'
 }
}
function adjust(action){
 if(lab){lab=false;refreshLab()}
 const selected=me().points[at()]
 if(action==='detail'||action==='whole'){
  mode=action
  anchor=selected
 }else{
  anchor=selected||[frame.cx,frame.cy]
  factor=clamp(frame.f*(action==='plus'?1.4:1/1.4),1,frame.max)
  mode=factor===1?'whole':'zoom'
 }
 layout()
 tell(t('相对全幅 ','Relative to whole image ')+$('#zoom').textContent)
}
function refreshLab(){
 $('[data-do="original"]').hidden=!lab
 const button=$('#lab-button')
 if(!button||index===0)return
 button.setAttribute('aria-pressed',lab)
 button.querySelector('span').textContent=lab?t('看原作','Original'):tr(works[index].lab)
 $('#lab-note').hidden=!lab
}
function runLab(){
 if(index===0){foldScreens();return}
 lab=!lab
 mode='whole';anchor=null
 refreshLab();layout()
 if(innerWidth<871&&lab&&!inspect){$('#spread').scrollIntoView({block:'start'});$('[data-do="original"]').focus({preventScroll:true})}
 tell(lab?tr(works[index].hint):t('已返回原作','Back to the original'))
}
function popup(title,body,cls='sources-dialog'){
 stage.className=cls
 stage.innerHTML=`<header class="dialog-head"><h2 id="lab-title">${title}</h2>${iBtn('close','close',t('关闭','Close'))}</header>${body}`
 stage.showModal()
}
function showFull(){
 inspect=true
 const rail=$('.rail')
 popup(me().open?tr(works[index].title):t('图版 ','Plate ')+roman[index],'<div id="large-art"></div>','enlarge')
 $('#large-art').append(rail)
 $('[data-do="theatre"]').hidden=true
 layout()
}
function foldScreens(){
 const w=works[0]
 const boards=w.art.map((key,k)=>`<div class="board b${k}" aria-hidden="true">${Array.from({length:6},(_,i)=>`<span class="fold" style="--i:${i};background-image:url(${art[key]});background-position:${i*20}% 50%"></span>`).join('')}</div>`)
 popup(t('在桥上走一回','A walk across the bridge'),`<div class="screen-lab">
 <div id="fold-image" role="img" aria-label="${esc(tr(w.alt))}">${boards.join('')}</div>
 <div class="fold-copy">
  <div class="angle"><label for="angle">${t('每扇偏转','Panel angle')}</label><input type="range" id="angle" min="0" max="62" value="${folded}" step="1"><output for="angle" id="degree"></output>
  <button class="text-link" data-do="flat">${t('平展','Flat')}</button></div>
  <p>${t('从右屏出发，沿木桥跨到左屏。把折角收紧，桥上最长的直线在哪一次转折中变短了？','Start on the right screen and cross to the left. Tighten the folds. Which turn changes the longest straight stretch of bridge?')}</p>
  <p class="fine">${t('两幅馆藏照片等分为十二扇，模拟折角和侧光。非实物测绘。','Twelve equal panels simulate folds and side lighting using two collection photographs. This is an illustrative model.')} <span class="narrow">${t('窄屏上方是右屏，下方是左屏。','On narrow screens the right screen is above the left.')}</span></p>
 </div></div>`,'folding')
 const inp=$('#angle')
 inp.addEventListener('input',()=>{folded=Number(inp.value);fold()})
 fold()
}
function fold(){
 if(!$('#fold-image'))return
 const theta=folded*Math.PI/180,container=$('#fold-image')
 container.style.setProperty('--light',.4*Math.sin(theta))
 container.style.setProperty('--a',folded+'deg')
 $('#degree').textContent=folded+'°'
 for(const board of $$('.board')){
  const w=board.getBoundingClientRect().width
  const unit=w/6
  const cs=Math.cos(theta),depth=Math.sin(theta)*unit
  board.querySelectorAll('.fold').forEach((el,i)=>{
    const x=w/2+(i-3)*unit*cs
    const z=(i%2?-.5:.5)*depth
    el.style.transform=`translate3d(${x}px,0,${z}px) rotateY(${i%2?-folded:folded}deg)`
  })
  board.style.left=(board.classList.contains('b0')?1:-1)*(innerWidth>740?w*(1-cs)/2:0)+'px'
 }
}
window.addEventListener('resize',fold)
stage.addEventListener('close',()=>{
 if(inspect){
  inspect=false
  if(view==='flowers'&&!$('#spread .rail')&&stage.querySelector('.rail')){
   $('#spread').prepend(stage.querySelector('.rail'))
   $('[data-do="theatre"]').hidden=false
   layout();$('[data-do="theatre"]').focus({preventScroll:true})
  }
 }
 stage.innerHTML='<h2 id="lab-title">'+t('看图','View')+'</h2>'
})
stage.addEventListener('click',event=>{if(event.target===stage){const b=stage.getBoundingClientRect();if(event.clientX<b.left||event.clientY<b.top||event.clientX>b.right||event.clientY>b.bottom)stage.close()}})
function sources(){
 const w=works[index]
 popup(t('作品与资料','Object and sources'),`<div class="body-copy">
 <h3>${tr(w.title)}</h3>
 <p>${tr(w.name)} · ${tr(w.year)}<br>${tr(w.medium)}</p>
 <p>${external(w.url,tr(w.museum))} · ${w.accession}<br>${w.credit}<br>${t('馆藏图像','Collection image')} · ${w.license}</p>
 <p>${w.reading?external(w.reading,t('馆方延伸阅读','Read more at the museum')):external(w.original,t('图像来源与授权','Image source and rights'))}</p>
 <hr>
 <p>${t('图版顺序按观看体验编排，作品间的并置是策展比较。每幅作品都可切到全幅。圈线、灰度、遮罩和折角只用于观察。','The sequence invites comparison across places and times. Select Whole to see the complete work. All guides, grayscale, masking and simulated folds are optional viewing aids.')}</p>
 <p>${t('导览插画沿用馆内第 15 厅的 Graphtea。','The Graphtea illustration comes from Room 15 of the museum.')}</p>
 <a class="text-link" href="sources.html#guide-images" target="_blank" rel="noopener">${t('字体授权','Font licenses')}</a></div>`)
}

function journalArt(w,p){
 const aspect=1.32
 const width=Math.max(1,w.ratio/aspect)*1.9,height=width*aspect/w.ratio
 return `<div class="cutout" style="--paper-ratio:${aspect}">
 <div class="mini" style="width:${width*100}%;height:${height*100}%;left:${50-p[0]*width*100}%;top:${50-p[1]*height*100}%">${groupHTML(w)}</div>
 <i aria-hidden="true"></i></div>`
}
function position(p){
 return num(100*p[0])+' · '+num(100*p[1])
}
function showJournal(){
 const list=works.map((w,i)=>({w,i,a:state[i]})).filter(o=>o.a.seen)
 if(!list.length){
    book.innerHTML=`<article class="bound"><div class="heading"><h1 id="view-title" tabindex="-1">${t('我的花笺','My flower journal')}</h1></div><p>${t('还没有停留过的地方。先去看五件作品，选出想带回来的一处。','Your journal is empty. Find one detail you would like to bring back.')}</p><div class="tools"><button class="primary" data-do="back">${t('去看花','See the flowers')} ${ico('right')}</button></div></article>`
    return
 }
 const language=t('文字和标记保存在此浏览器。可以下载文字，也可以把带图的花笺打印为 PDF。','Entries stay in this browser. Download the text or print the illustrated journal to PDF.')
 book.innerHTML=`<div class="bound journal">
  <div class="heading"><div class="eyeline">${ico('star')}<span>${t('花与初见 · 私人手记','Flowers at First Sight · Notes')}</span></div>
  <h1 id="view-title" tabindex="-1">${t('我的花笺','My flower journal')}</h1>
  <p>${t('那时你停了一下。现在，你还会停在同一个地方吗？','You paused over something. Would you pause in the same place now?')}</p></div>
  <div class="tools no-print">
    <button class="primary" data-do="print">${ico('open')+t('打印图文','Print with pictures')}</button><button class="outlined" data-do="export-notes">${ico('save')+t('下载文字','Save text')}</button>
    <button data-do="delete" class="quiet">${ico('trash')+t('清空手记','Clear notes')}</button>
  </div>
  <p class="fine no-print">${language}</p>
  <div class="entries">${list.map(({w,i,a})=>`<article class="leaf">
   <div class="leaf-name"><small>${t('图版','Plate')} ${roman[i]}</small>
    <h2>${a.open?tr(w.title):t('尚未揭签','Unrevealed')}</h2>
    ${a.open?`<p>${tr(w.name)} · ${tr(w.year)}</p><p class="fine">${external(w.url,tr(w.museum))} · ${w.accession} · ${w.license}</p>`:''}
    <a class="text-link no-print" href="#${w.id}">${t('再看一眼','Revisit')} →</a></div>
   ${[0,1].map(j=>`<div class="memory"><h3>${iconPin(j)} ${j?t('再看','Second look'):t('第一眼','First glance')}</h3>
    ${a.points[j]?journalArt(w,a.points[j]):''}
    ${a.notes[j]?`<p>${esc(a.notes[j])}</p>`:a.points[j]?'':`<p class="silence">${t('留白','Left blank')}</p>`}
    ${a.points[j]?`<small>${position(a.points[j])}</small>`:''}</div>`).join('')}</article>`).join('')}</div>
  <p class="fine">${t('局部由你点选的位置决定。数字依次为从左、从上量起的坐标。','Details center on your chosen marks. Percentages run from the left and the top.')}</p>
  <div class="tail no-print"><button class="quiet" data-do="back">${ico('left')+t('回到展品','To the flowers')}</button>${external('aesthetics.html',t('我的审美史','My history of looking'))}</div>
 </div>`
}
function saveText(name,str){
 const blob=new Blob(['\ufeff',str],{type:'text/plain;charset=utf-8'})
 const url=URL.createObjectURL(blob),a=document.createElement('a')
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),15000)
}
function exportNotes(){
 const text=state.flatMap((a,i)=>{
  if(!a.seen)return[]
  const w=works[i]
  return [roman[i]+'   '+(a.open?tr(w.title)+' · '+tr(w.name)+' · '+tr(w.year):t('尚未揭签','Unrevealed')),
   ...[0,1].flatMap(j=>[(j?t('再看','Second look'):t('第一眼','First glance'))+'  '+(a.points[j]?position(a.points[j]):''),a.notes[j]||'—']),
   ...(a.open?[tr(w.museum)+' · '+w.accession,w.url]:[]),'']
 })
 saveText(t('花与初见-我的花笺.txt','My-flower-journal.txt'),[document.title,'',...text,t('坐标从画面左边与上边量起。','Coordinates are measured from the left and the top.')].join('\r\n'))
}
function forget(){
 popup(t('清空我的花笺？','Clear the journal?'),`<div class="body-copy"><p>${t('五件作品的文字和星标会全部清除，下载过的文件仍在。','All flower notes and marks in this browser will be cleared. Your downloaded copies will remain.')}</p>
 <div class="tools"><button data-do="close" class="primary">${t('保留','Keep notes')}</button><button data-do="clear" class="outlined">${t('清空','Clear')}</button></div></div>`)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 const data=b.dataset
 switch(data.do){
  case 'detail':case 'whole':case 'plus':case 'minus':adjust(data.do);break
  case 'remove-pin':me().points[at()]=null;record();movePin();$('#word').focus({preventScroll:true});break
  case 'theatre':showFull();break
  case 'reveal':case 'hide':
    me().open=data.do==='reveal';record()
    resetView();draw(true)
    break
  case 'next':go(works[index+1]?.id||'notes');break
  case 'back':go(works[index].id);break
  case 'source':sources();break
  case 'original':runLab();$('#ground').focus({preventScroll:true});break
  case 'lab':runLab();break
  case 'flat':folded=0;$('#angle').value='0';fold();break
  case 'close':stage.close();break
  case 'delete':forget();break
  case 'clear':
    state.forEach((a,i)=>{a.notes=['',''];a.points=[null,null];if(a.seen)record(i)})
    stage.close();draw(true);tell(t('已清空本页的花笺','Notes and marks cleared'));break
  case 'print':window.print();break
  case 'export-notes':exportNotes();break
 }
})
if(Array.isArray(language.state.flowers))state=language.state.flowers
language.onSwitch(data=>{data.flowers=state;data.flowerIndex=index})
if(Number.isInteger(language.state.flowerIndex))index=language.state.flowerIndex
route()
})()
