'use strict'
;(()=>{
  const {W,H,modes,clamp,seeded,blend,rect,path,oval,grain}=Atelier

  // The shoulder and the head's local coordinates stay fixed as the neck changes.
  function profile(c,[length,shift],clean){
    rect(c,0,0,W,H,blend(c,100,0,800,600,['#38344a','#78617a','#45384c']))
    const pale='#f8e6c7',ink='#623e49',bronze='#c8a26d'
    for(const r of [273,265])oval(c,450,300,r,r,null,bronze,r===273?2:1)
    for(let i=0;i<72;i++){
      const a=Math.PI*i/36
      oval(c,450+269*Math.cos(a),300+269*Math.sin(a),1.4,1.4,bronze)
    }
    const x=-shift*.88,y=-length*.88
    const front='M401 292 Q382 297 377 285 L375 272 Q367 270 366 264 L370 259 L363 255 L369 245 L353 240 Q348 238 356 230 L373 203'
    const neck=(dx,dy)=>`M${401+dx} ${292+dy} C${433+dx} ${286+dy} ${436+dx} 360 380 386 Q323 413 303 455 L398 492 L580 490 C588 417 ${482+dx} 396 ${493+dx} ${262+dy} Z`
    const skin=blend(c,360+x,230+y,446+x,404,['#ffedcc','#dfb698','#c6947e','#ffe8cb'])
    path(c,neck(x,y),skin,ink,2)
    path(c,`M${400+x} ${290+y} Q${418+x} ${288+y} ${416+x} ${314+y} L${478+x} ${260+y}`,'#a77262')
    c.save()
    c.translate(x,y)
    path(c,front+' Q378 136 454 147 C565 155 561 266 481 278 L452 267 Q427 285 401 292Z',skin)
    path(c,front,null,ink,2.4)
    path(c,'M374 202Q390 189 411 201M375 208Q390 214 405 207Q384 222 375 215M411 281 Q437 273 445 263',null,ink,2)
    oval(c,381,212,3,4,ink)
    path(c,'M363 255Q371 248 387 258L367 265L370 259Z','#9b5052')
    const hair=blend(c,409,155,528,257,['#bb815f','#77444a','#41293b'])
    oval(c,535,191,50,41,hair,ink,2)
    path(c,'M372 199C346 103 480 94 508 153C538 178 531 234 510 268Q491 283 465 258L465 220Q410 212 398 173Q377 180 372 199',hair,ink,2)
    for(let i=0;i<5;i++)path(c,`M379 ${168-i*4} Q${404+i*13} ${134-i*6} ${422+i*14} ${178-i*2} T${497+i*5} ${237-i*6}`,null,'#f3c6848c',2)
    oval(c,460,229,12,18,'#e7bd99',ink,1,-.42)
    path(c,'M456 237Q447 211 465 224',null,ink,2)
    path(c,'M443 133 Q508 133 525 177 Q548 216 507 249',null,bronze,6)
    for(let i=0;i<12;i++)oval(c,440+i*7,131+i*i*.34,5,5,pale,bronze,1)
    oval(c,461,246,5,5,'#d8ab67')
    path(c,'M461 249Q444 284 461 284Q478 284 461 249',pale,bronze,2)
    c.restore()
    path(c,'M283 460Q319 398 384 384Q435 419 508 370Q584 396 623 482Q550 545 449 539Q346 538 283 460',blend(c,331,404,468,554,['#c97873','#8d465a','#562c4f']),ink,2)
    path(c,'M345 399 Q429 468 537 385 M337 404 Q431 488 547 388',null,bronze,3)
    for(let i=0;i<=22;i++){
      const t=i/22
      oval(c,345+190*t,394-14*t+108*t*(1-t),4.1,4.1,pale,bronze,1)
    }
    oval(c,439,443,12,17,'#2b615c',bronze,5)
    for(let i=0;i<5;i++)path(c,`M${308+i*9} ${436-i*6}Q${353+i*12} 490 ${403+i*30} 532`,null,'#ebbc9173',1.6)
    if(!clean){
      c.save()
      const line=new Path2D(front+' C367 176 380 126 434 125 Q544 117 510 268 L493 262 Q484 339 518 377 M401 292 C433 286 436 360 380 386')
      path(c,line,null,'#382239c7',6)
      c.setLineDash([10,6])
      path(c,line,null,'#fff8df',3.4)
      c.restore()
    }
    grain(c,.092)
  }

  // Lambert diffuse shading + half-vector highlight. Compute just the square around
  // the sphere, reusing a typed geometry buffer for the interactive frames.
  let sphere
  function model(){
    const canvas=document.createElement('canvas')
    const n=420
    canvas.width=n
    canvas.height=n
    const ctx=canvas.getContext('2d')
    const pixels=ctx.createImageData(n,n)
    const points=new Float32Array(n*n*3)
    for(let i=0;i<n*n;i++){
      const x=((i%n+.5)*2/n)-1,y=((Math.floor(i/n)+.5)*2/n)-1
      points[i*3]=x
      points[i*3+1]=y
      points[i*3+2]=Math.sqrt(Math.max(0,1-x*x-y*y))
      pixels.data[i*4+3]=255*clamp((1-Math.hypot(x,y))*n/2)
    }
    return {canvas,ctx,pixels,points}
  }

  function light(c,[angle,ambient,gloss]){
    const a=angle*Math.PI/180, fill=ambient/100, shine=gloss/100
    const lx=.8*Math.sin(a),ly=-.6,lz=.8*Math.cos(a)
    const hx=lx/Math.sqrt(2+2*lz), hy=ly/Math.sqrt(2+2*lz), hz=(lz+1)/Math.sqrt(2+2*lz)
    const halo=c.createRadialGradient(450+lx*470,100,0,450+lx*470,140,635)
    halo.addColorStop(0,`rgb(${90+64*fill},${58+48*fill},${43+34*fill})`)
    halo.addColorStop(1,`rgb(${11+65*fill},${8+54*fill},${11+47*fill})`)
    rect(c,0,0,W,H,halo)
    rect(c,0,375,W,225,blend(c,-lx*520+450,500,lx*520+451,350,['#41201c','#87432a','#df9651']))
    const random=seeded(8441)
    for(let i=0;i<240;i++){
      const x=random()*900,y=375+random()*225
      oval(c,x,y,10+random()*180,random()*.93,i%3?'#45191544':'#ffcb7533')
    }
    rect(c,0,375,W,225,`rgba(39,25,25,${.29*fill})`)
    c.save()
    c.translate(450,452)
    c.scale(1,.31)
    c.rotate(Math.atan2(-lz,-lx))
    const ink=`rgba(13,6,14,${.92-.55*fill})`
    oval(c,154,0,234,142,ink)
    oval(c,0,0,112,78,'#210d10b5')
    c.restore()
    if(!sphere)sphere=model()
    const {canvas,ctx,pixels,points}=sphere
    for(let k=0,i=0;i<points.length;i+=3,k+=4){
      const x=points[i],y=points[i+1],z=points[i+2]
      if(z<=0)continue
      const dot=x*lx+y*ly+z*lz
      const diffuse=Math.max(0,dot)
      const spec=shine*175*Math.pow(Math.max(0,x*hx+y*hy+z*hz),20+shine*190)
      const bounce=Math.max(0,y-.35)*Math.max(0,.44-dot)*Math.min(1,(1-y)*8)
      pixels.data[k]=22+fill*103+diffuse*(215-fill*97)+spec+bounce*106
      pixels.data[k+1]=14+fill*92+diffuse*(191-fill*76)+spec+bounce*49
      pixels.data[k+2]=20+fill*93+diffuse*(153-fill*74)+spec+bounce*22
    }
    ctx.putImageData(pixels,0,0)
    c.drawImage(canvas,293,138,314,314)
    grain(c,.065)
  }

  function rocaille(c,[move,bend],skeleton){
    const b=bend/100
    const dx=move*.91
    const gold=blend(c,0,60,0,540,['#844732','#cd9550','#a15d36','#d1994f','#854832'])
    rect(c,0,0,W,H,blend(c,0,100,0,560,['#dce6df','#fff2dd','#f1dacf']))
    path(c,'M25 25H875V575H25Z',null,gold,2)
    path(c,'M35 35H865V565H35Z',null,gold,1)
    c.setLineDash([4,8])
    path(c,'M450 35V565',null,'#985d4780',1.5)
    c.setLineDash([])
    const filigree=(d,size=7)=>{
      path(c,d,null,gold,size)
      if(!skeleton)path(c,d,null,'#ffe6a7',size/3)
    }
    function flower(x,y,r){
      c.save()
      c.translate(x,y)
      c.scale(r,r)
      for(let i=0;i<6;i++){
        c.rotate(Math.PI/3)
        oval(c,0,18,13,20,'#d88c98','#9d5f53',1)
        oval(c,0,18,8,13,'#f2bdba')
      }
      oval(c,0,0,10,10,'#fcdb86',gold,2)
      c.restore()
    }
    for(const sign of [-1,1]){
      c.save()
      c.translate(450+dx,322)
      c.scale(sign*(1-sign*dx/375),1)
      const swan=`M0 124 C110 138 128 -56 254 -46 S${352+b*60} ${152+b*28} 258 163 C${184-b*70} 178 ${182-b*30} ${59-b*40} 259 62 Q${291+b*46} 65 ${255+b*20} ${87+b*30}`
      const plume=`M0 124 C156 139 192 246 72 197 S-10 -31 177 -107 C306 -161 ${151-b*30} ${ -259-b*25} 131 -173 Q${125+b*25} -138 166 -165`
      filigree(swan,9)
      filigree(plume,7)
      filigree(`M0 63Q92 -70 82 -132T22 -188Q-14 ${ -154+b*69} 49 -152`,6)
      if(!skeleton){
        for(const [x,y,a,s] of [[98,64,.34,1],[143,16,.24,.8],[188,-22,.53,.6],[292,-33,1.42,.74],[340,17,1.75,.58],[99,-64,-.65,.62],[57,-43,-.48,.58],[215,132,-.65,.5],[93,150,1.74,.53]]){
          c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
          const wedge=`M0 0 Q-40 -54 ${b*13} -103 Q${52+30*b} -72 0 0Z`
          path(c,wedge,'#90af9f','#89633d',2)
          path(c,`M0 0Q9 -35 ${b*13} -93`,null,'#ffdda4',2)
          c.restore()
        }
        flower(263,103,.65)
        flower(227,-52,.87+sign*dx/440)
        flower(95,162,.49)
        for(let i=0;i<6;i++)oval(c,200+i*24,-67-Math.sin(i*.56)*21,4.5,4.5,'#fff2db',gold,1.7)
      }
      c.restore()
    }
    c.save()
    c.translate(450+dx,428)
    for(let i=-3;i<=3;i++){
      c.save()
      c.rotate(i*.27)
      path(c,'M0 0Q-41 -86 -22 -109Q0 -141 22 -109Q41 -86 0 0',skeleton?'#f9ebd6':'#f9d4c2',gold,3)
      if(!skeleton)path(c,'M0 0Q-6 -54 0 -100Q6 -54 0 0','#d99580')
      c.restore()
    }
    if(!skeleton)flower(0,6,1.05)
    c.restore()
    grain(c,.072)
  }

  function balance(c,[center,gap],clean){
    rect(c,0,0,W,H,blend(c,110,0,800,320,['#66554a','#463b38','#1e2028']))
    const gray=blend(c,0,0,140,0,['#594e44','#837b69','#655c52','#483f3c'])
    rect(c,0,0,143,424,gray)
    for(const x of [12,40,68,96,124])rect(c,x,0,2,424,'#beb29461')
    rect(c,0,424,W,176,blend(c,0,454,0,H,['#e2d3b1','#bcaa8f','#bfa782']))
    rect(c,0,552,W,48,blend(c,0,552,0,H,['#96816c','#53443c','#66503f']))
    const X=9*center,A=450-4.5*gap,B=900-A
    const ochre=blend(c,-71,0,76,0,['#915028','#e5995d','#ffc781','#bb7239','#6b3428','#86402a'])
    const vase=(x,y,d,colors,accents)=>{
      c.save();c.translate(x,y)
      const p=path(c,d,blend(c,-71,0,76,0,colors),'#402f2844',2)
      c.clip(p)
      for(const [y,h] of accents)rect(c,-99,y,198,h,ochre)
      c.restore()
    }
    const heights=[[-294,9],[-189,5],[-174,12],[-150,3],[-22,5]]
    for(const x of [X,A,B])oval(c,x+64,466,122,15,'#5433355e')
    for(const s of [-1,1]){
      c.save()
      c.translate(X,462)
      c.scale(s,1)
      path(c,'M28 -240 C96 -295 109 -208 62 -167',null,'#182327',12)
      path(c,'M27 -243 C95 -297 107 -210 60 -167',null,'#565863',3)
      c.restore()
    }
    vase(X,462,'M-40 0L-40 -11Q-25 -14 -23 -28 C-85 -127 -96 -185 -34 -210 L-29 -272Q-30 -293 -49 -295V-304H49V-295Q30 -293 29 -272L34 -210C96 -185 85 -127 23 -28Q25 -14 40 -11V0Z',['#303842','#66665f','#3e5052','#16242a','#212124'],heights)
    oval(c,X,158,49,4,'#211d20','#cd8957',2)
    vase(A,477,'M-35 0V-10Q-12 -13 -14 -37Q-72 -46 -80 -133H80Q72 -46 14 -37Q12 -13 35 -10V0Z',['#6d382a','#ce7849','#b45331','#692818','#38191a','#532617'],[[-124,5],[-111,3],[-35,6]])
    oval(c,A,344,80,8,'#692b1b','#e19a55',3)
    vase(B,477,'M-32 0V-10 Q-19 -13 -17 -28 Q-90 -73 -39 -116L-48 -132H48L39 -116Q90 -73 17 -28Q19 -13 32 -10V0Z',['#cbb396','#fff4d2','#dfcdb5','#928376','#5a4a44','#67544a'],[[-119,4],[-38,3]])
    oval(c,B,345,48,6,'#594036','#f7e7c1',2)
    grain(c,.078)
    if(!clean){
      c.setLineDash([9,7])
      path(c,'M50 477H850 M450 96V524',null,'#fff6e7',2)
      c.setLineDash([])
      const d=`M${A} 477L${X} 158L${B} 477Z`
      path(c,d,null,'#3f2319b0',6)
      path(c,d,null,'#ffe099',3)
      for(const [x,y] of [[A,477],[X,158],[B,477]])oval(c,x,y,7,7,'#9c3727','#ffeccb',3)
    }
  }
  Object.assign(modes,{profile,light,rocaille,balance})
})()
