'use strict'
;(()=>{
  const {$,all}=Museum
  const filters=all('[data-part]')
  filters.forEach(btn=>btn.addEventListener('click',()=>{
    filters.forEach(el=>el.setAttribute('aria-pressed',el===btn))
    all('[data-part-id]').forEach(el=>el.hidden=btn.dataset.part!=='all'&&el.dataset.partId!==btn.dataset.part)
  }))
  const tabs=all('[data-window]')
  const jump=$('#jump')
  if(!jump)return
  function range(btn){
    tabs.forEach(el=>{
      el.setAttribute('aria-pressed',btn===el)
      $('#span-'+el.dataset.window).hidden=el!==btn
    })
  }
  tabs.forEach(btn=>btn.addEventListener('click',()=>range(btn)))
  const stops=all('.itinerary li')
  const position=stops.findIndex(el=>'#'+el.id===location.hash)
  if(position!==-1){
    jump.value=stops[position].dataset.state
    range(tabs[position<4?0:position<7?1:position<11?2:3])
  }
  jump.addEventListener('change',()=>{
    location.hash='period-'+jump.value
  })
  jump.disabled=false
  let ticking=false
  function sync(){
    ticking=false
    if(document.activeElement===jump)return
    const visible=stops.filter(el=>el.getBoundingClientRect().top<innerHeight*.45)
    jump.value=visible.at(-1)?.dataset.state||'01'
  }
  window.addEventListener('scroll',()=>{
    if(!ticking){ticking=true;requestAnimationFrame(sync)}
  },{passive:true})
  jump.addEventListener('blur',sync)
})()
