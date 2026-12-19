'use strict'
;(()=>{
  const $=s=>document.querySelector(s)
  const all=s=>[...document.querySelectorAll(s)]
  const templates=JSON.parse($('#trace-models').textContent)
  const desk=$('#desk'),sheet=$('#sheet'),original=new Image(),canvas=$('#ink')
  const boards=$('#boards'),other=$('#reference-desk'),stand=$('#reference-sheet'),pair=$('#pair-view')
  original.id='original'
  original.draggable=false
  const ink=canvas.getContext('2d')
  const paper=document.createElement('canvas'),committed=paper.getContext('2d')
  const tip=$('#brush-tip'), pressure=$('#pressure'),saved=$('#saved')
  const opacity=$('#opacity'), width=$('#width')
  const picker=$('#models'),results=$('#models-list')
  const guides=$('#guides')
  const plates=new Map(all('template[data-plate]').map(t=>[t.dataset.plate,t]))
  const params=new URLSearchParams(location.search)
  const from=params.get('from')
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
  const widths={pen:6,eraser:32}
  const levels={overlay:38,separate:100}
  const pointers=new Map()
  let paired=false,gestureDesk=desk
  let lines
  let history=[],future=[],model,active,drag,pinch,draftKeys=new Set()
  let penNear=0,space=false,pointerFocus=false,tool='pen',brush='pen',show=true
  let base=1,zoom=1,x=0,y=0,drawId=0,ready=false,sequence=0,revisions=0,warningTimer
  function notify(message){
    clearTimeout(warningTimer)
    $('#drawing-notice').textContent=message
    warningTimer=setTimeout(()=>$('#drawing-notice').textContent='',3600)
  }

  // Paper coordinates stay fixed during a resize, pan, or change in magnification.
  function layout(){
    // Stack wide friezes to give the image and the sheet the same usable area.
    boards.classList.toggle('stacked',paired&&boards.clientWidth*canvas.height<boards.clientHeight*canvas.width)
    const w=desk.clientWidth,h=desk.clientHeight
    const pad=Math.min(w<650||h<480?20:54,w/3,h/3)
    const previous=base
    base=Math.max(.001,Math.min((w-pad)/canvas.width,(h-pad)/canvas.height))
    x*=base/previous;y*=base/previous
    const a=canvas.width*base*zoom,b=canvas.height*base*zoom
    x=clamp(x,-(a+w)/2+Math.min(80,a*.55),(a+w)/2-Math.min(80,a*.55))
    y=clamp(y,-(b+h)/2+Math.min(80,b*.55),(b+h)/2-Math.min(80,b*.55))
    for(const frame of paired?[sheet,stand]:[sheet]){
      frame.style.width=a+'px'
      frame.style.height=b+'px'
      frame.style.transform=`translate(${(w-a)/2+x}px,${(h-b)/2+y}px)`
    }
    $('#zoom-level').textContent=Math.round(zoom*100)+'%'
    $('#smaller').disabled=zoom<=.5
    $('#larger').disabled=zoom>=8
  }
  function center(){zoom=1;x=0;y=0;layout()}
  function magnify(value,cx=0,cy=0){
    const before=zoom
    zoom=clamp(value,.5,8)
    x=cx-(cx-x)*zoom/before
    y=cy-(cy-y)*zoom/before
    layout()
  }
  function mode(next){
    tool=next
    if(next!=='pan')brush=next
    all('[data-tool]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.tool===tool))
    width.max=brush==='eraser'?140:48
    width.value=widths[brush]
    width.disabled=tool==='pan'
    width.nextElementSibling.textContent=width.value
    desk.dataset.mode=space?'pan':tool
    tip.hidden=true
  }
  function setReference(value){
    show=value&&opacity.valueAsNumber>0
    original.style.opacity=show?opacity.valueAsNumber/100:0
    if(lines)lines.hidden=!show||guides.getAttribute('aria-pressed')!=='true'
    opacity.nextElementSibling.textContent=show?opacity.value+'%':'0%'
    const button=$('#reference')
    button.setAttribute('aria-pressed',show)
    button.title=show?'隐藏底图（V）':'显示底图（V）'
    button.setAttribute('aria-label',button.title)
    button.querySelector('span').textContent=show?'隐藏底图':'显示底图'
  }
  function toggleReference(){
    if(!show && opacity.valueAsNumber===0)opacity.value=paired?100:38
    setReference(!show)
  }
  function mountDiagram(key){
    lines?.remove()
    const plate=plates.get(key),hint=$('#diagram-hint')
    guides.hidden=hint.hidden=!plate
    guides.setAttribute('aria-pressed','false')
    lines=null
    if(!plate)return
    lines=plate.content.firstElementChild.cloneNode(true)
    original.after(lines)
    guides.title=plate.dataset.title+'（G）'
    guides.setAttribute('aria-label','辅助线 · '+guides.title)
    hint.textContent='按 G 显示辅助线。'+plate.dataset.caption
    if(params.get('lines')==='1'&&key===entryKey)guides.setAttribute('aria-pressed','true')
  }
  guides.onclick=()=>{
    if(!lines||!ready)return
    const enable=lines.hidden
    guides.setAttribute('aria-pressed',enable)
    if(enable&&!show)toggleReference()
    lines.hidden=!enable
  }
  function pairView(){
    if(!ready||pointers.size)return
    levels[paired?'separate':'overlay']=opacity.valueAsNumber
    paired=!paired
    boards.classList.toggle('paired',paired)
    other.hidden=!paired
    if(paired)stand.prepend(original)
    else sheet.prepend(original)
    if(lines)original.after(lines)
    pair.setAttribute('aria-pressed',paired)
    pair.title=paired?'退出对临，叠回底图（C）':'对临 · 分开参考图与画纸（C）'
    pair.setAttribute('aria-label',pair.title)
    opacity.value=paired?levels.separate||100:levels.overlay||38
    setReference(true)
    layout()
    tip.hidden=true
    if(paired)notify(boards.classList.contains('stacked')?'在下方画纸起稿，拖动上图可同步移动。':'在右侧画纸起稿，拖动左图可同步移动。')
    else notify('已叠回底图。')
  }
  width.addEventListener('input',()=>{
    widths[brush]=width.valueAsNumber
    width.nextElementSibling.textContent=width.value
  })
  opacity.addEventListener('input',()=>setReference(true))
  $('#reference').onclick=toggleReference
  pair.onclick=pairView
  all('[data-tool]').forEach(button=>button.onclick=()=>mode(button.dataset.tool))
  $('#smaller').onclick=()=>magnify(zoom/1.25)
  $('#larger').onclick=()=>magnify(zoom*1.25)
  $('#fit').onclick=$('#zoom-level').onclick=center
  new ResizeObserver(layout).observe(boards)

  // Each stroke is saved as paper-space [x, y, pressure] points, never a screenshot.
  const {paint}=Sketchbook
  function refresh(){
    drawId=0
    ink.clearRect(0,0,canvas.width,canvas.height)
    ink.drawImage(paper,0,0)
    if(active)paint(ink,active.stroke)
  }
  function strokes(){
    const lastClear=history.findLastIndex(item=>item.clear)
    return history.slice(lastClear+1)
  }
  function buttons(){
    pair.disabled=!ready
    const empty=!ready||!history.length||history.at(-1).clear
    $('#clear').disabled=$('#download').disabled=empty
    $('#undo').disabled=!ready||!history.length
    $('#redo').disabled=!ready||!future.length
  }
  function replay(){
    committed.clearRect(0,0,paper.width,paper.height)
    for(const stroke of strokes())paint(committed,stroke)
    refresh()
    buttons()
  }
  async function save(){
    const rev=++revisions, key=model.key
    const lines=strokes()
    const entry=lines.length?{v:1,width:canvas.width,height:canvas.height,strokes:lines,modified:Date.now()}:null
    saved.textContent='保存中…'
    try {
      await Sketchbook.save(key,entry)
      if(key===model.key&&rev===revisions)saved.textContent=entry?'已保存到本机':'已清空'
    }catch(error){
      if(model.key===key&&rev===revisions)saved.textContent='未保存，请导出'
      notify(error.name==='ConflictError'?'另一页改过这张线稿。请先导出本页，刷新后查看另一个版本。':'浏览器无法保存这份练习。离开前请导出线稿。')
    }
  }
  function change(undo){
    if(active||!ready)return
    const stack=undo?history:future
    if(!stack.length)return
    ;(undo?future:history).push(stack.pop())
    replay()
    save()
  }
  $('#undo').onclick=()=>change(true)
  $('#redo').onclick=()=>change(false)
  $('#clear').onclick=()=>$('#empty').showModal()
  $('#cancel-clear').onclick=()=>$('#empty').close()
  $('#confirm-clear').onclick=()=>{
    $('#empty').close()
    history.push({clear:true})
    future=[]
    replay()
    save()
  }

  function append(e,finish=false){
    if(!active)return
    const r=sheet.getBoundingClientRect()
    const {points,pressure:hasPressure}=active.stroke
    const last=points.at(-1)
    const samples=finish?[]:e.getCoalescedEvents?.()
    const list=samples?.length?samples:[e]
    for(const p of list){
      const px=(p.clientX-r.left)*canvas.width/r.width,py=(p.clientY-r.top)*canvas.height/r.height
      const force=hasPressure?(finish?last?.[2]??.5:clamp(p.pressure,.015,1)):.5
      const prev=points.at(-1)
      if(prev&&Math.hypot(px-prev[0],py-prev[1])<.26&&Math.abs(prev[2]-force)<.01)continue
      points.push([Math.round(px*10)/10,Math.round(py*10)/10,Math.round(force*1000)/1000])
    }
    if(!drawId)drawId=requestAnimationFrame(refresh)
  }
  function finishStroke(commit){
    if(!active)return
    if(drawId)cancelAnimationFrame(drawId)
    const {stroke}=active
    active=null
    if(commit&&stroke.points.length){
      history.push(stroke)
      future=[]
      paint(committed,stroke)
      buttons()
      save()
    }
    refresh()
  }
  function cursor(e){
    const r=desk.getBoundingClientRect()
    const brushHere=active?.stroke.rubber?'eraser':brush
    if(e.pointerType==='pen'){
      penNear=performance.now()+650
      if(e.buttons){
        pressure.classList.add('in-contact')
        pressure.textContent='数位笔 · 压力 '+Math.round(e.pressure*100)+'%'
      }
    }else if(e.buttons){
      pressure.textContent=e.pointerType==='mouse'?'鼠标 · 等宽':'触控 · 等宽'
    }
    tip.hidden=e.pointerType==='touch'||space||tool==='pan'||!!drag
    if(tip.hidden)return
    const diameter=Math.max(4,widths[brushHere]*base*zoom)
    tip.style.width=tip.style.height=diameter+'px'
    tip.style.transform=`translate(${e.clientX-r.left-diameter/2}px,${e.clientY-r.top-diameter/2}px)`
    tip.classList.toggle('rubbing',brushHere==='eraser')
  }
  function gesture(){
    const [a,b]=pointers.values()
    const r=gestureDesk.getBoundingClientRect()
    return {cx:(a.x+b.x)/2-r.left-r.width/2,cy:(a.y+b.y)/2-r.top-r.height/2,d:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y))}
  }
  boards.addEventListener('pointerdown',e=>{
    if(!ready||e.pointerType==='mouse'&&e.button>1)return
    if(e.pointerType==='touch'&&(active?.type==='pen'||performance.now()<penNear))return
    if(e.pointerType==='pen'&&pointers.size){
      finishStroke(false)
      pointers.clear();pinch=null;drag=null
    }
    if(pointers.size>=2 || (pointers.size && e.pointerType!=='touch'))return
    e.preventDefault()
    const pane=other.contains(e.target)?other:desk
    if(pointers.size&&pane!==gestureDesk)return
    gestureDesk=pane
    pane.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pointers.size===2){
      finishStroke(false)
      drag=null
      pinch=gesture()
      return
    }
    cursor(e)
    if(pane===other||space||tool==='pan'||e.button===1){
      drag={id:e.pointerId,dx:e.clientX-x,dy:e.clientY-y}
      desk.classList.add('grabbing')
      tip.hidden=true
      return
    }
    const r=sheet.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return
    const rubber=tool==='eraser'||e.button===5||!!(e.buttons&32)
    active={id:e.pointerId,type:e.pointerType,stroke:{
      rubber,size:rubber?widths.eraser:widths.pen,pressure:e.pointerType==='pen'&&!rubber,points:[],
    }}
    append(e)
  })
  boards.addEventListener('pointermove',e=>{
    if(!other.contains(e.target)&&(e.pointerType!=='touch'||pointers.has(e.pointerId)))cursor(e)
    if(!pointers.has(e.pointerId))return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    if(pinch&&pointers.size===2){
      const m=gesture()
      x+=m.cx-pinch.cx;y+=m.cy-pinch.cy
      magnify(zoom*m.d/pinch.d,m.cx,m.cy)
      pinch=m
    }else if(drag?.id===e.pointerId){
      x=e.clientX-drag.dx;y=e.clientY-drag.dy
      layout()
    }else if(active?.id===e.pointerId)append(e)
  })
  function release(e){
    if(!pointers.delete(e.pointerId))return
    if(e.pointerType==='pen')pressure.classList.remove('in-contact')
    if(active?.id===e.pointerId){
      if(e.type==='pointerup')append(e,true)
      finishStroke(e.type!=='pointercancel')
    }
    if(drag?.id===e.pointerId)drag=null
    if(pointers.size<2)pinch=null
    desk.classList.remove('grabbing')
    tip.hidden=true
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])boards.addEventListener(type,release)
  desk.addEventListener('pointerleave',()=>{tip.hidden=true})
  boards.addEventListener('wheel',e=>{
    e.preventDefault()
    if(active)return
    const r=(other.contains(e.target)?other:desk).getBoundingClientRect()
    magnify(zoom*Math.exp(-.0017*e.deltaY*(e.deltaMode===1?18:1)),e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)
    tip.hidden=true
  },{passive:false})
  boards.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('blur',()=>{
    space=false
    pressure.classList.remove('in-contact')
    finishStroke(true)
    pointers.clear();pinch=null;drag=null
    desk.classList.remove('grabbing')
    mode(tool)
  })
  // Chromium gives a previously clicked button :focus-visible on Space itself.
  // Keep native button activation after Tab and allow Space-drag after a click.
  document.addEventListener('pointerdown',()=>{pointerFocus=true},true)
  document.addEventListener('keydown',e=>{
    if(e.key==='Tab'||e.key==='Enter')pointerFocus=false
    if($('dialog[open]')||e.altKey||e.isComposing)return
    const key=e.key.toLowerCase(),cmd=e.ctrlKey||e.metaKey
    if(cmd){
      if(!['z','y','s'].includes(key))return
      e.preventDefault()
      if(key==='s')$('#download').click()
      else change(key==='z'&&!e.shiftKey)
      return
    }
    if(e.target.matches('input,select')&&key.startsWith('arrow'))return
    if(active)return
    if(key===' '){
      if(!pointerFocus&&e.target.matches('button,a'))return
      e.preventDefault()
      space=true;mode(tool)
    }
    if(key==='b')mode('pen')
    if(key==='e')mode('eraser')
    if(key==='h')mode('pan')
    if(key==='v')toggleReference()
    if(key==='c')pairView()
    if(key==='g')guides.click()
    if(key==='-'||key==='_')magnify(zoom/1.25)
    if(key==='+'||key==='=')magnify(zoom*1.25)
    if(key==='0')center()
    if(key==='['||key===']'){
      width.value=width.valueAsNumber+(key==='['?-1:1)
      width.dispatchEvent(new Event('input'))
    }
  })
  document.addEventListener('keyup',e=>{if(e.key===' '&&space){space=false;mode(tool)}})

  function backLink(){
    const back=$('#return')
    const room='gallery-'+model.id+'.html'
    const originalPlace=model.kind==='exercise'?room+'#studies':model.kind==='art'?room+'#work-'+model.source:room+(model.kind==='study'?'?look=study':'')+'#guide'
    const pair=params.get('pair')
    const look=model.id+(model.kind==='study'?'-study':'')
    const duo=pair?.match(/^(\d{2}(?:-study)?)-(\d{2}(?:-study)?)$/)
    const wardrobe='wardrobe.html#'+(duo?.slice(1).includes(look)?'compare-'+pair:'look-'+look)
    const studio=model.kind==='art'?'atelier.html#lab-'+model.id:'atelier.html'
    const duoWorks=[params.get('left'),params.get('right')]
    const returnPair=from==='compare'&&duoWorks.every(id=>templates.some(t=>t.kind==='art'&&t.source===id))
    const [href,name]=returnPair?['compare.html?left='+duoWorks[0]+'&right='+duoWorks[1],'作品并看']:
      from==='journal'?['journal.html#drawings','巡礼手册']:from==='atelier'||model.kind==='sketch'?[studio,'艺术工坊']:
      from==='wardrobe'&&!model.source?[wardrobe,'时代衣橱']:[originalPlace,'展厅']
    back.href=href
    back.title='返回'+name
    back.setAttribute('aria-label',back.title)
    $('#trace-credit').href='sources.html#'+(model.source?'source-'+model.source:'guide-images')
  }
  function related(){
    const list=$('#related')
    list.replaceChildren()
    const options=templates.filter(t=>t.source&&t.source===model.source&&t.key!==model.key)
    list.hidden=!options.length
    for(const t of options){
      const link=document.createElement('a')
      link.href='#'+t.key
      link.textContent=(t.crop?'练局部 · ':'练全图 · ')+t.title
      link.onclick=()=>$('#how').close()
      list.append(link)
    }
  }
  async function choose(){
    const key=location.hash.slice(1)
    const next=templates.find(t=>t.key===key)||templates[0]
    const token=++sequence
    finishStroke(true)
    ready=false;model=next;history=[];future=[];buttons()
    $('#choose span').textContent=next.title
    $('#exercise-title').textContent=next.title+' · 起笔提示'
    $('#exercise').textContent=next.hint
    $('#subject-info').hidden=!next.context
    $('#subject-info').textContent=next.context||''
    related()
    $('#choose').title=next.era+' · '+next.title+'（切换底图）'
    document.title=next.title+' · 描摹室 · Graphtea 的艺术史巡礼'
    backLink()
    saved.textContent=''
    clearTimeout(warningTimer)
    $('#drawing-notice').textContent=''
    boards.setAttribute('aria-busy','true')
    sheet.hidden=stand.hidden=true
    sheet.style.cssText=stand.style.cssText=next.frame||''
    original.src=model.src
    original.alt=model.era+' · '+model.title
    if(!original.isConnected)sheet.prepend(original)
    mountDiagram(next.key)
    const task=Sketchbook.load(next.key).catch(()=>false)
    try{await original.decode()}
    catch{
      if(sequence===token){
        boards.removeAttribute('aria-busy')
        notify('这张底图无法打开，请切换底图。')
      }
      return
    }
    const draft=await task
    if(token!==sequence)return
    const [,,w,h]=next.crop||[0,0,100,100]
    const size=[original.naturalWidth*w/100,original.naturalHeight*h/100]
    const [a,b]=next.turn?size.reverse():size
    const scale=2560/Math.max(a,b)
    const valid=draft?.v===1&&draft.width>0&&draft.height>0&&draft.width<=4096&&draft.height<=4096&&Array.isArray(draft.strokes)
    canvas.width=paper.width=valid?draft.width:Math.round(a*scale)
    canvas.height=paper.height=valid?draft.height:Math.round(b*scale)
    history=valid?draft.strokes.slice():[]
    saved.textContent=Sketchbook.pending(next.key)?'尚未写入本机':draft===false?'保存不可用，请导出':valid?'已恢复本机练习':''
    ready=true
    setReference(true)
    boards.removeAttribute('aria-busy')
    sheet.hidden=stand.hidden=false
    center()
    replay()
  }

  const kindLabels={art:'馆藏',story:'旅行造型',study:'画法研究',sketch:'铅笔肖像'}
  const subjectWords={pattern:'花纹 纹饰 图案 装饰 花边 代表性花纹',architecture:'建筑物 建筑画',painting:'绘画',object:'器物 陶瓷 工艺',photo:'照片 摄影'}
  function showList(){
    const kind=$('#model-kind').value,era=$('#model-era').value
    const q=$('#model-search').value.toLowerCase().trim()
    const models=templates.filter(t=>(!era||era===t.id||era===t.volume)&&(!kind||(kind==='draft'?draftKeys.has(t.key):kind===t.kind||kind===t.subject))&&
      [t.title,t.artist,t.era,t.id,t.volumeName,t.reference,t.label,kindLabels[t.kind],subjectWords[t.subject]].join(' ').toLowerCase().includes(q))
    $('#model-count').textContent=models.length?'共 '+models.length+' 张':'未找到匹配的底图。可以换个筛选条件。'
    $('#clear-filter').hidden=!(kind||era||q)
    for(const tab of all('[data-subject]'))tab.setAttribute('aria-pressed',tab.dataset.subject===kind)
    results.replaceChildren()
    for(const t of models){
      const button=document.createElement('button'),img=document.createElement('img')
      const name=document.createElement('span'),small=document.createElement('small')
      const preview=document.createElement('span'),frame=document.createElement('span')
      button.type='button'
      button.dataset.key=t.key
      button.setAttribute('aria-pressed',model.key===t.key)
      img.src=t.src.replace('.webp','-sm.webp')
      img.alt='';img.loading='lazy'
      preview.className='paper-preview'
      frame.className='paper-window'
      frame.style.cssText=t.frame||'--sheet-ratio:'+(t.kind==='sketch'?1.5:2/3)
      frame.append(img)
      preview.append(frame)
      name.className='model-name'
      name.textContent=t.title
      small.textContent=(draftKeys.has(t.key)?'已画 · ':'')+t.era+' · '+(t.label||kindLabels[t.kind])
      button.append(preview,name,small)
      button.onclick=()=>{
        picker.close()
        if(t.key!==model.key)location.hash=t.key
      }
      results.append(button)
    }
    results.scrollTop=0
  }
  for(const el of all('.model-controls>*'))el.addEventListener('input',showList)
  for(const tab of all('[data-subject]'))tab.onclick=()=>{
    $('#model-kind').value=tab.dataset.subject
    showList()
  }
  $('#clear-filter').onclick=()=>{
    for(const el of all('.model-controls>*'))el.value=''
    showList()
    $('#model-era').focus()
  }
  async function openPicker(){
    draftKeys=await Sketchbook.keys()
    showList()
    picker.showModal()
  }
  $('#choose').onclick=openPicker
  $('#close-picker').onclick=()=>picker.close()
  $('#help').onclick=()=>$('#how').showModal()
  $('#close-how').onclick=()=>$('#how').close()
  $('#download').onclick=()=>$('#export').showModal()
  $('#close-export').onclick=()=>$('#export').close()
  function output(white){
    const file=document.createElement('canvas')
    file.width=paper.width;file.height=paper.height
    const dest=file.getContext('2d')
    if(white){
      dest.fillStyle='#fff'
      dest.fillRect(0,0,file.width,file.height)
    }
    dest.drawImage(paper,0,0)
    const title=model.title
    file.toBlob(blob=>{
      if(!blob){notify('未能生成图片，请重试。');return}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download=title+'-线稿-'+(white?'白纸':'透明')+'.png'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    },'image/png')
    $('#export').close()
  }
  $('#transparent').onclick=()=>output(false)
  $('#white').onclick=()=>output(true)
  mode('pen')
  const entryKey=location.hash.slice(1)
  window.addEventListener('hashchange',choose)
  choose()
  if(params.has('pick')||params.has('era')){
    $('#model-kind').value=params.get('pick')||''
    $('#model-era').value=params.get('era')||''
    const url=new URL(location.href)
    url.searchParams.delete('pick')
    url.searchParams.delete('era')
    window.history.replaceState(null,'',url)
    openPicker()
  }
})()
