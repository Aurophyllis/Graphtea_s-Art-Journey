'use strict'
// Existing drafts live in the original journal. Visitors explicitly date a new observation.
const Keepsake=(()=>{
 const key='graphtea.moments.v1',prefix='graphtea.flower.v1.'
 function read(name,empty){try{return JSON.parse(localStorage.getItem(name))??empty}catch{return empty}}
 function write(name,value){try{localStorage.setItem(name,JSON.stringify(value));return true}catch{return false}}
 function moments(){
  const rows=read(key,[])
  return Array.isArray(rows)?rows.filter(r=>r&&/^\d\d$/.test(r.id)&&Array.isArray(r.senses)&&typeof r.note==='string'&&Number.isSafeInteger(r.date)&&Math.abs(r.date)<8640000000000000):[]
 }
 function flowers(){
  const kept={}
  for(const name of ['korin','morris','mucha','redon','monet']){
   const value=read(prefix+name)
   if(!Array.isArray(value?.notes)||value.notes.length!==2||!value.notes.every(s=>typeof s==='string')||!Array.isArray(value.points)||value.points.length!==2)continue
   if(!value.points.every(p=>p===null||Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))continue
   kept[name]=value
  }
  return kept
 }
 function download(name,lines){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}))
  link.download=name
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(link.href),20000)
 }
 const input=document.querySelector('[data-takeaway]')
 if(input){
  const id=input.dataset.takeaway,choices=[...input.querySelectorAll('[data-sense]')],status=document.querySelector('#moment-state')
  const chosen=()=>choices.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>Number(b.dataset.sense))
  const display=()=>{const count=moments().filter(r=>r.id===id).length;status.textContent=count?say('这次旅程已留下 '+count+' 次感受。',count+' impressions kept in this gallery.'):''}
  for(const button of choices){
   if(language.state.senses?.includes(Number(button.dataset.sense)))button.setAttribute('aria-pressed','true')
   button.onclick=()=>button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true')
  }
  language.onSwitch(store=>{store.senses=chosen()})
  document.querySelector('#keep-moment').onclick=()=>{
   const note=document.querySelector('#note').value.trim()
   const senses=chosen()
   if(!senses.length&&!note){status.textContent=say('先选一个词或写下此刻的感觉。','Choose a word or write a note first.');return}
   const list=moments()
   const last=list.at(-1)
   if(last?.id===id&&last.note===note&&String(last.senses)===String(senses)&&Date.now()-last.date<5000){display();return}
   list.push({date:Date.now(),note,id,senses})
   if(!write(key,list)){status.textContent=say('浏览器未能保存，请先复制文字。','Could not save. Please copy your words.');return}
   display()
  }
  display()
 }
 return {moments,download,flowers,flower:(name,item)=>write(prefix+name,item),remove:(id,time)=>write(key,moments().filter(row=>row.id!==id||row.date!==time))}
})()
