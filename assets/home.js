'use strict'
;(()=>{
  const {$,all}=Museum
  const rail=$('#featured'), shifts=all('[data-shift]')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const bounds=()=>{
    shifts[0].disabled=rail.scrollLeft<2
    shifts[1].disabled=Math.ceil(rail.scrollLeft+rail.clientWidth)>=rail.scrollWidth-1
  }
  shifts.forEach(b=>b.addEventListener('click',()=>{
    const stride=rail.children[1].offsetLeft-rail.children[0].offsetLeft
    const step=Math.round((rail.clientWidth+parseFloat(getComputedStyle(rail).columnGap))/stride)
    rail.scrollBy({left:Number(b.dataset.shift)*Math.max(1,step)*stride,behavior:reduce.matches?'instant':'smooth'})
  }))
  rail.addEventListener('scroll',bounds,{passive:true})
  new ResizeObserver(bounds).observe(rail)
  bounds()
  const picks=all('[data-current]')
  picks.forEach(pick=>pick.addEventListener('click',()=>{
    picks.forEach(b=>{
      b.setAttribute('aria-pressed',b===pick)
      $('#river-'+b.dataset.current).hidden=b!==pick
    })
  }))
  all('[data-river]').forEach(panel=>{
  const stops=all('[data-stop]',panel)
  function go(btn) {
    const id=btn.dataset.stop
    stops.forEach(el=>{
      el.setAttribute('aria-pressed',el===btn)
      $('#stop-'+el.dataset.stop).hidden=el!==btn
    })
    const track=$('.river-scroll',panel)
    if(track.scrollWidth>track.clientWidth){
      track.scrollTo({left:btn.offsetLeft-(track.clientWidth-btn.clientWidth)/2,behavior:reduce.matches?'instant':'smooth'})
    }
  }
  stops.forEach((btn,i)=>{
    btn.addEventListener('click',()=>go(btn))
    btn.addEventListener('keydown',e=>{
      const next={Home:0,End:stops.length-1,ArrowLeft:i-1,ArrowRight:i+1}[e.key]
      if(stops[next]){
        e.preventDefault()
        stops[next].focus({preventScroll:true})
        go(stops[next])
      }
    })
  })
  })
  if(picks[language.state.river])picks[language.state.river].click()
  const stops=all('[data-stop]')
  if(stops[language.state.stop])stops[language.state.stop].click()
  language.onSwitch(data=>{
    data.river=picks.findIndex(b=>b.getAttribute('aria-pressed')==='true')
    data.stop=stops.findIndex(b=>!b.closest('[data-river]').hidden&&b.getAttribute('aria-pressed')==='true')
  })
})()
