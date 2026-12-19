'use strict'
;(()=>{
 const {$,all,state,persist,sync}=Museum
 const root=$('[data-stop-id]'),id=root.dataset.stopId
 state.recent=[id,...state.recent.filter(n=>n!==id)]
 persist();sync()
 const note=$('#note')
 note.value=typeof state.notes[id]==='string'?state.notes[id]:''
 note.addEventListener('input',()=>{
  if(note.value.trim())state.notes[id]=note.value
  else delete state.notes[id]
  $('#note-state').textContent=persist()?say('已保存在此浏览器','Saved in this browser'):say('记录未保存，请先复制文字。','Could not save. Copy your text.')
 })
 const lab=$('#lab')
 const touched=()=>{if(!state.experiments[id]){state.experiments[id]=true;persist()}}
 lab.addEventListener('input',touched)
 lab.addEventListener('click',e=>{if(e.target.closest('button,svg,canvas'))touched()})
 const scope=$('[data-study]')
 if(!scope)return
 const board=$('#study-board'),status=$('#study-state'),action=$('#study-act')
 const axes=all('[data-axis]'),initial=axes.map(el=>+el.value),kind=scope.dataset.study
 const data=JSON.parse($('#study-data').textContent),files=data.files.map(file=>file.startsWith('assets/')?assetBase+file:file)
 const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const blue='#364566',rust='#b8553e',jade='#447269',paper='#faf1df',gold='#d7a454',ink='#26213e',mauve='#8c739f'
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const rect=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`
 const circle=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`
 const path=(d,c='none',s='none',w=1,extra='')=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`
 const text=(x,y,words,size,c=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${esc(words)}</text>`
 const group=(transform,body)=>`<g transform="${transform}">${body}</g>`
 const svg=(body,bg=paper,box='0 0 720 440')=>`<svg class="study-art" viewBox="${box}" role="img" aria-label="${esc(board.getAttribute('aria-label'))}" style="background:${bg}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`
 const picture=(i=0,style='')=>`<img class="study-real" alt="${esc(data.alt[i]||say('图版','Study plate'))}" src="${files[i]}" style="${style}" draggable="false">`
 const timed=language.state.fifth
 let walk=timed?.walk||[],marks=timed?.marks||[],route=timed?.route||[],prior=timed?.prior||[],chosen=timed?.chosen??-1
 let different=timed?.different??11,timeout=0,printing=false
 const makerInputs=all('.maker-field input')
 const walkViews=[0,1,2]
 if(timed){
  axes.forEach((el,i)=>{if(timed.axes[i]!=null)el.value=timed.axes[i]})
  makerInputs.forEach((el,i)=>el.value=timed.maker[i]||'')
 }
 language.onSwitch(d=>d.fifth={axes:axes.map(el=>el.value),walk,marks,route,prior,chosen,different,maker:makerInputs.map(el=>el.value)})
 function fold(a){
  if(!$('.panel-pair',board))board.innerHTML=`<div class="panel-pair" role="img" aria-label="${esc(data.alt.join(' '))}">${[1,0].map(n=>`<div class="wing-board">${repeat(6,i=>`<i style="background-image:url(${files[n]});background-position:${20*i}% 50%"></i>`)}</div>`).join('')}</div>`
  const ang=a*Math.PI/180,cs=Math.cos(ang),sn=Math.sin(ang)
  all('.wing-board',board).forEach((el,k)=>{
   const w=el.offsetWidth
   el.style.left=window.innerWidth<=740?'0':(k?-1:1)*w*(1-cs)/2+'px'
   all('i',el).forEach((p,i)=>{
    p.style.transform=`translate3d(${w/2+(i-3)*w/6*cs}px,0,${(i%2?-.5:.5)*sn*w/6}px) rotateY(${i%2?-a:a}deg)`
    p.style.filter='brightness('+(1+(i%2?.12:-.33)*sn)+')'
   })
  })
 }
 function arrangement(){
  const desc=walk.map(k=>axes[0].options[k].textContent)
  status.textContent=desc.join(' → ')||say('先选你的第一景。','Choose your first view.')
  board.innerHTML=`<div class="album-stage">${picture(+axes[0].value)}<div>${walk.map((n,i)=>`<button data-walk="${i}" title="${say('移去此景','Remove view')}" aria-label="${say('移去','Remove ')+esc(desc[i])}">${picture(n)}<span>×</span></button>`).join('')}</div></div>`
  action.disabled=walk.length===3||walk.includes(+axes[0].value)
 }
 function posters(a,b){
  return rect(0,0,720,440,'#ece2bd')+rect(125,42,470,360,'#314a43')+rect(137,54,446,336,'#e4be6b')+rect(145,62,430,320,'#fef6d9')+
   repeat(b,i=>rect(153+i*411/b,73,400/b-6,15,ink))+
   rect(152+a,98+a,416-2*a,216-2*a,'#546d61')+
   circle(360,206,91-a,gold)+path('M215 330Q352 42 504 330Z',ink)+path('M319 330L363 183L415 330Z','#e1a85e')+
   text(360,363,'SECESSION',26,'#454231')+rect(0,404,720,36,'#d3b588')
 }
 function finish(a,b){
  const tones=[['#240f22','#6d1c2c','#f69365','#9c3330','#2c152a'],['#3e4050','#bd9c6f','#fffbea','#846338','#f9e2b4'],['#99cfc3','#639a9b','#ffffff','#448493','#bdd6cf']][b]
  const pos=8+a*.83,pts=[0,pos-6,pos,pos+(b===1?2:8),100]
  const defs=`<defs><linearGradient id="shine">${tones.map((c,i)=>`<stop offset="${pts[i]}%" stop-color="${c}"/>`).join('')}</linearGradient></defs>`
  return defs+repeat(12,i=>path(`M360 350L${i*75-50} 0`,'none','#dbc28b',3))+rect(0,349,720,91,'#835e4d')+rect(120,93,150,275,'#b78848')+rect(438,160,150,211,'#b35c46')+
   path('M278 56H442V88H421V120H465V150H505V182H529V213L440 364H280L191 213V182H215V150H255V120H299V88H278Z','url(#shine)',b===2?'#f9ffed':'#ac7c4e',3,`opacity="${b===2?.7:1}"`)+
   repeat(7,i=>path(`M${286+i*25} 355L${209+i*50} 206L${224+i*45} 193`,'none','#ffecbf',1.4))+rect(262,359,196,14,'url(#shine)')
 }
 function weaving(a,b){
  const c=Math.cos(b*Math.PI/180),s=Math.sin(b*Math.PI/180),u=284/a
  const wool=repeat(a,i=>repeat(a,j=>{
   const x=(i+.5)/a-.5,y=(j+.5)/a-.5
   const tone=Math.abs(x*c+y*s)<.126?rust:Math.hypot(x-.09,y+.05)<.32?blue:'#edd9ad'
   return rect(i*u,j*u,u*.93,u*.93,tone)
  }))
  return group('translate(45 67)',rect(0,0,284,284,'#edd9ad')+circle(168,128,91,blue)+group(`rotate(${b} 142 142)`,rect(106,-82,72,448,rust)))+group('translate(390 67)',wool)+
   rect(0,0,360,67,paper)+rect(0,351,360,89,paper)+rect(0,0,45,440,paper)+rect(329,0,45,440,paper)+text(187,395,say('平面','Print'),21)+text(532,395,say('经纬格','Grid'),21)
 }
 function washes(a,b){
  return rect(50,26,620,388,'#b49965')+rect(54,30,612,380,'#f6ebce')+
   rect(54+b,30+b,612-2*b,380-2*b,'#e9dab8')+`<g opacity="${a/100}">`+
   path('M102 244Q200 134 271 210T618 145V350H102Z','#849d91')+circle(466,156,59,'#e9a855')+
   path('M113 260Q220 204 368 283T614 231V351H113Z','#b47b61')+
   path('M320 147Q268 198 282 264Q220 335 305 338H411Q422 219 361 178Z','#414352')+
   circle(335,151,34,'#674439')+path('M315 163Q385 168 384 239L398 307Q318 339 279 290Q308 252 315 163Z','#d8b375')+'</g>'+
   path('M319 120Q363 110 366 155L355 163M307 182Q277 218 285 260L257 309Q308 350 417 331M370 196Q406 270 402 318M267 310Q351 322 389 278','none','#4d3836',2)
 }
 function register(a,b){
  const patches=repeat(5,i=>group(`translate(${101+i*130},${218-40*Math.sin(i*3)}) rotate(${i*22})`,path('M-50-47Q-59-113 18-126Q91-97 42-26L28 112Q-23 153-57 76Z',i%2?'#faf0b7':'#eca938')))
  return rect(0,0,720,440,'#c65924',`opacity="${.3+.007*b}"`)+patches+group('translate('+a+' 0)',repeat(5,i=>group(`translate(${101+i*130},${218-40*Math.sin(i*3)}) rotate(${i*22})`,path('M-50-47Q-59-113 18-126Q91-97 42-26L28 112Q-23 153-57 76ZM-45-39L22-2L-26 63M26-79Q-27-44 9-51','none',ink,5))))
 }
 function person(x,y,k,c){
   return group(`translate(${x} ${y}) scale(${k})`,path('M-17-71L-22-3M16-71L18-3','none',ink,18)+path('M-39-55Q-39-151 0-149Q43-145 39-55Z',c)+circle(0,-162,23,'#744234')+path('M-25-155Q-29-196 2-193Q23-192 26-167L6-173Q-5-153-25-155',ink))
 }
 function street(a,b){
  return group(`translate(${360+(50-b)*(a-100)*.026} 216) scale(${a/100}) translate(-360 -216)`,rect(-180,64,1120,291,'#864534')+
   repeat(6,i=>group(`translate(${-160+180*i} 0)`,rect(22,92,110,170,'#d68a58')+rect(36,105,82,146,blue)+rect(74,106,7,146,paper)+rect(35,161,82,8,paper)))+
   rect(-180,319,1120,180,'#cfb78d')+person(97,358,.66,gold)+person(545,370,.83,jade)+person(360,422,1.55,'#374366')+person(663,409,1.02,rust)+path('M282 238Q334 181 369 192L421 238Z',gold)+circle(340,160,5,ink)+circle(378,160,5,ink))
 }
 function corridor(a,b){
  const x=-(b?100-a:a)*8.8
  const panel=(n,pict,label)=>group(`translate(${n*540} 0)`,rect(0,0,518,440,['#e8c580','#879282','#b55e45'][n])+pict+text(258,402,label,25,paper))
  return group('translate('+x+' 0)',panel(0,repeat(6,i=>path(`M${i*80+34} 359q-20-134 18-242q20 105-18 242`,jade))+circle(127,107,55,gold)+person(259,349,1.4,rust),say('种植','Planting'))+
  panel(1,repeat(4,i=>circle(68+119*i,153,62,ink)+circle(68+119*i,153,42,paper))+person(218,350,1.5,blue),say('生产','Making'))+
  panel(2,person(250,344,1.4,gold)+path('M140 211L250 238L360 207L352 289L250 308L141 288Z',paper)+path('M250 238V308','none',blue,3),say('阅读','Reading')))+
  rect(322,0,42,440,'#41332e')+rect(328,0,11,440,'#d9b786')
 }
 function message(a,b){
  if(printing)return text(360,230,say('你记住了什么？','What stayed?'),32)
  return group(`rotate(${a} 360 220)`,circle(210,210,182,rust)+rect(91,109,570,165,ink)+text(370,223,say('开　放','OPEN'),b,paper)+path('M377 318H697L617 355H377Z',rust)+text(170,324,'08    /    17',26,ink))
 }
 function shelf(a){
  board.innerHTML=`<div class="tea-packs" style="--cols:${a}">${repeat(18,i=>`<button aria-label="${say('茶盒 ','Pack ')+(i+1)}" aria-pressed="${chosen===i}" data-box="${i}"><svg viewBox="0 0 80 90" aria-hidden="true">${rect(5,4,70,82,jade)+rect(6,7,68,12,gold)+rect(6,72,68,6,gold)+repeat(i===different?5:6,j=>`<ellipse cx="40" cy="30" rx="6" ry="11" transform="rotate(${j*60} 40 45)" fill="${paper}"/>`)+circle(40,45,6,gold)}</svg></button>`)}</div>`
  status.textContent=chosen===-1?'':chosen===different?say('找到了。它只有五片花瓣。','Found it. This one has five petals.'):say('这一盒有六瓣。留意花心周围的空隙。','This one has six. Look for a gap around the center.')
 }
 function plane(a,b){
  return circle(179,315,52,ink)+rect(130,67,178,15,'#a39754')+group(`translate(${104+b*4.95} 214) rotate(${a})`,rect(-99,-55,198,110,rust))+group('rotate(21 492 329)',rect(409,312,168,27,blue))
 }

 function tide(a,b){
  const level=372-a*2.94
  const stones=repeat(21,i=>{
   const x=i*36-12,top=210+Math.sin(i*.7)*42+Math.sin(i*.37)*43+(b-30)*Math.cos(i*.18)
   return path(`M${x} 440V${top+30}l11-24 32-9 15 27V440Z`,['#544542','#726358','#413b3c'][i%3],'#9e8977',2)
  })
  return circle(555,86,35,'#ffe2a1')+path('M0 146L163 73L282 134L399 112L498 145L720 92V440H0Z','#887b81')+
    rect(0,175,720,300,'#826c5c')+stones+rect(0,level,720,440-level,'#5b9397','opacity=".86"')+
    repeat(20,i=>path(`M${i*109%680} ${level+12+((i*17)%121)}h${14+ (i*21%50)}`,'none','#b2cac6',2))+
    path(`M0 ${level}H720`,'none','#f9e3c5',3)
 }
 function space(a,b){
   const gap=a/100,h=341/(6+5*gap)
   return rect(0,0,720,398,'#e8dfcb')+rect(0,398,720,42,'#c3b395')+
   repeat(6,i=>{
     const x=245+b*.3,y=28+i*h*(1+gap),dx=b*1.32
     return rect(x+12,y+12,224,h,'#c9bfaf')+path(`M${x} ${y}h224l${dx} -9h-224Z`,'#a1b8ba')+path(`M${x+(b<0?0:224)} ${y}l${dx}-9v${h}l${-dx} 9Z`,'#46545a')+rect(x,y,224,h,'#75878a')
   })
 }
 function cloth(a,b){
   const y=368-b
   return rect(0,368,720,72,'#b6a990')+rect(170,y,380,b,'#f7f1e7')+path(`M550 ${y}l52-28v${b}l-52 28Z`,'#aca492')+path(`M170 ${y}l52-28h380l-52 28Z`,'#fffdf6')+
   repeat(7,i=>{
    const x=225-i*a*.21+Math.sin(i*5)*a*.6,w=238+a*1.7,sy=y-i*(19-a*.11)
    return path(`M${x} ${sy} q${w*.36} ${-a*.9} ${w*.67} ${-a*.18}l${w*.33} ${a*.39}v-26q${-w*.4} ${-a*.82} ${-w} ${-a*.18}Z`,[blue,rust,jade,gold,mauve,'#884834','#75736f'][i],'#392f43',1)
   })
 }
 function windows(a,b){
   return repeat(12,i=>{
    const x=22+i%4*171,y=18+Math.floor(i/4)*136
    const c=[jade,rust,'#8c82b5','#e09139'][i%4],tick=Math.PI*2*b/100
    const phase=tick*(1+i%3)+i*.5
    return group(`translate(${x} ${y})`,rect(0,0,158,123,'#17182b',`rx="9" stroke="${i<a?c:'#5a5569'}" stroke-width="4"`)+
      (i<a?rect(10,11,138,92,c,'rx="6"')+circle(78+Math.sin(phase)*42,54+Math.cos(phase)*20,22,'#f2dbad')+
       path(`M12 99Q57 ${55+Math.sin(phase)*18} 98 80T147 68V102H12Z`,blue)+repeat(11,j=>path('M13 '+(15+8*j)+'h132','none','#fff',1,'opacity=".13"'))+circle(140,113,3,paper):''))
   })
 }
 function hand(a,b){
   const pen=kind==='gesture'
   const placeholder=marks.length===0
   const strokes=marks.map((mark,i)=>{
    const line='M'+mark.map(pt=>pt.join(' ')).join('L')+(mark.length===1?'l0 0':'')
    const torn='M'+mark.map(([x,y],k)=>x+' '+(y+Math.sin(k*13.5)*6)).join('L')
    return pen?path(line,'none',[ink,rust,blue,jade,gold][i%5],b):
     path(torn,'none',a===0?'#99866c':'#fffaf1',[4,12,31][a])+path(torn,'none',a===2?'#243763':'#a19783',[1,3,19][a])
   }).join('')
   const body=strokes+(placeholder?text(360,221,say('在这里划一笔','Draw a line here'),28,'#655854'):'')
   const image=svg(body,pen?'#f3e5d0':['#dac6a0','#e7d5be','#f0e1bc'][a])
   if(!$('#gesture-pad'))board.innerHTML='<div id="gesture-pad" role="img" aria-label="'+esc(say('手势练习区，键盘可选择示例笔迹。','Gesture study. A sample stroke is available for keyboard use.'))+'"></div>'
   $('#gesture-pad').innerHTML=image
   if(pen){
    const distance=marks.reduce((n,line)=>n+line.slice(1).reduce((sum,[x,y],i)=>sum+Math.hypot(x-line[i][0],y-line[i][1]),0),0)*a/720
    status.textContent=say('换算后线长约 ','Estimated path length ')+Math.round(distance)+' cm'
   }
 }
 function story(){
  const places=[say('花','Flower'),say('门','Door'),say('一把伞','Umbrella')]
  const pieces=[say('窗台上那朵白花，昨天还没有开。','The white flower on the sill was still closed yesterday.'),say('她把钥匙放在门里侧，留了一条缝。','She left the key inside and the door just ajar.'),say('我来的时候，门口已经多了一把湿伞。','When I arrived, another wet umbrella stood at the door.')]
  board.innerHTML=`<div class="short-story"><h3>${say('雨停之前','Before the Rain Stops')}</h3>${route.map(i=>`<p>${pieces[i]}</p>`).join('')}<div>${places.map((name,i)=>route.includes(i)?'':`<button class="outlined" data-story="${i}">${name} →</button>`).join('')}${route.length===3?`<button class="outlined" data-story="again">${say('换个开头','Another beginning')}</button>`:''}</div></div>`
  status.textContent=route.map(i=>places[i]).join(' → ')
  action.disabled=!prior.length
 }
 function render(){
  const [a,b]=axes.map(el=>Number(el.value))
  for(const el of axes)if(el.type==='range')$('output[for="'+el.id+'"]').textContent=el.value+el.dataset.unit
  status.textContent=''
  const paint={wall:posters,finish,loom:weaving,wash:washes,register,street,corridor,message,plane,tide,space,cloth,windows}
  if(paint[kind]){
    board.innerHTML=svg(paint[kind](a,b),kind==='windows'?'#322d43':kind==='tide'?'#ddbdab':paper)
    return
  }
  const scene=(stuff,i=0)=>board.innerHTML=`<div class="study-mask" style="--aspect:${i}">${stuff}</div>`
  if(kind==='mirror'){
   scene(picture()+`<div class="mirror-mask" style="opacity:${1-a/100}"></div>`,1776/2048)
   status.textContent=a>78?say('镜里出现两位行人，和一只猎鹰。','Two men and a falcon appear in the mirror.'):say('留意右下角被遮住的椭圆。','Find the covered oval at lower right.')
  }
  if(kind==='flower')scene(picture(0,`transform-origin:90% 79%;transform:scale(${1+(100-a)*.044})`),1648/1924)
  if(kind==='pastel')board.innerHTML=picture(0,'filter:grayscale('+(100-a)+'%)')
  if(kind==='fold')fold(a)
  if(kind==='repeat')scene(`<div class="repeat-lens" style="transform:scale(${a/100});transform-origin:48% 34%">${picture()}<svg viewBox="0 0 1512 1912" style="opacity:${b/100}"><path d="M495 647H924" stroke="#372242" stroke-width="8" stroke-dasharray="18 14"/><circle cx="360" cy="647" r="132" fill="none" stroke="#372242" stroke-width="8"/><circle cx="1059" cy="647" r="132" fill="none" stroke="#372242" stroke-width="8"/></svg></div>`,1512/1912)
  if(kind==='curve')scene(picture()+`<svg viewBox="0 0 332 474"><path d="M130 272Q158 218 193 214Q228 209 258 267" fill="none" stroke="#733951" stroke-width="3" pathLength="100" stroke-dasharray="${a} 100" stroke-linecap="round"/></svg>`,1432/2048)
  if(kind==='garden')arrangement()
  if(kind==='bird')board.innerHTML=picture(a,'filter:grayscale('+(100-b)+'%)')
  if(kind==='shelf')shelf(a)
  if(kind==='stride'){
   board.innerHTML=`<div class="stride-view">${repeat(a,i=>picture(0,`left:${50+(i-(a-1)/2)*b/10}%;opacity:${.17+.8*((i+1)/a)}`))}</div>`
  }
  if(kind==='paper'||kind==='gesture')hand(a,b)
  if(kind==='word')board.innerHTML=`<div class="names">${[say('花','Flower'),picture(),say('植物开出的、常有花瓣和花蕊的部分。','The part of a plant that blooms, often with petals surrounding a center.')].map((s,i)=>`<div style="visibility:${a===i+1?'hidden':'visible'}">${s}</div>`).join('')}</div>`
  if(kind==='place'){
   const values=makerInputs.map(el=>el.value.trim())
   board.innerHTML=`<div class="place-setting">${svg(repeat(3,i=>rect(115+i*165,17,78,368,[blue,rust,jade][i],'opacity=".65"'))+circle(322,196,152,paper)+repeat(24,i=>group('rotate('+15*i+' 322 196)',circle(322,62,9,i%2?jade:rust)))+circle(322,196,109,'#e2d2b6')+circle(322,196,106,paper)+text(322,205,(values[0]||say('为谁留席？','For whom?')).slice(0,10),24)+rect(541,103,9,204,gold)+circle(545,94,20,gold),'#e9d8b9')}<p>${esc(values[1])}</p></div>`
  }
  if(kind==='paths')story()
 }
 for(const input of [...axes,...makerInputs])input.addEventListener('input',render)
 board.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.walk!=null)walk.splice(Number(b.dataset.walk),1)
  if(b.dataset.box!=null)chosen=Number(b.dataset.box)
  if(b.dataset.story==='again'){prior=[...route];route=[]}
  else if(b.dataset.story!=null)route.push(Number(b.dataset.story))
  render()
  if(kind==='shelf')$('[data-box="'+chosen+'"]').focus({preventScroll:true})
  if(kind==='paths')$('button',board)?.focus({preventScroll:true})
 })
 if(action)action.onclick=()=>{
  if(kind==='garden'){
    walk.push(+axes[0].value)
    axes[0].value=walkViews.find(i=>!walk.includes(i))??walk.at(-1)
  }
  if(kind==='message'){
   clearTimeout(timeout);printing=false
   timeout=setTimeout(()=>{printing=true;render()},1000)
  }
  if(kind==='shelf'){different=(different+5)%18;chosen=-1}
  if(kind==='paper'||kind==='gesture'){
   marks=[Array.from({length:81},(_,i)=>[87+6.6*i+Math.sin(i/4)*32,206+Math.sin(i/8)*100+Math.cos(i/3)*32])]
  }
  if(kind==='place'){
   if(makerInputs.some(el=>!el.value.trim())){status.textContent=say('请写下创作者、贡献和依据。','Fill in all three lines first.');return}
   const record=makerInputs.map(el=>el.value.trim()).join(' · ')
   if(!note.value.includes(record)){
    if(note.value.length+record.length+1>note.maxLength){status.textContent=say('观察已满，请先整理文字。','The note is full. Edit it first.');return}
    note.value=[note.value,record].filter(Boolean).join('\n')
    note.dispatchEvent(new Event('input'))
   }
   status.textContent=say('已写进下方的观察。','Added to your notes below.');return
  }
  if(kind==='paths'){
    status.textContent=say('上次　','Before · ')+prior.map(i=>[say('花','Flower'),say('门','Door'),say('伞','Umbrella')][i]).join(' → ')+say('　这次　','   Now · ')+route.map(i=>[say('花','Flower'),say('门','Door'),say('伞','Umbrella')][i]).join(' → ')
    return
  }
  render()
 }
 $('#study-reset').onclick=()=>{
  clearTimeout(timeout);printing=false
  axes.forEach((el,i)=>el.value=initial[i]);makerInputs.forEach(el=>el.value='')
  walk=[];marks=[];route=[];prior=[];different=11;chosen=-1
  render()
 }
 render()
 if(kind==='fold')new ResizeObserver(()=>fold(+axes[0].value)).observe(board)
 if(kind==='paper'||kind==='gesture'){
  const pad=$('#gesture-pad')
  let pointer
  function add(e){
   const b=pad.getBoundingClientRect()
   if(marks.at(-1).length>=1200)return
   marks.at(-1).push([clamp(Math.round((e.clientX-b.left)*720/b.width),0,720),clamp(Math.round((e.clientY-b.top)*440/b.height),0,440)])
   hand(...axes.map(e=>Number(e.value)))
  }
  pad.onpointerdown=e=>{
   if(pointer!=null||e.button!==0)return
   pointer=e.pointerId;pad.setPointerCapture(pointer);marks.push([]);if(marks.length>32)marks.shift();touched();add(e)
  }
  pad.onpointermove=e=>{if(e.pointerId===pointer)add(e)}
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null}
 }
})()
