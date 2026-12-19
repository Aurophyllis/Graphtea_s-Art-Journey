'use strict'
// Both sets of pages work without scripts. Keep route state when the reader changes language.
const isEnglish=document.documentElement.lang==='en'
const say=(zh,en)=>isEnglish?en:zh
const assetBase=say('','../')
// Accept both scripts, unaccented names and pasted full-width punctuation.
const searchText=s=>s.toLowerCase().normalize('NFKD').replace(/[\p{M}\s·，。、\-–—’'《》]/gu,'')
const language=(()=>{
  const link=document.querySelector('[data-language]')
  const key='graphtea.language.v1',transfer='graphtea.transfer.v1'
  const state={}
  const handlers=[]
  const next=new URL(link.href)
  const update=()=>{
    next.search=location.search
    next.searchParams.delete('lang')
    next.hash=location.hash
    link.href=next.href
  }
  const file=location.pathname.split('/').pop()||'index.html'
  const requested=new URLSearchParams(location.search).get('lang')
  let saved
  try{saved=localStorage.getItem(key)}catch{}
  update()
  // Existing links always keep their language. Only the unqualified museum entrance
  // remembers an explicit choice. A query override also works with shared deep links.
  if(['en','zh','zh-CN'].includes(requested)){
    const target=requested==='en'?'en':'zh-CN'
    try{localStorage.setItem(key,target)}catch{}
    if(target!==document.documentElement.lang)location.replace(next.href)
    else {
      const here=new URL(location.href)
      here.searchParams.delete('lang')
      history.replaceState(history.state,'',here.href)
    }
  }else if(!isEnglish&&saved==='en'&&location.pathname.endsWith('/')&&!location.hash&&!location.search){
    location.replace(next.href)
  }
  try{
    const value=JSON.parse(sessionStorage.getItem(transfer))
    if(value?.file===file&&value.lang===document.documentElement.lang&&Date.now()-value.time<60000){
      Object.assign(state,value.data)
      sessionStorage.removeItem(transfer)
    }
  }catch{}
  for(const event of ['hashchange','pageshow','popstate'])window.addEventListener(event,update)
  for(const event of ['pointerenter','pointerdown','focus','contextmenu'])link.addEventListener(event,update)
  link.addEventListener('click',async e=>{
    update()
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
    e.preventDefault()
    const data={}
    for(const save of handlers)if(await save(data)===false)return
    const lang=link.dataset.language
    try{localStorage.setItem(key,lang)}catch{}
    try{sessionStorage.setItem(transfer,JSON.stringify({lang,file,time:Date.now(),data}))}catch{}
    location.assign(next.href)
  })
  return {state,onSwitch:fn=>handlers.push(fn),update}
})()
