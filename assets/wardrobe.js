'use strict'
;(()=>{
  const {$,all}=Museum
  const stage=$('#display')
  const views=all('.look')
  const compare=$('#compare-looks')
  const volume=$('#album-volume')
  if(volume.options[language.state.volume])volume.selectedIndex=language.state.volume
  language.onSwitch(data=>{
    data.volume=volume.selectedIndex
    data.study=$('[data-collection="study"]').getAttribute('aria-pressed')==='true'
  })
  volume.onchange=()=>all('[data-select]').forEach(a=>{a.hidden=!!volume.value&&volume.value!==a.dataset.volume})
  volume.onchange()
  const perPage=views[0].querySelector('select').options.length
  const canonical=n=>String((n-1+perPage)%perPage+1).padStart(2,'0')
  const initial='15'
  let ids=[initial,'16'],paired=false
  const switchEdition=key=>key.endsWith('-study')?key.slice(0,2):key+'-study'
  const valid=key=>key&&/^(\d{2})(-study)?$/.test(key)&&document.getElementById('plate-'+key)
  const period=key=>key.slice(0,2)
  const study=key=>key.endsWith('-study')
  function updateView(panel,key){
    if(panel.dataset.key===key)return
    const artwork=$('#plate-'+key)
    $('.plate',panel).replaceChildren(artwork.content.cloneNode(true))
    panel.dataset.key=key
    $('select',panel).value=period(key)
    all('[data-version]',panel).forEach(button=>button.setAttribute('aria-pressed',study(key)===(button.dataset.version==='study')))
  }
  function album(isStudy){
    all('[data-collection]').forEach(button=>button.setAttribute('aria-pressed',isStudy===(button.dataset.collection==='study')))
    all('[data-select]').forEach(link=>{
      const id=link.dataset.select
      const key=id+(isStudy?'-study':'')
      link.href='#look-'+key
      const pic=$('img',link)
      const src=assetBase+'assets/guide/'+id+(isStudy?'':'-story')+'-sm.webp'
      if(pic.getAttribute('src')!==src)pic.src=src
      const tpl=$('#plate-'+key)
      pic.alt=$('img',tpl.content).alt
      link.title=tpl.dataset.name
      if(ids[0]===key||paired&&ids[1]===key)link.setAttribute('aria-current','true')
      else link.removeAttribute('aria-current')
    })
  }
  function draw(){
    stage.classList.toggle('paired',paired)
    compare.setAttribute('aria-pressed',paired)
    $('span',compare).textContent=paired?say("退出比较","Exit comparison"):say("并置比较","Compare")
    views[1].hidden=!paired
    updateView(views[0],ids[0])
    if(paired)updateView(views[1],ids[1])
    for(const panel of views.slice(0,paired?2:1)){
      const link=$('.draw-link',panel)
      const pair=paired?'&pair='+ids.join('-'):''
      link.href='trace.html?from=wardrobe'+pair+link.hash
    }
    album(study(ids[0]))
    $('#look-message').textContent=ids.slice(0,paired?2:1).map(k=>$('#plate-'+k).dataset.name).join(say(" 与 "," and "))
  }
  function update(push=false){
    const hash=paired?'#compare-'+ids.join('-'):'#look-'+ids[0]
    if(location.hash!==hash)history[push?'pushState':'replaceState'](null,'',hash)
    draw()
  }
  function readLocation(){
    const hash=location.hash
    const match=hash.match(/^#compare-(\d{2}(?:-study)?)-(\d{2}(?:-study)?)$/)
    paired=!!(match&&valid(match[1])&&valid(match[2]))
    if(paired)ids=match.slice(1)
    else if(hash!=='#album')ids[0]=valid(hash.slice(6))&&hash.startsWith('#look-')?hash.slice(6):initial
    if(ids[0]===ids[1])ids[1]=switchEdition(ids[0])
    draw()
  }
  function change(side,key){
    ids[side]=key
    if(paired&&ids[0]===ids[1])ids[1-side]=switchEdition(key)
    update()
  }
  for(const [side,panel] of views.entries()){
    const setPeriod=id=>change(side,id+(study(ids[side])?'-study':''))
    for(const b of all('[data-version]',panel)){
      b.onclick=()=>change(side,period(ids[side])+(b.dataset.version==='study'?'-study':''))
    }
    for(const b of all('[data-step]',panel)){
      b.onclick=()=>setPeriod(canonical(Number(period(ids[side]))+Number(b.dataset.step)))
    }
    const select=$('select',panel)
    select.onchange=e=>setPeriod(e.target.value)
    select.disabled=false
  }
  compare.onclick=()=>{
    paired=!paired
    if(paired&&ids[1]===ids[0])ids[1]=switchEdition(ids[0])
    update(true)
  }
  all('[data-collection]').forEach(button=>button.onclick=()=>album(button.dataset.collection==='study'))
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[data-select],a.solo')
    if(!a||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
    e.preventDefault()
    ids[0]=a.hash.slice(6);paired=false;update(true)
    stage.scrollIntoView({block:'start'})
    $('select',views[0]).focus({preventScroll:true})
  })
  window.addEventListener('hashchange',()=>{if(location.hash!=='#album')readLocation()})
  readLocation()
  if(language.state.study!==undefined)album(language.state.study)
})()
