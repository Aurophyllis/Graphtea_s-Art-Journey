'use strict'
;(()=>{
  const {$,all,state}=Museum
  const models=JSON.parse($('#drawing-index').textContent)
  const correct=JSON.parse($('#keys').textContent)
  const tiles=all('.ledger a[data-state]')
  function update(){
    all('[data-favourite]').forEach(node=>node.hidden=!state.saved.includes(node.dataset.favourite))
    $('#empty-saved').hidden=!!$('[data-favourite]:not([hidden])')
    all('[data-note]').forEach(node=>{
      const value=state.notes[node.dataset.note]
      node.hidden=typeof value!=='string'||!value.trim()
      $('.note',node).textContent=node.hidden?'':value
    })
    const notes=!!$('[data-note]:not([hidden])')
    $('#empty-notes').hidden=notes
    $('#export-notes').disabled=!notes
    let right=0,tried=0,trials=0
    tiles.forEach((a,i)=>{
      const id=a.dataset.state
      const answers=state.quizzes[id]||[]
      correct[i].forEach((key,index)=>{
        if(typeof answers[index]!=='string')return
        tried++
        if(String(key)===answers[index])right++
      })
      if(state.experiments[id])trials++
      if(!state.completed.includes(id)&&state.recent[0]===id)$('[data-status]',a).textContent='最近参观'
    })
    const message=state.completed.length===tiles.length?'第一卷巡礼完成。':state.completed.length?'已完成 '+state.completed.length+' 厅。':'读到展厅末尾，可自行标记完成。'
    $('#report').textContent=message+'已尝试 '+trials+' 项实验，回答 '+tried+' 道题'+(tried?'，其中 '+right+' 道答对。':'。')
  }
  $('#export-notes').onclick=()=>{
    const text=['Graphtea 的艺术史巡礼　·　第一卷观察手记']
    for(const entry of all('[data-note]:not([hidden])')){
      text.push('',entry.dataset.note+'　'+entry.dataset.label,$('.fine',entry).textContent,'',$('.note',entry).textContent,'')
    }
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(['\ufeff'+text.join('\r\n')],{type:'text/plain;charset=utf-8'}))
    link.download='Graphtea-第一卷观察手记.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  document.addEventListener('museumchange',update)
  update()

  const shelf=$('#sketches')
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue
      const canvas=entry.target
      observer.unobserve(canvas)
      sketch(canvas)
    }
  },{rootMargin:'480px'})
  async function sketch(canvas){
    const draft=await Sketchbook.load(canvas.dataset.key).catch(()=>null)
    if(!draft||!canvas.isConnected)return
    const {width,height,strokes}=draft
    if(!Array.isArray(strokes)||!width||!height)return
    const ctx=canvas.getContext('2d')
    const s=Math.min((canvas.width-14)/width,(canvas.height-14)/height)
    ctx.setTransform(s,0,0,s,(canvas.width-width*s)/2,(canvas.height-height*s)/2)
    ctx.beginPath()
    ctx.rect(0,0,width,height)
    ctx.clip()
    for(const line of strokes)Sketchbook.paint(ctx,line)
  }
  let lastRead=0
  async function drafts(){
    const request=++lastRead
    const keys=await Sketchbook.keys()
    if(lastRead!==request)return
    const studies=models.filter(m=>keys.has(m.key))
    observer.disconnect()
    shelf.replaceChildren()
    $('#drawing-state').textContent=studies.length?'共 '+studies.length+' 张。选择线稿继续画，也可以进入画布导出 PNG。':'还没有保存的线稿。选张底图落下第一笔，就会在这里看见它。'
    for(const {key,era,title} of studies){
      const a=document.createElement('a')
      a.href='trace.html?from=journal#'+key
      const canvas=document.createElement('canvas')
      canvas.width=650;canvas.height=500
      canvas.setAttribute('aria-hidden','true')
      canvas.dataset.key=key
      const name=document.createElement('h3')
      name.textContent=title
      const info=document.createElement('p')
      info.className='fine'
      info.textContent=era+' · 继续描摹'
      a.append(canvas,name,info)
      shelf.append(a)
      observer.observe(canvas)
    }
  }
  drafts()
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')drafts()})
  window.addEventListener('pageshow',e=>{if(e.persisted)drafts()})
})()
