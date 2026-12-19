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
  if(!jump){
    if(filters[language.state.category])filters[language.state.category].click()
    language.onSwitch(data=>{data.category=filters.findIndex(btn=>btn.getAttribute('aria-pressed')==='true')})
    return
  }
  const dates=$('#centuries')
  const compareDate=()=>all('[data-same-time]').forEach(el=>el.hidden=el.dataset.sameTime!==dates.value)
  dates.onchange=compareDate
  dates.disabled=false
  if(dates.options[language.state.dates])dates.selectedIndex=language.state.dates
  compareDate()
  $('#parallel-time').open=language.state.open??location.hash==='#parallel-time'
  language.onSwitch(data=>{
    data.dates=dates.selectedIndex
    data.open=$('#parallel-time').open
    data.window=tabs.findIndex(btn=>btn.getAttribute('aria-pressed')==='true')
  })
  function range(btn){
    tabs.forEach(el=>{
      el.setAttribute('aria-pressed',btn===el)
      $('#span-'+el.dataset.window).hidden=el!==btn
    })
  }
  tabs.forEach(btn=>btn.addEventListener('click',()=>range(btn)))
  if(tabs[language.state.window])range(tabs[language.state.window])
  const stops=all('.itinerary li')
  function go(id){
    const option=[...jump.options].find(o=>o.value===id)
    if(!option)return
    const hash='#period-'+id
    if(!stops.some(el=>'#'+el.id===hash)){
      location.href=option.dataset.timeline+hash
      return
    }
    jump.value=id
    const hits=tabs.filter(btn=>$('#span-'+btn.dataset.window+' a[href="'+hash+'"]'))
    const keep=hits.find(btn=>btn.getAttribute('aria-pressed')==='true')
    if(hits.length&&!keep)range(hits[0])
    if(location.hash!==hash)location.hash=hash
  }
  const follow=()=>go(location.hash.match(/^#period-(\d\d)$/)?.[1])
  follow()
  window.addEventListener('hashchange',follow)
  jump.addEventListener('change',()=>go(jump.value))
  jump.disabled=false
  let ticking=false
  function sync(){
    ticking=false
    if(document.activeElement===jump)return
    const visible=stops.filter(el=>el.getBoundingClientRect().top<innerHeight*.45)
    jump.value=visible.at(-1)?.dataset.state||stops[0].dataset.state
  }
  window.addEventListener('scroll',()=>{
    if(!ticking){ticking=true;requestAnimationFrame(sync)}
  },{passive:true})
  jump.addEventListener('blur',sync)
})()
