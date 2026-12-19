'use strict'
;(()=>{
  const {W,H,modes,source,rect,oval,path,blend,grain,seeded,drawingTool}=Atelier
  const rad=degrees=>degrees*Math.PI/180
  const ink='#333142'
  function line(c,x1,y1,x2,y2,color,width=2){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function label(c,text,x,y,fill=ink){
    c.fillStyle=fill;c.textAlign='center';c.font='500 24px Journey, serif';c.fillText(text,x,y)
  }
  modes.folio=(c,[height,position],even,block)=>{
    const im=source('met452163',block)
    rect(c,0,0,W,H,'#dfceb4')
    if(!im)return
    const area=im.height*.705
    c.drawImage(im,im.width*.034,im.height*.153,area*380/564,area,19,18,380,564)
    rect(c,417,18,460,564,'#f9f0d7')
    const gold='#a97937'
    const top=x=>292-height*Math.exp(-(((x-445-4*position)/94)**2)) +Math.sin(x/12)*3
    const blue='#89afd9'
    const poly=new Path2D()
    for(let x=445;x<=845;x++)poly.lineTo(x,top(x))
    poly.lineTo(845,410);poly.lineTo(445,410);poly.closePath()
    path(c,poly,blue,'#365281',2)
    for(let k=0;k<4;k++){
      const l=445+100*k
      let last=even?288-height:300
      for(let i=l;i<l+100;i++)last=Math.min(last,top(i))
      rect(c,l,44,100,last-44,'#f7eac8')
      c.strokeStyle='#735833';c.lineWidth=1
      c.strokeRect(l,44,100,last-44)
      c.strokeRect(l,410,100,144)
      for(let y=66;y<550;y+=25){
        if(y>last-10&&y<422)continue
        line(c,l+13,y,l+88,y,'#654b35',2)
      }
    }
    c.strokeStyle=gold;c.lineWidth=3
    c.strokeRect(440,39,410,520)
    oval(c,445+4*position,top(445+4*position)+9,5,5,'#9b3d30')
    grain(c,.066)
  }

  modes.weigh=(c,[scale,right],animal,block)=>{
    const im=source(animal?'cma115159':'cma136918',block)
    rect(c,0,0,W,H,'#f5ecd7')
    if(!im)return
    const mass=(animal?3:2)*(scale/100)**3
    const tilt=Math.atan((right-mass)*.14)*.24
    const metal=blend(c,150,0,750,0,['#633d20','#bc8751','#72411c','#c79350'])
    const balanced=Math.abs(right-mass)<.00001
    rect(c,0,528,W,72,'#e5d4b8')
    path(c,'M401 509L440 115L460 115L499 509Z',metal)
    rect(c,354,498,192,16,'#603718')
    path(c,'M426 103L450 45L474 103Z',null,'#895525',4)
    line(c,450,40,450,65,'#a57d45',2)
    c.save()
    c.translate(450,128);c.rotate(tilt)
    rect(c,-268,-7,536,14,metal)
    line(c,0,0,0,-79,balanced?'#324f3c':'#a13726',6)
    oval(c,0,0,15,15,'#dfb870','#6b4019',4)
    c.restore()
    for(const side of [-1,1]){
      const x=450+side*268*Math.cos(tilt),y=128+side*268*Math.sin(tilt)
      for(const tip of [-1,1])line(c,x,y,x+tip*138,y+285,'#72512a',3)
      oval(c,x,y,8,8,'#f8efd9','#714923',3)
      if(side===1){
        for(let n=0;n<right;n++){
          const column=n%6,row=Math.floor(n/6)
          const cx=x+(column-2.5)*33,cy=y+279-row*32
          rect(c,cx-14,cy-24,29,28,metal)
          line(c,cx-10,cy-21,cx+10,cy-21,'#dca968',2)
        }
      }else{
        const f=scale/100
        const w=(animal?85:106)*f,h=w*im.height/im.width
        c.save()
        rect(c,x-w/2-6,y+273-h,w+12,h+12,'#695039')
        rect(c,x-w/2-4,y+275-h,w+8,h+8,'#fdf5e1')
        c.drawImage(im,x-w/2,y+279-h,w,h)
        c.restore()
      }
      path(c,`M${x-142} ${y+285}H${x+142}q-20 38 -142 38T${x-142} ${y+285}Z`,metal,'#633f21',2)
    }
    label(c,say("模型 × ","Model × ")+(scale/100).toFixed(2),180,574)
    label(c,balanced?say("两盘平衡","Balanced"):mass<right?say("右盘较重","Right heavier"):say("左盘较重","Left heavier"),450,574,balanced?'#235436':'#763325')
    label(c,right+say(" 单位"," units"),719,574)
    grain(c,.038)
  }

  modes.pile=(c,[where,stretch],uniform)=>{
    rect(c,0,0,W,H,'#40261a')
    rect(c,30,27,840,546,'#d2a363')
    const gap=800/(7+stretch/100)
    let x=50
    for(let i=1;i<=8;i++){
      const w=gap*(where===i?stretch/100:1)
      c.save();c.translate(x,50)
      if(i===where&&!uniform){c.translate(w,0);c.scale(-1,1)}
      c.scale(w/100,1)
      for(let j=0;j<5;j++){
        c.save();c.translate(0,100*j)
        if(j%2){c.translate(0,100);c.scale(1,-1)}
        const d='M0 0L50 50L100 0 M0 50L46 96L94 48L72 26L48 50L61 63'
        path(c,d,null,'#54321f',11)
        path(c,'M0 19L33 52 M8 80L28 100 M70 100L100 70',null,'#734826',5)
        c.restore()
      }
      c.restore()
      if(where===i)path(c,`M${x} 46h${w}M${x} 554h${w}`,null,'#8e3623',5)
      x+=w
    }
    const rng=seeded(423)
    for(let m=0;m<14000;m++){
      const x=35+rng()*825,y=36+rng()*526
      line(c,x,y,x+1,y+2+rng()*5,rng()>.5?'#fff1c933':'#33160625',1)
    }
    grain(c,.13)
  }

  function cylinder(c,center,y,r,angle,spacing){
    const top=y-r*.52,bottom=y+r*.53
    const side=new Path2D()
    side.moveTo(center-r,top)
    side.lineTo(center-r,bottom)
    side.quadraticCurveTo(center,bottom+r*.28,center+r,bottom)
    side.lineTo(center+r,top)
    side.closePath()
    path(c,side,'#dfaa74')
    oval(c,center,top,r,r*.14,'#ac704b')
    oval(c,center,top,r*.95,r*.105,'#5c3928')
    for(const cy of [top+r*.1,bottom-r*.115]){
      path(c,`M${center-r} ${cy}q${r} ${r*.274} ${r*2} 0`,null,'#823522',r*.047)
    }
    for(const d of [-1,1]){
      const phi=rad(angle+spacing*.5*d)
      if(Math.cos(phi)<=0)continue
      c.save()
      c.translate(center+r*.945*Math.sin(phi),y+r*.13*Math.cos(phi))
      c.scale(r*.245*Math.cos(phi),r*.245)
      if(d<0)oval(c,0,0,1,1,'#96381c','#4f2c1c',.066)
      else path(c,'M-1 0L0 -1L1 0L0 1Z','#343d45','#663319',.066)
      c.restore()
    }
    path(c,side,blend(c,center-r,0,center+r,0,['#250e086b','#5c28210a','#ffebcb33','#1f0b0659']))
  }
  modes.vessel=(c,[angle,spacing],both,block)=>{
    rect(c,0,0,W,H,'#f2e2c7')
    drawingTool(block,({values,set})=>{
      let offset
      return {begin(x){offset=values()[0]-x*.44},move(x){set(0,(x*.44+offset+720)%360)}}
    })
    const ring=new Path2D();ring.arc(450,115,75,0,Math.PI)
    oval(c,450,115,75,75,null,'#a98b6d',3)
    path(c,ring,null,'#d59a35',11)
    for(const d of [-1,1]){
      const phi=rad(angle+spacing*.5*d)
      const x=450+75*Math.sin(phi),y=115+75*Math.cos(phi)
      line(c,450,115,x,y,'#644a34',1.5)
      if(d<0)oval(c,x,y,12,12,'#96381c')
      else path(c,`M${x} ${y-16}l16 16 -16 16 -16 -16Z`,'#343d45')
    }
    if(both){
      cylinder(c,229,388,179,angle,spacing)
      cylinder(c,671,388,179,angle+180,spacing)
      label(c,say("正面","Front"),229,565);label(c,say("背面","Back"),671,565)
    }else cylinder(c,450,398,253,angle,spacing)
    grain(c,.07)
  }

  modes.warpBands=(c,[strength,count],flip,block)=>{
    const im=source('met833953',block)
    if(!im)return
    rect(c,0,0,W,H,'#372823')
    rect(c,42,192,816,376,'#bc8b4a')
    const unit=(x,y,width,height)=>{
      c.drawImage(im,.539*im.width,.225*im.height,.122*im.width,.324*im.height,x,y,width,height)
    }
    unit(421,20,58,142)
    const sizes=Array.from({length:count},(_,i)=>1-strength/100*Math.abs(i-(count-1)/2)/((count-1)/2))
    const total=sizes.reduce((a,b)=>a+b,0)
    let left=60
    sizes.forEach((s,i)=>{
      const span=780*s/total
      c.save();c.translate(left,205)
      if(flip&&i%2){c.translate(span,0);c.scale(-1,1)}
      unit(0,0,span,350)
      line(c,1,0,1,350,'#fff4d4',1.3)
      c.restore()
      left+=span
    })
    grain(c,.045)
  }

  modes.wrapFold=(c,[angle,edge],right,block)=>{
    const im=source('met823661',block)
    rect(c,0,0,W,H,'#3b3030')
    if(!im)return
    const f=edge/100,width=620,h=im.height*.853,sw=im.width*.86,sx=im.width*.069,sy=im.height*.074
    const height=width*h/sw,y=(H-height)*.5
    const a=450-width*(.5-f),b=W-a
    c.drawImage(im,sx+f*sw,sy,sw*(1-2*f),h,a,y,b-a,height)
    const scale=Math.cos(rad(angle))
    for(const side of (right?[-1,1]:[1,-1])){
      const start=side<0?a:b
      const w=width*f
      c.save()
      c.translate(start,0)
      c.scale(scale,1)
      if(Math.abs(scale)>.001){
        const left=side<0?-w:0
        c.drawImage(im,sx+(side<0?0:sw*(1-f)),sy,sw*f,h,left,y,w,height)
        rect(c,left,y,w,height,blend(c,0,0,w*side,0,['rgba(16,9,9,'+Math.sin(rad(angle))*.54+')','rgba(15,9,9,0)']))
      }
      c.restore()
      c.save();c.setLineDash([12,10])
      line(c,start,21,start,H-21,'#c48745',2);c.restore()
    }
  }

  // Analytic normals for a rippled wooden sample. Relief is not inferred from an object photograph.
  const lightMap=(()=>{
    let cache
    return ()=>{
      if(cache)return cache
      const w=840,h=397,pixels=w*h
      const xx=new Float32Array(pixels),yy=new Float32Array(pixels),tone=new Float32Array(pixels)
      const profile=new Float32Array(w)
      const rng=seeded(147)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=y*w+x
        const d=x+55*Math.sin((y-145)*.011+x*.0038)+24*Math.sin(y*.008)-325
        const dx=1+.209*Math.cos((y-145)*.011+x*.0038)
        const dy=.605*Math.cos((y-145)*.011+x*.0038)+.192*Math.cos(y*.008)
        let grad=0,depth=0
        for(const [pos,r] of [[-126,37],[38,55],[215,31]]){
          const t=(d-pos)/r
          if(Math.abs(t)<1){
            depth=.5+.5*Math.cos(t*Math.PI)
            grad=-Math.PI*.5*Math.sin(t*Math.PI)/r
          }
        }
        xx[i]=grad*dx;yy[i]=grad*dy
        if(y===198)profile[x]=depth
        const v=y*.73+Math.sin(x*.005+y*.03)*2+.004*x
        tone[i]=.92+.032*Math.sin(v*2.2)+.06*Math.sin(v*.41)+.05*Math.cos(v*.083)+.11*rng()
      }
      const canvas=document.createElement('canvas')
      canvas.width=w;canvas.height=h
      const context=canvas.getContext('2d')
      return cache={xx,yy,tone,profile,w,h,context,buffer:context.createImageData(w,h)}
    }
  })()
  modes.rakingLight=(c,[angle,depth],high)=>{
    const {xx,yy,tone,profile,w,h,context,buffer}=lightMap()
    const pixels=buffer.data,a=rad(angle),lx=Math.sin(a),lz=Math.cos(a)
    const amount=(high?1:-1)*depth*.4
    for(let i=0;i<xx.length;i++){
      const x=-xx[i]*amount,y=-yy[i]*amount
      const light=(x*lx+lz)/Math.hypot(x,y,1)
      const brightness=(.32+Math.max(0,light)*.92)*tone[i]
      pixels[4*i]=214*brightness
      pixels[4*i+1]=128*brightness
      pixels[4*i+2]=76*brightness
      pixels[4*i+3]=255
    }
    context.putImageData(buffer,0,0)
    rect(c,0,0,W,H,'#271c1a')
    c.drawImage(context.canvas,30,32)
    line(c,13,230,30,230,'#ffdf96',3);line(c,870,230,887,230,'#ffdf96',3)
    const shape=new Path2D()
    for(let i=0;i<w;i++)shape.lineTo(30+i,511-amount*profile[i])
    path(c,shape,null,'#ffdda2',3)
    shape.lineTo(870,573);shape.lineTo(30,573)
    path(c,shape,'#a36041')
  }
})()
