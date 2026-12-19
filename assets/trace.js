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
    const level=$('#zoom-level')
    level.textContent=Math.round(zoom*100)+'%'
    level.setAttribute('aria-label',level.textContent+say('，还原为 100%',', reset to 100%'))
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
    button.title=show?say("隐藏底图（V）","Hide reference (V)"):say("显示底图（V）","Show reference (V)")
    button.setAttribute('aria-label',button.title)
    button.querySelector('span').textContent=show?say("隐藏底图","Hide reference"):say("显示底图","Show reference")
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
    guides.title=plate.dataset.title+say("（G）"," (G)")
    guides.setAttribute('aria-label',say("辅助线 · ","Guides · ")+guides.title)
    hint.textContent=say("按 G 显示辅助线。","Press G for guides. ")+plate.dataset.caption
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
    pair.title=paired?say("退出对临，叠回底图（C）","Overlay the reference again (C)"):say("对临 · 分开参考图与画纸（C）","Draw beside the reference (C)")
    pair.setAttribute('aria-label',pair.title)
    opacity.value=paired?levels.separate||100:levels.overlay||38
    setReference(true)
    layout()
    tip.hidden=true
    if(paired)notify(boards.classList.contains('stacked')?say("在下方画纸起稿，拖动上图可同步移动。","Draw below. Drag the upper image to move both."):say("在右侧画纸起稿，拖动左图可同步移动。","Draw on the right. Drag the left image to move both."))
    else notify(say("已叠回底图。","Reference overlaid."))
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
  const writing=new Set()
  function save(){
    const writingNow=writeDrawing()
    writing.add(writingNow)
    writingNow.finally(()=>writing.delete(writingNow))
  }
  async function writeDrawing(){
    const rev=++revisions, key=model.key
    const lines=strokes()
    const entry=lines.length?{v:1,width:canvas.width,height:canvas.height,strokes:lines,modified:Date.now()}:null
    saved.textContent=say("保存中…","Saving…")
    try {
      await Sketchbook.save(key,entry)
      if(key===model.key&&rev===revisions)saved.textContent=entry?say("已保存到本机","Saved locally"):say("已清空","Cleared")
    }catch(error){
      if(model.key===key&&rev===revisions)saved.textContent=say("未保存，请导出","Unsaved · Export")
      notify(error.name==='ConflictError'?say("另一页改过这张线稿。请先导出本页，刷新后查看另一个版本。","Another tab changed this drawing. Export this copy, then reload for the other version."):say("浏览器无法保存这份练习。离开前请导出线稿。","Your browser could not save. Export this drawing before leaving."))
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
        pressure.textContent=say("数位笔 · 压力 ","Pen · Pressure ")+Math.round(e.pressure*100)+'%'
      }
    }else if(e.buttons){
      pressure.textContent=e.pointerType==='mouse'?say("鼠标 · 等宽","Mouse · Fixed width"):say("触控 · 等宽","Touch · Fixed width")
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
    const originalPlace=model.returnTo||(model.kind==='exercise'?room+'#studies':model.kind==='art'?room+'#work-'+model.source:room+(model.kind==='study'?'?look=study':'')+'#guide')
    const pair=params.get('pair')
    const look=model.id+(model.kind==='study'?'-study':'')
    const duo=pair?.match(/^(\d{2}(?:-study)?)-(\d{2}(?:-study)?)$/)
    const wardrobe='wardrobe.html#'+(duo?.slice(1).includes(look)?'compare-'+pair:'look-'+look)
    const studio=model.kind==='art'?'atelier.html#lab-'+model.id:'atelier.html'
    const duoWorks=[params.get('left'),params.get('right')]
    const returnPair=from==='compare'&&duoWorks.every(id=>templates.some(t=>t.kind==='art'&&t.source===id))
    const flowerKey=({'fifth-irises-right':'korin','fifth-irises-left':'korin','fifth-mucha':'mucha','fifth-redon':'redon','study-met375808':'morris','art-aic16568':'monet'})[model.key]
    const [href,name]=from==='flowers'&&flowerKey?['flowers.html#'+flowerKey,say('花与初见','Flowers')]:model.volume==='v5'&&model.kind==='story'&&from!=='journal'?[originalPlace,say("第五卷衣橱","volume V wardrobe")]:returnPair?['compare.html?left='+duoWorks[0]+'&right='+duoWorks[1],say("作品并看","comparison")]:
      from==='journal'?['journal.html#drawings',say("巡礼手册","journal")]:from==='atelier'||model.kind==='sketch'?[studio,say("艺术工坊","studio")]:
      from==='wardrobe'&&!model.source?[wardrobe,say("时代衣橱","wardrobe")]:[originalPlace,say("展厅","gallery")]
    back.href=href
    back.title=say("返回","Back to ")+name
    back.setAttribute('aria-label',back.title)
    $('#trace-credit').href='sources.html#'+(model.volume==='v5'?'v5-'+model.source:model.source?'source-'+model.source:'guide-images')
  }
  function related(){
    const list=$('#related')
    list.replaceChildren()
    const options=templates.filter(t=>t.source&&t.source===model.source&&t.key!==model.key)
    list.hidden=!options.length
    for(const t of options){
      const link=document.createElement('a')
      link.href='#'+t.key
      link.textContent=(t.crop?say("练局部 · ","Detail · "):say("练全图 · ","Whole image · "))+t.title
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
    $('#exercise-title').textContent=next.title+say(" · 起笔提示"," · Getting started")
    $('#exercise').textContent=next.hint
    $('#subject-info').hidden=!next.context
    $('#subject-info').textContent=next.context||''
    related()
    $('#choose').title=next.era+' · '+next.title+say("（切换底图）"," (change reference)")
    document.title=next.title+say(" · 描摹室 · Graphtea 的艺术史巡礼"," · Drawing room · Graphtea’s Art Journey")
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
        notify(say("这张底图无法打开，请切换底图。","Unable to open this image. Try another reference."))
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
    saved.textContent=Sketchbook.pending(next.key)?say("尚未写入本机","Not yet saved"):draft===false?say("保存不可用，请导出","Cannot save · Export"):valid?say("已恢复本机练习","Draft restored"):''
    ready=true
    setReference(true)
    boards.removeAttribute('aria-busy')
    sheet.hidden=stand.hidden=false
    center()
    const restore=language.state.paper
    if(restore?.key===model.key){
      delete language.state.paper
      if(restore.paired!==paired)pairView()
      widths.pen=restore.pen
      widths.eraser=restore.eraser
      mode(restore.brush)
      if(restore.pan)mode('pan')
      opacity.value=restore.opacity
      if(lines)guides.setAttribute('aria-pressed',restore.guides)
      setReference(restore.show)
      zoom=restore.zoom;x=restore.x;y=restore.y
      layout()
    }
    replay()
  }

  const kindLabels={art:say("馆藏","Collection"),story:say("旅行造型","Travel portrait"),study:say("画法研究","Style study"),sketch:say("铅笔肖像","Pencil portrait")}
  const subjectWords={pattern:'pattern ornament motif border 花纹 纹饰 图案 装饰 花边 代表性花纹',architecture:'architecture building 建筑物 建筑画',painting:'painting art 绘画',object:'object ceramics craft 器物 陶瓷 工艺',photo:'photo photography 照片 摄影'}
  const names=templates.map(t=>searchText([
    window.referenceNames?.[t.key]||[t.title,t.artist,t.era,t.volumeName,t.reference,t.label].join(' '),
    t.id,kindLabels[t.kind],subjectWords[t.subject]
  ].join(' ')))
  function showList(){
    const kind=$('#model-kind').value,era=$('#model-era').value
    const q=searchText($('#model-search').value)
    const models=templates.filter((t,i)=>(!era||era===t.id||era===t.volume)&&(!kind||(kind==='draft'?draftKeys.has(t.key):kind===t.kind||kind===t.subject))&&names[i].includes(q))
    $('#model-count').textContent=models.length?say("共 ","References · ")+models.length+say(' 张',''):say("未找到匹配的底图。可以换个筛选条件。","No matches. Try another filter.")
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
      small.textContent=(draftKeys.has(t.key)?say("已画 · ","Drawn · "):'')+t.era+' · '+(t.label||kindLabels[t.kind])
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
      if(!blob){notify(say("未能生成图片，请重试。","Could not export the image. Please try again."));return}
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download=title+say("-线稿-","-drawing-")+(white?say("白纸","paper"):say("透明","transparent"))+'.png'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    },'image/png')
    $('#export').close()
  }
  $('#transparent').onclick=()=>output(false)
  $('#white').onclick=()=>output(true)
  mode('pen')
  const entryKey=location.hash.slice(1)
  language.onSwitch(async data=>{
    if(!ready)return
    finishStroke(true)
    await Promise.all(writing)
    if(Sketchbook.pending(model.key)&&!confirm(say('当前线稿还没保存。切换语言可能丢失笔迹。仍要切换吗？','This sketch is not saved. Switching languages may lose strokes. Switch anyway?')))return false
    data.paper={key:model.key,paired,pen:widths.pen,eraser:widths.eraser,brush,pan:tool==='pan',opacity:opacity.value,
      guides:guides.getAttribute('aria-pressed')==='true',show,zoom,x,y}
  })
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
