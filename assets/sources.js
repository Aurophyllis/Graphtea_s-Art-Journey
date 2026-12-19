'use strict'
;(()=>{
  const {$,all}=Museum
  const jump=$('#source-jump')
  const eras=all('.dossier[id^=era-]')
  jump.onchange=()=>{location.hash='era-'+jump.value}
  jump.disabled=false
  function mark(){
    const current=eras.filter(s=>s.getBoundingClientRect().top<=155).at(-1)
    jump.value=current?current.id.slice(4):'01'
  }
  window.addEventListener('scroll',mark,{passive:true})
  mark()
})()
