'use strict'
;(()=>{
  const {W,H,modes,clamp,mix,rgb,color,seeded,path,oval,rect,blend,grain,source}=Atelier
  function mist(c,[size,veil],night){
    const fog=veil/100
    const sky=night?['#101932','#283354','#748397','#d0b9a0']:['#555872','#b39393','#f0bb8b','#fbdbad']
    const dark=night?[14,19,35]:[40,36,45]
    const air=night?[154,170,200]:[249,204,171]
    const random=seeded(68)
    rect(c,0,0,W,H,blend(c,0,0,0,382,sky))
    const x=642,y=143
    const glow=c.createRadialGradient(x,y,0,x,y,180)
    glow.addColorStop(0,night?'#e0efff70':'#fff4b79e')
    glow.addColorStop(1,'#ffe8bc00')
    rect(c,0,0,W,H,glow)
    if(night){
      for(let i=0;i<118;i++)oval(c,random()*900,random()*220,1.1*random(),1,'#fcf4d79c')
      path(c,'M627 110 A34 34 0 1 0 675 154 A40 40 0 0 1 627 110','#fcf6d7')
    }else oval(c,x,y,39,39,'#fff6ce')
    for(let i=0;i<22;i++){
      const cx=random()*940,cy=88+random()*149
      oval(c,cx,cy,25+130*random(),random()*4,night?'#90a6bf28':'#feecce33',null,0,-.03)
    }
    for(let k=0;k<7;k++){
      const points=[]
      const amount=clamp(.12+(6-k)*.053+fog*(7-k)*.101,0,.99)
      const tint=rgb(dark,air,amount)
      const top=188+38*k
      let d='M0 605'
      let walk=0
      for(let u=0;u<=904;u+=3){
        walk=walk*.93+(random()-.5)*10
        const line=top-31*Math.sin(u*.012+4.8*k)+38*Math.cos(u*.0055+1.7*k)+walk-8*Math.sin(u*.027+2.1*k)
        points.push([u,line])
        d+='L'+u+' '+line
      }
      path(c,d+'L904 605Z',blend(c,0,top,0,top+118,[color(tint),color(rgb(tint,air,.05+fog*.59))]))
      for(const [u,line] of points){
        const h=(4+k*k*.87)*random()
        if(h<4)continue
        path(c,`M${u-h*.19} ${line+6}l${h*.19} -${h}l${h*.19} ${h}Z`,color(tint))
      }
    }
    const rock=color(dark)
    path(c,'M0 363L60 383L72 407L151 419L191 452L276 443L332 451L377 447L398 472L372 482L358 523L438 553L471 603H0Z',rock)
    path(c,'M120 423L208 460L329 459L373 453L386 469L365 465L291 472L241 496L135 489M308 493L389 473L364 501L341 526L353 557L289 544',night?'#333850':'#5b4844')
    for(let i=0;i<90;i++){
      const xx=random()*230+120,yy=454+random()*125
      path(c,`M${xx} ${yy}l${-random()*44} ${random()*11}`,null,'#efd0a329',1.4)
    }
    if(size>0){
      c.save()
      c.translate(317,457)
      c.scale(size*.06,size*.06)
      const edge=night?'#797884':'#a68670'
      path(c,'M-8 -38L9 -38L10 -2L15 0L6 0L0 -27L-4 0L-13 0L-9 -3Z',rock)
      path(c,'M-2 -85Q-15 -84 -18 -64L-27 -23Q-12 -30 -3 -20Q6 -17 17 -26L12 -73Q9 -85 -2 -85Z',rock)
      path(c,'M-2 -83 Q11 -87 14 -66L19 -54L25 -54M26 -61L22 0',null,rock,2.6)
      path(c,'M3 -81Q14 -78 12 -54L17 -26M-3 -80L-16 -30',null,edge,1.1)
      oval(c,-1,-91,7.6,9,rock)
      oval(c,0,-91,12.5,1.9,rock)
      path(c,'M0 -100Q7 -100 7 -93M0 -85L9 -81',null,edge,1.15)
      c.restore()
    }
    grain(c,.094)
  }

  function framing(c,[left,retained,up],large,block){
    rect(c,0,0,W,H,'#282420')
    const img=source('met435702',block)
    if(!img)return
    const w=img.naturalWidth,h=img.naturalHeight
    const sw=w*retained/100,sh=sw*H/W
    const sx=(w-sw)*left/100,sy=(h-sh)*up/100
    if(large){
      c.drawImage(img,sx,sy,sw,sh,0,0,W,H)
      return
    }
    const scale=410/w
    const X=26,Y=H/2-h*scale/2
    const rx=X+sx*scale,ry=Y+sy*scale,rw=sw*scale,rh=sh*scale
    c.drawImage(img,X,Y,w*scale,h*scale)
    rect(c,X,Y,w*scale,h*scale,'#16131aae')
    path(c,`M${rx+rw} ${ry}L462 163 M${rx+rw} ${ry+rh}L462 437`,null,'#f2dbb1ad',1.8)
    c.drawImage(img,sx,sy,sw,sh,rx,ry,rw,rh)
    c.strokeStyle='#ffefd4';c.lineWidth=3
    c.strokeRect(rx,ry,rw,rh)
    c.drawImage(img,sx,sy,sw,sh,462,163,412,412*H/W)
    c.strokeStyle='#d6be92';c.lineWidth=1.6
    c.strokeRect(462,163,412,412*H/W)
    c.fillStyle='#eddbbf'
    c.font='23px "Microsoft YaHei", sans-serif'
    c.fillText(say("原画","Original"),X,Y+h*scale+43)
    c.fillText(say("局部","Detail"),462,480)
  }

  let samples
  function strokeSamples(img,w,h){
    const layer=document.createElement('canvas')
    layer.width=w
    layer.height=h
    const ctx=layer.getContext('2d')
    ctx.drawImage(img,0,0,w,h)
    const data=ctx.getImageData(0,0,w,h).data
    const points=[]
    const random=seeded(173)
    // Leave the photograph's thin black surround out of the palette.
    for(let j=h*.038;j<h*.965;j+=5){
      for(let i=w*.033;i<w*.964;i+=5){
        const x=clamp(i+random()*5-2.5,0,w-1)
        const y=clamp(j+random()*5-2.5,0,h-1)
        const n=(Math.floor(y)*w+Math.floor(x))*4
        const u=x/w,v=y/h
        let angle
        if(u>.72&&u<.93&&v>.035+Math.abs(u-.845)*2.7&&v<.7)angle=-1.5+.2*Math.sin(y*.1)
        else if(v>.69)angle=-.24+.34*Math.cos(u*12+v*10)
        else if(v>.49)angle=.36*Math.sin(u*9)-.14
        else angle=Math.atan2((u-.42)*1.25,v-.2)+Math.cos(u*19+v*5)*.74
        points.push({x,y,angle,tone:'rgb('+data[n]+' '+data[n+1]+' '+data[n+2]+')',l:.62+random()*.72,noise:random()-.5})
      }
    }
    for(let i=points.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1))
      const p=points[i];points[i]=points[j];points[j]=p
    }
    return points
  }

  function rhythm(c,[paint,length],opt,block){
    rect(c,0,0,W,H,'#262941')
    const img=source('met436535',block)
    if(!img)return
    const w=Math.round(img.naturalWidth*H/img.naturalHeight)
    c.translate((W-w)/2,0)
    c.drawImage(img,0,0,w,H)
    if(paint===0)return
    if(!samples)samples=strokeSamples(img,w,H)
    c.beginPath();c.rect(w*.03,H*.034,w*.938,H*.93);c.clip()
    c.globalAlpha=paint/100
    const half=Math.PI/2
    for(const p of samples){
      const angle=(opt===0?p.angle:opt===1?0:half)+p.noise*.23
      c.fillStyle=p.tone
      c.beginPath()
      c.ellipse(p.x,p.y,p.l*length*.5,2.8,angle,0,Math.PI*2)
      c.fill()
    }
  }
  Object.assign(modes,{mist,framing,rhythm})
})()
