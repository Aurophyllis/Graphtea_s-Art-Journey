'use strict'
;(()=>{
 const {$,all,state}=Museum
 const data=JSON.parse($('#life-data').textContent)
 const index=new Map(data.items.map(([id,title,pic,prompt])=>[id,{title,pic,prompt}]))
 const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 let lines=[],selected=-1
 const fmt=new Intl.DateTimeFormat(say('zh-CN','en-GB'),{dateStyle:'medium',timeStyle:'short'})
 function show(){
   const moments=Keepsake.moments().filter(r=>index.has(r.id)).reverse()
   const seen=new Set(moments.map(r=>r.id))
   const notes=data.items.flatMap(([id])=>typeof state.notes[id]==='string'&&state.notes[id].trim()&&!moments.some(r=>r.id===id&&r.note===state.notes[id].trim())?[{id,note:state.notes[id],senses:[]}]:[])
   const flowers=Keepsake.flowers()
   const rows=[...moments,...notes].map(r=>({...r,...index.get(r.id),url:'gallery-'+r.id+'.html#reflection'}))
   for(const [id,title,pic]of data.flowers){
    const f=flowers[id]
    if(!f||(!f.notes.some(s=>s.trim())&&!f.points.some(Boolean)))continue
    const text=f.notes.map((s,i)=>[i?say('再看','Second look'):say('第一眼','First glance'),s,f.points[i]?.map(v=>Math.round(v*100)+'%').join(' · ')].filter(Boolean).join('　')).join('\n')
    rows.push({title:f.open?title:say('未揭签的花','Unrevealed flower'),pic,url:'flowers.html#'+id,note:text,senses:[],flower:true})
   }
   for(const id of state.saved){
    if(id.startsWith('topic-')){
     const code=id.slice(6),topic=index.get(code)
     if(topic)rows.push({...topic,id:code,url:'gallery-'+code+'.html',saved:true,senses:[]})
    }else{
     const info=data.works.find(w=>w[0]===id)
     if(info)rows.push({title:info[1],id:info[2],pic:assetBase+'assets/art/'+id+'-sm.webp',url:'gallery-'+info[2]+'.html#work-'+id,saved:true,senses:[]})
    }
   }
   const counts=data.senses.map((_,i)=>moments.filter(r=>r.senses.includes(i)).length)
   if(!counts[selected])selected=-1
   $('#life-stats').innerHTML=moments.length?`<p>${say('你在 '+seen.size+' 座展厅主动留下了 '+moments.length+' 次感受。','You kept '+moments.length+' impressions across '+seen.size+' galleries.')}</p><div class="sense-row">${[say('全部','All'),...data.senses].map((name,n)=>n&&!counts[n-1]?'':`<button data-filter="${n-1}" aria-pressed="${selected===n-1}">${name}${n?' · '+counts[n-1]:''}</button>`).join('')}</div>`:''
   for(const b of all('[data-filter]'))b.onclick=()=>{selected=Number(b.dataset.filter);show();$('[data-filter="'+selected+'"]').focus()}
   $('#life-empty').hidden=rows.length>0
   $('#export-life').disabled=$('#print-life').disabled=!rows.length
   lines=[document.title,'']
   const next=new Map()
   $('#life-list').innerHTML=rows.filter(r=>selected===-1||r.senses.includes(selected)).map(r=>{
    const tags=r.senses.filter(n=>Number.isInteger(n)&&data.senses[n]).map(i=>data.senses[i]).join(' · ')
    const lead=r.date?fmt.format(r.date):r.flower?say('花笺','Flowers'):r.saved?say('收藏','Saved'):say('手册笔记','Journal note')
    const distinct=r.date&&next.has(r.id)
    if(r.date)next.set(r.id,r.date)
    const title=(r.id?r.id+' · ':'')+r.title
    lines.push(lead+'　'+title,tags,r.note||'',new URL(r.url,location.href).href,'')
    return `<article class="life-row">
     <a href="${r.url}" aria-label="${html(title)}"><img src="${html(r.pic.startsWith('assets/')?assetBase+r.pic:r.pic)}" loading="lazy" alt=""></a>
     <div><p class="fine">${lead}${distinct?say(' · 上一次的我',' · Earlier visit'):''}</p><h2><a href="${r.url}">${html(title)}</a></h2>
     ${tags?`<strong>${html(tags)}</strong>`:''}
     ${r.note?`<p class="life-note">${html(r.note)}</p>`:''}
     <div class="v5-cross"><a class="plain" href="${r.url}">${say('再看一次','Revisit')} →</a>
     ${r.date?`<button class="plain" data-delete="${r.date}" data-place="${r.id}">${say('删除这一次','Remove moment')}</button>`:''}</div></div></article>`
   }).join('')
   for(const b of all('[data-delete]'))b.onclick=()=>{
    if(!confirm(say('只删除这一次感受？展厅中的观察原文会保留。','Remove this moment? The separate gallery note will remain.')))return
    if(Keepsake.remove(b.dataset.place,Number(b.dataset.delete)))show()
    else Museum.notify(say('删除未能保存','Could not save this change'))
   }
 }
 $('#export-life').onclick=()=>Keepsake.download(say('我的审美史.txt','My-history-of-looking.txt'),lines)
 $('#print-life').onclick=()=>{for(const img of all('.life-row img'))img.loading='eager';Promise.allSettled(all('.life-row img').map(img=>img.decode())).then(()=>window.print())}
 language.onSwitch(d=>d.filter=selected)
 if(Number.isInteger(language.state.filter))selected=language.state.filter
 document.addEventListener('museumchange',show)
 window.addEventListener('storage',show)
 show()
})()
