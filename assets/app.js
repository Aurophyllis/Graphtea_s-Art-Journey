'use strict'
/* Shared across generated pages, including local file previews. */
const Museum = (() => {
  const $ = (selector,root=document) => root.querySelector(selector)
  const all = (selector,root=document) => [...root.querySelectorAll(selector)]
  const key = 'graphtea.museum.v1'
  const blank = () => ({completed:[], saved:[], recent:[], notes:{}, quizzes:{}, experiments:{}})
  const rooms=new Set(document.body.dataset.rooms.split(' '))
  const valid = id => rooms.has(id)
  function read(){
    try {
      const d=JSON.parse(localStorage.getItem(key))
      if(!d || typeof d!=='object') return blank()
      const ids=(field,ok)=>Array.isArray(d[field])?[...new Set(d[field].filter(ok))]:[]
      const values=(field)=>Object.fromEntries(Object.entries(d[field]||{}).filter(([id])=>valid(id)))
      return {completed:ids('completed',valid),recent:ids('recent',valid),saved:ids('saved',v=>typeof v==='string'&&/^[a-z0-9-]+$/.test(v)),
        notes:values('notes'),quizzes:values('quizzes'),experiments:values('experiments')}
    } catch {return blank()}
  }
  const state=read()
  let noticeId
  function notify(text){
    clearTimeout(noticeId)
    $('#notice').textContent=text
    noticeId=setTimeout(()=>{$('#notice').textContent=''},3000)
  }
  function persist(){
    try {
      localStorage.setItem(key,JSON.stringify(state))
      return true
    } catch {
      notify(say("浏览器没有保存记录。请允许本站使用本地存储。","Your browser could not save your progress. Allow site storage to keep it."))
      return false
    }
  }
  function sync(){
    all('.progress').forEach(el=>{
      const {first,last}=el.dataset
      const count=state.completed.filter(id=>+id>=+first&&+id<=+last).length
      $('[data-count]',el).textContent=count
      $('progress',el).value=count
    })
    all('[data-complete]').forEach(btn=>{
      const done=state.completed.includes(btn.dataset.complete)
      btn.setAttribute('aria-pressed',done)
      $('span',btn).textContent=done?say("已完成 · 撤销标记","Completed · Undo"):say("完成本厅巡礼","Mark gallery complete")
    })
    all('[data-state]').forEach(node=>{
      const id=node.dataset.state
      const done=state.completed.includes(id)
      node.classList.toggle('is-complete',done)
      const status=$('[data-status]',node)
      if(status)status.textContent=done?say("已完成","Completed"):state.recent.includes(id)?say("参观中","In progress"):''
    })
    all('[data-save]').forEach(btn=>{
      const value=state.saved.includes(btn.dataset.save)
      btn.setAttribute('aria-pressed',value)
      $('span',btn).textContent=value?say("已收藏","Saved"):say("收藏","Save")
    })
    const resume = state.recent[0]
    all('[data-resume]').forEach(a=>{
      if (resume) {
        a.href='gallery-'+resume+'.html'
        $('span',a).textContent=say("继续巡礼","Resume visit")
      }
    })
    document.dispatchEvent(new CustomEvent('museumchange'))
  }
  function toggle(field,id,names) {
    const i=state[field].indexOf(id)
    if (i<0) state[field].push(id)
    else state[field].splice(i,1)
    if(persist()) notify(names[i<0?0:1])
    sync()
  }
  function initMenu(){
    const nav=$('#navigation')
    const menu=$('.menu')
    const set=open=>{
      nav.classList.toggle('open',open)
      menu.setAttribute('aria-expanded',open)
      menu.setAttribute('aria-label',open?say("收起主导航","Close navigation"):say("展开主导航","Open navigation"))
    }
    menu.addEventListener('click',()=>{
      const open=!nav.classList.contains('open')
      set(open)
      if(open)$('a',nav).focus({preventScroll:true})
    })
    document.addEventListener('click',e=>{
      if(!menu.contains(e.target))set(false)
    })
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape' && nav.classList.contains('open')){set(false);menu.focus()}
    })
    document.addEventListener('focusin',e=>{
      if(!nav.contains(e.target)&&!menu.contains(e.target))set(false)
    })
  }
  function initSearch(){
    const dialog=$('#search'), field=$('input',dialog), list=$('#matches')
    const data=window.museumIndex||[]
    // The two editions share destinations. Skip filenames and thumbnail paths in text searches.
    const index=data.map(([title,subtitle,,,category,keywords])=>searchText([title,subtitle,category,keywords].join(' ')))
    function showResults(){
      const query=searchText(field.value)
      const hits=query?data.filter((_,i)=>index[i].includes(query)):data.filter(r=>r[4]===say("展厅","Gallery"))
      $('#match-count').textContent=query?(hits.length?say(`找到 ${hits.length} 项`,`${hits.length} result${hits.length===1?"":"s"}`):say("没有找到相关内容，请换一个关键词。","No matches. Try another search.")):say("按时期进入展厅","Browse by period")
      list.replaceChildren()
      for(const [title,subtitle,path,img] of hits){
        const a=document.createElement('a')
        a.href=path
        const pic=document.createElement('img')
        pic.src=img
        pic.alt=''
        pic.loading='lazy'
        const text=document.createElement('span'),caption=document.createElement('small')
        text.textContent=title
        caption.textContent=subtitle
        text.append(caption)
        a.append(pic,text)
        a.addEventListener('click',()=>dialog.close())
        list.append(a)
      }
      list.scrollTop=0
    }
    function search(){
      field.value=''
      showResults()
      dialog.showModal()
      field.focus()
    }
    field.addEventListener('input',showResults)
    field.addEventListener('keydown',event=>{
      if(event.key==='Enter' && !event.isComposing) $('a',list)?.click()
    })
    $('[data-search]').addEventListener('click',search)
    document.addEventListener('keydown',e=>{
      if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,textarea,select')&&!$('dialog[open]')) {
        e.preventDefault()
        search()
      }
    })
  }
  function initViewer(){
    const viewer=$('#viewer'), stage=$('.view-stage'), art=new Image(), range=$('#zoom')
    art.draggable=false
    let x=0,y=0,z=1,drag,lastPinch=0
    const clamp=(v,limit)=>Math.min(limit,Math.max(-limit,v))
    function render(){
      const w=stage.clientWidth,h=stage.clientHeight
      if(art.naturalWidth){
        const fit=Math.min(w/art.naturalWidth,h/art.naturalHeight)
        x=clamp(x,Math.max(0,(fit*art.naturalWidth*z-w)/2))
        y=clamp(y,Math.max(0,(fit*art.naturalHeight*z-h)/2))
      }
      art.style.transform=`translate3d(${x}px,${y}px,0) scale(${z})`
      stage.classList.toggle('zoomed',z>1)
      range.value=z
      $('output',viewer).textContent=Math.round(z*100)+'%'
      $('[data-zoom="-0.5"]').disabled=z===1
      $('[data-zoom="0.5"]').disabled=z===5
    }
    function zoom(val,cx=0,cy=0){
      const old=z
      z=Math.min(5,Math.max(1,val))
      x=cx-(cx-x)*z/old
      y=cy-(cy-y)*z/old
      render()
    }
    function at(event,value) {
      const r=stage.getBoundingClientRect()
      zoom(value,event.clientX-r.left-r.width/2,event.clientY-r.top-r.height/2)
    }
    const touches=new Map()
    const span=()=>{
      const [a,b]=touches.values()
      return Math.hypot(b.x-a.x,b.y-a.y)
    }
    stage.addEventListener('pointerdown',e=>{
      stage.setPointerCapture(e.pointerId)
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
      drag={dx:e.clientX-x,dy:e.clientY-y}
      if(touches.size===2)lastPinch=span()
    })
    stage.addEventListener('pointermove',e=>{
      if(!touches.has(e.pointerId))return
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
      if(touches.size===2){
        const d=span()
        if(lastPinch>0)zoom(z*d/lastPinch)
        lastPinch=d
      }else if(drag && z>1){
        x=e.clientX-drag.dx
        y=e.clientY-drag.dy
        render()
      }
    })
    function stop(e){touches.delete(e.pointerId);drag=null}
    stage.addEventListener('lostpointercapture',stop)
    stage.addEventListener('pointercancel',stop)
    stage.addEventListener('dblclick',e=>at(e,z>1?1:2.5))
    stage.addEventListener('wheel',e=>{e.preventDefault();at(e,z*Math.exp(-.002*e.deltaY))},{passive:false})
    viewer.addEventListener('keydown',e=>{
      if(e.target===range)return
      const offsets={ArrowRight:[-45,0],ArrowLeft:[45,0],ArrowDown:[0,-45],ArrowUp:[0,45]}
      if(offsets[e.key]){
        e.preventDefault()
        const [a,b]=offsets[e.key]
        x+=a;y+=b;render()
      }
      if(e.key==='+'||e.key==='=')zoom(z+.5)
      if(e.key==='-')zoom(z-.5)
      if(e.key==='0')zoom(1)
    })
    viewer.addEventListener('close',()=>{drag=null;touches.clear()})
    all('[data-zoom]').forEach(btn=>btn.addEventListener('click',()=>{
      if(btn.dataset.zoom==='reset'){x=0;y=0;zoom(1)}
      else zoom(z+Number(btn.dataset.zoom))
    }))
    range.addEventListener('input',()=>zoom(range.valueAsNumber))
    art.addEventListener('load',render)
    window.addEventListener('resize',()=>{if(viewer.open)render()})
    return btn=>{
      const name=btn.dataset.title
      $('#view-title').textContent=name
      const link=$('#view-trace')
      const source=/^(?:\.\.\/)?assets\/(art|guide|fifth)\/([a-z0-9-]+)\.webp$/.exec(btn.dataset.full)
      link.hidden=!source
      if(source){
        const from=['wardrobe','journal','atelier'].find(n=>document.body.classList.contains('page-'+n))||'room'
        const look=btn.closest('.look,.comparison-panel')?.querySelector('.draw-link')
        link.href=look?.getAttribute('href')||'trace.html?from='+from+'#'+source[1]+'-'+source[2]
      }
      viewer.classList.toggle('muted',!!btn.closest('#pair-display.muted'))
      art.alt=btn.closest('figure,.art-stage,.look')?.querySelector('img')?.alt||name
      art.src=btn.dataset.full
      if(!art.isConnected)stage.append(art)
      x=0;y=0;z=1
      viewer.showModal()
      render()
    }
  }
  initMenu()
  initSearch()
  const view=initViewer()
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const d=btn.dataset
    if(d.full)view(btn)
    if(d.close!==undefined)btn.closest('dialog').close()
    if(d.save)toggle('saved',d.save,[say("已收入巡礼手册","Saved to your journal"),say("已从收藏中移除","Removed from favourites")])
    if(d.complete)toggle('completed',d.complete,[say("已记入本卷进度","Gallery complete"),say("已撤销本厅的完成标记","Completion undone")])
  })
  all('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
  }))
  function update(){
    Object.assign(state,read())
    sync()
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)update()})
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)update()})
  sync()
  return {$,all,notify,persist,sync,state}
})()
