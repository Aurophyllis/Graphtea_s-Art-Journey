'use strict'
;(()=>{
 const {$,all,state}=Museum
 if($('#look-pair')){
  const selects=all('[data-outfit]')
  function change(){
   for(const el of selects){
    for(const a of all('[data-outfit-key]',el.closest('section')))a.hidden=a.dataset.outfitKey!==el.value
   }
  }
  function pick(){
   const key=location.hash.slice(1)
   if([...selects[0].options].some(o=>o.value===key)){
    if(selects[1].value===key)selects[1].value=selects[0].value===key?'guide':selects[0].value
    selects[0].value=key
    change()
    $('#look-pair').scrollIntoView({block:'start'})
   }
  }
  for(const el of selects)el.addEventListener('change',()=>{
    change()
    history.replaceState(null,'','#'+selects[0].value)
    language.update()
  })
  for(const link of all('.look-rail a'))link.onclick=e=>{if(link.hash===location.hash){e.preventDefault();pick()}}
  window.addEventListener('hashchange',pick)
  language.onSwitch(data=>{data.outfits=selects.map(s=>s.value)})
  if(language.state.outfits){selects.forEach((s,i)=>s.value=language.state.outfits[i]);change();$('#look-pair').scrollIntoView()}
  else pick()
  return
 }
 const group=$('#v5-group'),sort=$('#v5-sort'),saved=$('#only-saved'),download=$('#download-list'),ul=$('#atlas-list')
 let only=language.state.only||false
 if(language.state.sort)sort.value=language.state.sort
 if(language.state.group)group.value=language.state.group
 const entries=all('#atlas-list li')
 function filter(){
  saved.setAttribute('aria-pressed',only)
  for(const row of entries)row.hidden=(group.value!==''&&row.dataset.theme!==group.value)||(only&&!state.saved.includes('topic-'+row.dataset.state))
  const count=entries.filter(row=>!row.hidden).length
  $('#v5-empty').hidden=count>0
  download.disabled=!count
  $('#v5-count').textContent=say('当前 '+count+' 站',count+' studies')
 }
 function order(){
  const byDate=sort.value==='year'
  ul.classList.toggle('by-time',byDate)
  entries.sort((a,b)=>(byDate?Number(a.dataset.date)-Number(b.dataset.date):0)||Number(a.dataset.state)-Number(b.dataset.state))
  ul.replaceChildren(...entries)
  filter()
 }
 saved.onclick=()=>{only=!only;filter()}
 group.onchange=filter;sort.onchange=order
 download.onclick=()=>Keepsake.download(say('第五卷-参观路线.txt','Volume-V-itinerary.txt'),[document.title,'',...entries.filter(r=>!r.hidden).flatMap(r=>[r.dataset.state+' · '+$('h3',r).textContent,$('.line-date',r).textContent+' · '+$('.fine',r).textContent,$('.atlas-copy p:nth-of-type(3)',r).textContent,$('.atlas-image',r).href,$('.external',r).href,''])])
 language.onSwitch(data=>Object.assign(data,{only,sort:sort.value,group:group.value}))
 document.addEventListener('museumchange',filter)
 order()
 if(/^#period-\d\d$/.test(location.hash))$(location.hash)?.scrollIntoView()
})()
