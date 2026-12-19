'use strict'
const Atelier = (() => {
  const {all,$,state,persist}=Museum
  const W=900, H=600
  const clamp=(x,low=0,high=1)=>Math.max(low,Math.min(x,high))
  const mix=(a,b,t)=>a+(b-a)*t
  const rgb=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
  const color=(values)=>'rgb('+values.map(v=>Math.round(clamp(v,0,255))).join(',')+')'
  // Reuse the same sequence for each frame, so a slider only changes its own variable.
  function seeded(seed=8761) {
    return () => {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  }
  const modes = {strokes}
  function path(c,d,fill,stroke,width=1){
    const p=typeof d==='string'?new Path2D(d):d
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
    return p
  }
  function oval(c,x,y,rx,ry,fill,stroke,width,angle=0){
    const p=new Path2D()
    p.ellipse(x,y,rx,ry,angle,0,Math.PI*2)
    return path(c,p,fill,stroke,width)
  }
  function rect(c,x,y,w,h,fill){
    c.fillStyle=fill
    c.fillRect(x,y,w,h)
  }
  function blend(c,x0,y0,x1,y1,colors){
    const gradient=c.createLinearGradient(x0,y0,x1,y1)
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
    return gradient
  }
  const grainLayers=new Map()
  function grain(c,alpha=.1){
    if(!grainLayers.has('paper')){
      const layer=document.createElement('canvas')
      layer.width=W;layer.height=H
      const ctx=layer.getContext('2d')
      const pixels=ctx.createImageData(W,H)
      const random=seeded(4671)
      for(let i=0;i<pixels.data.length;i+=4){
        const gray=random()*255
        pixels.data.set([gray,gray,gray,255],i)
      }
      ctx.putImageData(pixels,0,0)
      grainLayers.set('paper',layer)
    }
    c.save()
    c.globalAlpha=alpha
    c.drawImage(grainLayers.get('paper'),0,0)
    c.restore()
  }
  const images=new Map()
  // Optional direct manipulation mirrors the native sliders. Track just one pointer.
  const tools=new WeakMap()
  function drawingTool(block,make){
    if(tools.has(block))return tools.get(block)
    const canvas=$('canvas',block)
    const sliders=all('input[type=range]',block)
    const controls=make({
      values:()=>sliders.map(el=>el.valueAsNumber),
      set:(n,value)=>{
        const el=sliders[n]
        el.value=String(value)
        el.dispatchEvent(new Event('input',{bubbles:true}))
      },
      paint:()=>block.dispatchEvent(new Event('repaint')),
    })
    tools.set(block,controls)
    let pointer=null
    const at=e=>{
      const box=canvas.getBoundingClientRect()
      return [(e.clientX-box.left)*W/box.width,(e.clientY-box.top)*H/box.height]
    }
    canvas.addEventListener('pointerdown',e=>{
      if(pointer!==null||e.button!==0||controls.begin(...at(e))===false)return
      pointer=e.pointerId
      canvas.setPointerCapture(pointer)
      if(!state.experiments[block.dataset.room]){
        state.experiments[block.dataset.room]=true
        persist()
      }
    })
    canvas.addEventListener('pointermove',e=>{
      if(e.pointerId===pointer)controls.move(...at(e))
    })
    const release=e=>{
      if(e.pointerId===pointer){pointer=null;controls.end?.()}
    }
    for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,release)
    $('[data-reset]',block).addEventListener('click',()=>{pointer=null;controls.reset?.()})
    return controls
  }
  function source(id,block){
    if(!images.has(id)){
      const img=new Image()
      img.onload=()=>block.dispatchEvent(new Event('repaint'))
      img.src=assetBase+'assets/art/'+id+'.webp'
      images.set(id,img)
    }
    const im=images.get(id)
    return im.naturalWidth?im:null
  }
  function strokes(c,[size,distance,warmth],opt){
    const random=seeded()
    const colors=[[[52,106,166],[242,143,66]],[[50,96,157],[126,181,100]],[[98,82,162],[248,196,75]]][opt]
    const avg=rgb(...colors,warmth/100)
    const granule=size/(.72+distance*.15)
    const step=Math.max(2.8,granule)
    const sx=.62, sy=.31
    function luminance(x,y){
      const sun=Math.hypot((x-sx)*1.5,y-sy)<.059
      const hill=.43+.032*Math.sin(x*11)+.034*Math.cos(x*8)-.13*Math.pow(Math.abs(x-.55)*2,3)
      let value
      if(y<.49) {
        value=.65+.22*y+.037*Math.cos(x*18+y*15)
        if(y>hill)value=.46+y*.13
        if(y>.456-.028*Math.cos(x*12))value=.32
        if(sun)value=1
      } else {
        const waves=Math.cos(x*24+y*62)*Math.sin(y*55)*.04
        const reflection=Math.abs(x-sx+waves)<(.015+.095*(y-.42))
        value=.54-(y-.48)*.38+waves
        if(reflection)value+=.48*random()+.12
      }
      return [clamp(value),sun]
    }
    c.fillStyle=color(avg)
    c.fillRect(0,0,W,H)
    for(let y=-step;y<H+step;y+=step*.65){
      for(let x=-step*2;x<W+step*2;x+=step*1.6){
        const X=x+step*(random()-.5),Y=y+step*(random()-.5)*.5
        let [l,sun]=luminance(X/W,Y/H)
        l=clamp(l+(random()-.5)*.19)
        const tone=colors[random()*100<warmth?1:0]
        const base=sun?[255,204,126]:rgb(tone,avg,.27)
        const paint=l<.5?rgb([16,28,62],base,l*2):rgb(base,[255,247,221],(l-.5)*2)
        c.fillStyle=color(paint)
        c.beginPath()
        c.ellipse(X,Y,step*(1.05+random()*.72),step*(.45+random()*.22),Y>H*.49?(random()-.5)*.13:(random()-.4)*.53,0,Math.PI*2)
        c.fill()
      }
    }
    if(distance>1){
      const r=(distance-1)**1.25*.69
      c.canvas.style.filter='blur('+r+'px)'
      c.canvas.style.transform='scale('+(1+r/48)+')'
    }
  }
  function mount(block){
    if(block.dataset.active)return
    block.dataset.active='true'
    const {lab,room}=block.dataset
    const canvas=$('canvas',block), c=canvas.getContext('2d')
    const options=all('[data-choice]',block)
    const ranges=all('input[type=range]',block)
    let choice=0,pending=0
    const prior=language.state.labs?.[room]
    if(prior){
      if(options[prior.choice])choice=prior.choice
      ranges.forEach((r,n)=>r.value=prior.values[n]??r.defaultValue)
    }
    language.onSwitch(data=>{
      data.labs??={...language.state.labs}
      data.labs[room]={values:ranges.map(r=>r.value),choice,lines:tools.get(block)?.lines}
    })
    function draw(){
      pending=0
      canvas.style.filter=''
      canvas.style.transform=''
      c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
      c.clearRect(0,0,W,H)
      c.save()
      c.lineJoin='round'
      c.lineCap='round'
      modes[lab](c,ranges.map(r=>r.valueAsNumber),choice,block)
      c.restore()
      canvas.dataset.settings=[...ranges.map(r=>r.value),choice].join('/')
    }
    function update(mark=true){
      options.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===choice))
      ranges.forEach(el=>{
        const unit=el.dataset.unit
        const singular=unit===' passes'?' pass':unit.replace(/s$/,'')
        const label=el.value+(isEnglish&&el.valueAsNumber===1?singular:unit)
        el.previousElementSibling.textContent=label
        el.setAttribute('aria-valuetext',label)
      })
      if(mark&&!state.experiments[room]){
        state.experiments[room]=true
        persist()
      }
      if(!pending)pending=requestAnimationFrame(draw)
    }
    options.forEach((btn,i)=>btn.addEventListener('click',()=>{choice=i;update()}))
    ranges.forEach(el=>el.addEventListener('input',()=>update()))
    $('[data-reset]',block).addEventListener('click',()=>{
      choice=0
      ranges.forEach(el=>el.value=el.defaultValue)
      update(false)
    })
    block.addEventListener('repaint',draw)
    if(['weigh','vessel'].includes(lab)&&document.fonts)document.fonts.ready.then(draw)
    update(false)
  }
  document.addEventListener('DOMContentLoaded',()=>{
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){mount(e.target);observer.unobserve(e.target)}
    },{rootMargin:'500px'})
    all('.experiment').forEach(el=>observer.observe(el))
  })
  return {W,H,clamp,mix,rgb,color,seeded,modes,path,oval,rect,blend,grain,source,mount,drawingTool}
})()
