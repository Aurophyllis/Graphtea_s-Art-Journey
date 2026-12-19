'use strict'
;(()=>{
const {$,all:$$}=Museum
const t=say
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
const bootstrap=document.querySelector('[data-special]')
if(!bootstrap)return
const ideas={19:{url:'https://www.moma.org/collection/terms/op-art'},22:{url:'https://www.moma.org/collection/works/91764'}}
const external=(url,label)=>`<a target="_blank" rel="noopener noreferrer" href="${url}" class="plain">${label} ↗</a>`
const ico=()=>'<span aria-hidden="true">✧</span>'
function popup(title,body){
 $('#special').innerHTML=body
}
// Two original teaching models. No artist's work is reconstructed here.
const bending={amount:70,contrast:59,x:365,y:204}
const flower={angles:[48,25,85,82,84,23],rotation:0,selected:5}
const saved=language.state.special
const optics=bootstrap.dataset.special==='56'
if(optics&&saved?.optics&&['amount','contrast','x','y'].every(k=>Number.isFinite(saved.optics[k]))){
 const b=saved.optics
 Object.assign(bending,{amount:clamp(b.amount,-90,90),contrast:clamp(b.contrast,25,85),x:clamp(b.x,80,640),y:clamp(b.y,128,280)})
}
if(!optics&&Array.isArray(saved?.fold)&&saved.fold.length===8&&saved.fold.every(Number.isInteger)){
 flower.angles=saved.fold.slice(0,6).map(a=>clamp(a,0,88))
 flower.rotation=clamp(saved.fold[6],0,359)
 flower.selected=clamp(saved.fold[7],0,5)
}
language.onSwitch(d=>d.special=optics?{optics:bending}:{fold:[...flower.angles,flower.rotation,flower.selected]})
function studyRange(id,label,value,min,max,unit){
 return `<div class="study-range"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" value="${value}" step="1"><output for="${id}" id="${id}-out">${value}${unit}</output></div>`
}
function openOptics(){
 const title=t('欧普艺术 · 让线条起伏','Op art · Bend the lines')
 popup(title,`<div class="bench">
   <div class="worktop">
    <svg id="optics-image" viewBox="0 0 720 408" role="img" aria-label="${t('等粗的平行线在局部疏密变化。','Equally thick lines gathered together and spread apart in one area.')}">
     <rect width="720" height="408" fill="#faf5e6"/>
     <path id="bends" fill="none" stroke="#403965" stroke-width="4.15" stroke-linecap="round"/>
    </svg>
   </div>
   <div class="study-copy">
    <div class="eyeline">${ico('star')}${t('原创视觉练习','Original visual study')}</div>
    <h3>${t('停下手，画面还在动吗？','Hands still. Do the lines move?')}</h3>
    <p>${t('先回到等距，再慢慢改变线距。线条有疏有密，纸面像是鼓起来了吗？点画面换一个中心。','Start with even spacing. Bring some lines closer together. Does the surface bulge? Tap to move the center.')}</p>
    ${studyRange('curvature',t('线距变化','Spacing'),bending.amount,-90,90,'%')}
    ${studyRange('depth',t('墨色浓度','Ink'),bending.contrast,25,85,'%')}
    <div class="study-buttons">
     <button class="outlined" id="parallel">${t('回到等距','Even spacing')}</button>
     <button class="quiet" id="bend-reset">${t('初始画面','Reset')}</button>
    </div>
    <p class="fine">${t('线条数和笔宽始终不变。若感到不适，请降低墨色浓度或停止观看。','Line count and width stay fixed. Reduce the ink or stop if the pattern feels uncomfortable.')}</p>
    ${external(ideas[19].url,t('纽约现代艺术博物馆 · 欧普艺术','MoMA · Op art'))}
   </div>
 </div>`,'study-dialog')
 const field=$('#optics-image')
 function redraw(){
   const paths=[],radius=Math.min(171,bending.y-15,393-bending.y)
   // The derivative of the radial falloff keeps adjacent lines in order.
   for(let row=1;row<=31;row++){
    const y=15+row*11.8
    let path=''
    for(let x=16;x<=704;x+=4){
      const d2=((x-bending.x)/227)**2+((y-bending.y)/radius)**2
      const delta=(y-bending.y)*Math.max(0,1-d2)**2*bending.amount/100
      path+=(x===16?'M':'L')+x+' '+(y+delta).toFixed(2)
    }
    paths.push(path)
   }
   $('#bends').setAttribute('d',paths.join(' '))
   $('#bends').setAttribute('stroke-opacity',bending.contrast/100)
   $('#curvature').value=bending.amount
   $('#depth').value=bending.contrast
   $('#curvature-out').textContent=bending.amount+'%'
   $('#depth-out').textContent=bending.contrast+'%'
 }
 $('#curvature').oninput=e=>{bending.amount=Number(e.target.value);redraw()}
 $('#depth').oninput=e=>{bending.contrast=Number(e.target.value);redraw()}
 $('#parallel').onclick=()=>{bending.amount=0;redraw()}
 $('#bend-reset').onclick=()=>{Object.assign(bending,{amount:70,contrast:59,x:365,y:204});redraw()}
 field.addEventListener('click',e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(field.getScreenCTM().inverse())
  bending.x=clamp(p.x,80,640);bending.y=clamp(p.y,128,280)
  redraw()
 })
 redraw()
}
function openHinges(){
 const title=t('巴西新具体主义 · 折一朵花','Neo-Concretism · Fold a flower')
 popup(title,`<div class="bench">
   <div class="worktop">
    <svg id="hinged" viewBox="0 0 600 460" role="img" aria-label="${t('六边形花心周围有六片可独立折起的金属色花瓣。','Six independently hinged petals around a hexagonal center.')}"></svg>
   </div>
   <div class="study-copy">
    <div class="eyeline">${ico('star')}${t('原创铰链模型','Original hinge study')}</div>
    <h3>${t('你愿意在哪一步停手？','When would you stop?')}</h3>
    <p>${t('克拉克把改变作品形态的机会留给观众。试试这朵六瓣花，点花瓣或选编号，再调折角。','Clark invited viewers to change the form of a sculpture. In this study you can tap a petal or select its number and adjust the fold.')}</p>
    <div class="petal-picks" role="group" aria-label="${t('选择花瓣','Choose a petal')}">
     ${flower.angles.map((_,i)=>`<button data-petal="${i}" aria-label="${t('第 '+(i+1)+' 瓣','Petal '+(i+1))}">${i+1}</button>`).join('')}
    </div>
    ${studyRange('petal',t('折角','Fold'),flower.angles[flower.selected],0,88,'°')}
    ${studyRange('azimuth',t('转动底座','Turn'),flower.rotation,0,359,'°')}
    <div class="study-buttons">
     <button id="flatten" class="outlined">${t('全部展开','Flatten all')}</button>
     <button id="blossom" class="quiet">${t('初始造型','Reset')}</button>
    </div>
    <details id="transfer">
      <summary>${t('留下折法，给下一位','Pass the fold along')}</summary>
      <p class="fine">${t('抄下或复制这串数字。对方在这里填入同一串数字，就能接着折。','Copy these numbers. Another visitor can enter them here and continue your arrangement.')}</p>
      <div class="code-row">
        <input id="sequence" type="text" maxlength="30" spellcheck="false" autocomplete="off" aria-label="${t('六个折角和底座角度','Six fold angles and a turn angle')}">
        <button id="apply-fold" class="text-link">${t('接着折','Apply')}</button>
      </div>
      <p role="status" id="fold-out" class="fine"></p>
    </details>
    ${external(ideas[22].url,t('看克拉克的原作《日晷》','See Clark’s Sundial at MoMA'))}
   </div>
 </div>`,'study-dialog')
 const plane=$('#hinged')
 const dot=(n,b)=>n[0]*b[0]+n[1]*b[1]+n[2]*b[2]
 const rad=degrees=>degrees*Math.PI/180
 const elevation=rad(36),sn=Math.sin(elevation),cs=Math.cos(elevation)
 const eye=[0,cs,sn],light=[-.52,-.42,.74]
 const project=([x,y,z])=>[300+1.23*x,259+1.23*(sn*y-cs*z)]
 const stamp=pts=>pts.map(p=>project(p).map(v=>v.toFixed(2)).join(',')).join(' ')
 const vertex=(x,y,z)=>[x,y,z]
 const hue=(i,u)=>`hsl(${i%2?253:266} ${i%2?21:23}% ${u}%)`
 const code=()=>flower.angles.join('-')+'-'+flower.rotation
 function render(){
   const planes=[],ground=[],axis=[]
   for(let i=0;i<6;i++){
    const direction=rad(flower.rotation+i*60-90),co=Math.cos(direction),si=Math.sin(direction)
    const theta=rad(flower.angles[i]),st=Math.sin(theta),ct=Math.cos(theta)
    // A rigid leaf rotates around one edge of a regular hexagon. Distances are in model units.
    const base=41*Math.sqrt(3)
    const p=(r,w)=>vertex((base+r*ct)*co-w*si,(base+r*ct)*si+w*co,r*st)
    const a=p(0,-41),b=p(0,41),c=p(77,33),d=p(139,0),e=p(77,-33)
    const shape=[a,b,c,d,e],normal=[-co*st,-si*st,ct]
    const side=dot(normal,eye)>0?1:-1
    const lit=clamp(57+30*dot(normal,light)*side,30,89)
    ground.push(a)
    const depth=dot(p(63,0),eye)
    const selected=flower.selected===i
    const color=selected?`hsl(38 63% ${lit}%)`:hue(i,lit)
    const stroke=selected?'#775024':'#5b537a'
    const face=`<g data-index="${i}">
       <polygon points="${stamp(shape)}" fill="${color}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>
       <polygon points="${stamp([a,e,d,p(50,0)])}" fill="#fef3da" opacity=".18"/>
       <polygon points="${stamp([b,c,d,p(50,0)])}" fill="#342148" opacity=".10"/>
       <polyline points="${stamp([a,b])}" stroke="#463c51" fill="none" stroke-width="4" stroke-linecap="round"/>
       <polyline points="${stamp([p(0,-29),p(0,29)])}" stroke="#eadabc" fill="none" stroke-width="2" stroke-dasharray="7 3"/>
      </g>`
    planes.push({depth,face})
    axis.push(`<polygon points="${stamp(shape.map(([x,y,z])=>[x+z*.48,y+z*.45,0]))}" fill="#51425b" opacity=".095"/>`)
   }
   const center=`<polygon points="${stamp(ground)}" fill="#e2cfaa" stroke="#8a704a" stroke-width="1.8"/>`
   planes.push({depth:0,face:center})
   const view=planes.sort((a,b)=>a.depth-b.depth).map(p=>p.face).join('')
   plane.innerHTML=`<rect width="600" height="460" fill="#f3ebd9"/>${axis.join('')}${view}`
   $$('.petal-picks button').forEach((b,i)=>b.setAttribute('aria-pressed',i===flower.selected))
   $('#petal').value=flower.angles[flower.selected]
   $('#petal-out').textContent=$('#petal').value+'°'
   $('#azimuth').value=flower.rotation
   $('#azimuth-out').textContent=flower.rotation+'°'
   $('#sequence').value=code()
   $('#fold-out').textContent=''
   plane.setAttribute('aria-label',t('六瓣折角依次为 ','Petal angles in order ')+flower.angles.join('°, ')+'°')
 }
 function choose(i){flower.selected=i;render()}
 plane.addEventListener('click',e=>{const item=e.target.closest('[data-index]');if(item)choose(Number(item.dataset.index))})
 $$('.petal-picks button').forEach((b,i)=>b.onclick=()=>choose(i))
 $('#petal').oninput=e=>{flower.angles[flower.selected]=Number(e.target.value);render()}
 $('#azimuth').oninput=e=>{flower.rotation=Number(e.target.value);render()}
 $('#flatten').onclick=()=>{flower.angles.fill(0);render()}
 $('#blossom').onclick=()=>{Object.assign(flower,{angles:[48,25,85,82,84,23],rotation:0,selected:5});render()}
 $('#sequence').onfocus=e=>e.target.select()
 $('#apply-fold').onclick=()=>{
   const parts=$('#sequence').value.trim().split('-')
   if(parts.length!==7||!parts.every((s,i)=>/^\d{1,3}$/.test(s)&&Number(s)<=(i===6?359:88))){
     $('#fold-out').textContent=t('请输入 6 个 0–88 的折角和 1 个 0–359 的底座角度，用短横线分隔。','Separate six folds (0–88) and one turn (0–359) with hyphens.')
     return
   }
   flower.angles=parts.slice(0,6).map(Number);flower.rotation=Number(parts[6]);render()
   $('#fold-out').textContent=t('已经接过这朵花，可以继续折。','Your flower is ready to continue.')
 }
 $('#sequence').onkeydown=e=>{if(e.key==='Enter')$('#apply-fold').click()}
 render()
}
if(optics)openOptics()
else openHinges()
})()
