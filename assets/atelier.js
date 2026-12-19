'use strict'
;(()=>{
  const {$,all}=Museum
  const select=$('#pick-lab')
  const labs=all('.activity')
  const links=all('[data-exercise]')
  const field=$('#field')
  function selectLab(id,scroll=false){
    const current=labs.find(el=>el.id==='lab-'+id)||labs[0]
    const key=current.id.slice(4)
    labs.forEach(el=>el.hidden=el!==current)
    links.forEach(a=>{
      if(a.dataset.exercise===key)a.setAttribute('aria-current','true')
      else a.removeAttribute('aria-current')
    })
    select.value=key
    if(scroll){
      current.scrollIntoView({block:'start'})
      select.focus({preventScroll:true})
    }
  }
  function change(id){
    if(location.hash!=='#lab-'+id)history.replaceState(null,'','#lab-'+id)
    selectLab(id,true)
  }
  function locate(){
    if(location.hash.startsWith('#lab-'))selectLab(location.hash.slice(5),true)
    else if(!labs.some(el=>!el.hidden))selectLab('15')
  }
  const volume=$('#lab-volume')
  function filter(){
    for(const a of links){
      a.hidden=!!field.value&&a.dataset.field!==field.value||!!volume.value&&a.dataset.volume!==volume.value
    }
    $('#lab-empty').hidden=links.some(a=>!a.hidden)
  }
  field.onchange=volume.onchange=filter
  if(volume.options[language.state.volume])volume.selectedIndex=language.state.volume
  if(field.options[language.state.field])field.selectedIndex=language.state.field
  language.onSwitch(data=>{
    data.field=field.selectedIndex
    data.volume=volume.selectedIndex
  })
  $('#all-labs').onclick=()=>{volume.value='';field.value='';filter();volume.focus()}
  filter()
  select.onchange=()=>change(select.value)
  all('[data-move]').forEach(button=>button.onclick=()=>{
    const i=(select.selectedIndex+Number(button.dataset.move)+labs.length)%labs.length
    change(select.options[i].value)
  })
  for(const a of links)a.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return
    e.preventDefault()
    change(a.dataset.exercise)
  })
  window.addEventListener('hashchange',locate)
  locate()
})()
