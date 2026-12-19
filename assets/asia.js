'use strict'
;(()=>{
  const {W,H,modes,source,rect,oval,path,blend,grain,seeded,clamp,drawingTool}=Atelier
  function sheet(w,h){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    return el.getContext('2d')
  }
  function clip(c,x,y,w,h){
    c.beginPath();c.rect(x,y,w,h);c.clip()
  }
  modes.handscroll=(c,[progress,windowSize],overview,block)=>{
    rect(c,0,0,W,H,'#3b4136')
    const im=source('met39915',block)
    if(!im)return
    const f=windowSize/100,u=(1-f)*(1-progress/100)
    const k=Math.min(792/(im.width*f),(overview?396:492)/im.height)
    const w=im.width*k*f,h=im.height*k
    const x=(W-w)/2,y=(overview?486:600)/2-h/2
    const drag=drawingTool(block,({set,values})=>{
      let origin,start
      return {
        begin(a){origin=a;start=values()[0]},
        move(a){set(0,start+(a-origin)*100/this.travel)},
      }
    })
    drag.travel=im.width*k*(1-f)
    rect(c,x-17,y-16,w+34,h+32,'#c6b58b')
    c.drawImage(im,im.width*u,0,im.width*f,im.height,x,y,w,h)
    for(const tx of [x-25,x+w+3]){
      rect(c,tx+4,y-32,14,h+64,'#201a17')
      rect(c,tx,y-16,22,h+32,blend(c,tx,0,tx+22,0,['#837054','#ecdbad','#a49475','#7e6a46']))
    }
    if(overview){
      const pw=270,ph=pw*im.height/im.width,l=(W-pw)/2
      c.drawImage(im,l,478,pw,ph)
      c.strokeStyle='#fff6d8';c.lineWidth=2
      c.strokeRect(l+pw*u,478,pw*f,ph)
    }
    grain(c,.025)
  }

  // A bundle of brush hairs is drawn along one tapered arc. Coherent gaps simulate dry brush.
  function leaf(c,x,y,angle,length,belly,water,amount,even,seed){
    const random=seeded(seed)
    c.save()
    c.translate(x,y);c.rotate(angle)
    const n=Math.max(18,Math.ceil(belly*2))
    for(let j=0;j<n;j++){
      const offset=(j/n-.5)
      const bend=length*.14
      const start=random()*.02
      const stop=1-random()*.04
      const trail=new Path2D()
      const t1=.22+.55*random(),t2=t1+random()*.46*(1-water)
      let gap=true
      for(let k=0;k<=140&&k/140<=amount;k++){
        const t=k/140
        if(t<start||t>stop||t>t1&&t<t2){gap=true;continue}
        const width=even?.78:Math.pow(Math.sin(Math.PI*t),.86)*(1.3-.53*t)
        const dy=offset*belly*width-bend*Math.sin(Math.PI*t)
        if(gap)trail.moveTo(length*t,dy)
        else trail.lineTo(length*t,dy)
        gap=false
      }
      c.globalAlpha=(.19+.54*water)*(.76+.24*random())
      path(c,trail,null,'#1d2924',.65+water*.85)
    }
    c.restore()
  }
  modes.inkleaf=(c,[progress,width,water],choice)=>{
    rect(c,0,0,W,H,'#ebe1cb')
    path(c,'M52 183H839',null,'#99886279',1)
    leaf(c,68,182,0,760,width*2.25,water/100,progress/100,choice,256)
    const last=progress/100
    oval(c,68+760*last,182-106*Math.sin(last*Math.PI),5,5,'#a54a38')
    path(c,'M48 561 Q233 419 472 377 Q577 351 801 343 M244 444Q307 363 438 324 M465 379 Q540 398 631 466',null,'#394137',4)
    const leaves=[[220,457,1.03,119],[313,385,-.95,128],[303,388,-.32,132],[328,369,.1,165],[396,333,-.55,152],[406,330,.2,124],[529,366,-.61,188],[546,368,.6,164],[566,421,1.16,170],[601,445,.6,159],[690,347,-.28,149],[714,348,.34,155],[720,348,.94,165]]
    leaves.forEach(([x,y,a,l],i)=>leaf(c,x,y,a,l,width*(.45+i%3*.14),water/100,last,choice,101+i*57))
    grain(c,.09)
  }

  let bandUnit
  function medallion(im){
    if(bandUnit)return bandUnit
    const unit=sheet(256,256)
    rect(unit,0,0,256,256,'#e3e8e9')
    unit.beginPath();unit.arc(128,128,126,0,Math.PI*2);unit.clip()
    unit.drawImage(im,im.width*.242,im.height*.462,im.width*.50,im.height*.375,2,2,252,252)
    bandUnit=unit.canvas
    return bandUnit
  }
  modes.wrapBand=(c,[degrees,count],bulge,block)=>{
    const im=source('met42505',block)
    rect(c,0,0,W,H,'#edece8')
    if(!im)return
    const tile=medallion(im),unit=864/count
    rect(c,18,21,864,113,'#e3e8e9')
    for(let i=0;i<count;i++){
      const span=Math.min(unit,104)
      c.drawImage(tile,18+unit*(i+.5)-span/2,78-span/2,span,span)
    }
    const u=degrees/360
    c.save();clip(c,18,21,864,113)
    for(const d of [-1,0,1]){
      c.strokeStyle='#a46323';c.lineWidth=4;c.strokeRect(18+864*(u+d-.25),23,432,109)
    }
    c.restore()
    // Project a ring of repeated squares around the front half of a vessel.
    const radius=245,cy=365
    const dh=Math.min(322,2*Math.PI*radius/count),y0=cy-dh/2
    const side=y=>radius*(1-(bulge?.31:0)*Math.pow(y/173,2))
    const body=new Path2D()
    for(const d of [1,-1]){
      for(let i=-173;i<=173;i+=2)body.lineTo(450+d*side(i),cy+i*d)
      if(d>0)body.quadraticCurveTo(450,573,450-side(173),cy+173)
    }
    body.closePath()
    path(c,body,'#e3e8e9','#8c98a0',2)
    c.save();c.clip(body)
    for(let x=-radius;x<radius;x+=1){
      const theta=Math.asin(x/radius),s=(theta/(Math.PI*2)+u+2)*count%1
      const a=Math.floor(s*255)
      const steps=bulge?15:1
      for(let j=0;j<steps;j++){
        const t=j/steps,y=y0+dh*t
        const dx=x*side(y-cy)/radius
        c.drawImage(tile,a,255*t,1.3,255/steps,450+dx,y,1.25,dh/steps+1)
      }
    }
    rect(c,150,180,600,370,blend(c,205,0,695,0,['#0c2538a1','#1f426a10','#ffffff24','#1b26330b','#1b294f9c']))
    c.restore()
    oval(c,450,cy-172,side(172),19,'#acb8c1','#435a78',2)
    oval(c,450,cy-172,side(172)-8,13,'#6b747d')
    path(c,`M${450-side(172)} 537Q450 573 ${450+side(172)} 537`,null,'#324876',3)
  }

  modes.reflectJar=(c,[opacity,shift],dir,block)=>{
    const im=source('met45432',block)
    rect(c,0,0,W,H,'#34352e')
    if(!im)return
    const w=596,h=w*im.height/im.width,x=152,y=-115
    const center=450+w*shift/100
    c.drawImage(im,x,y,w,h)
    c.save()
    clip(c,dir?x:center,0,dir?center-x:x+w-center,H)
    c.translate(2*center,0);c.scale(-1,1)
    c.globalAlpha=opacity/100
    c.drawImage(im,x,y,w,h)
    c.restore()
    c.drawImage(im,10,14,129,172)
    c.setLineDash([11,9])
    path(c,`M${center} 24V576`,null,'#753521',2)
  }

  let channels
  function separate(im){
    if(channels)return channels
    const w=1200,h=Math.round(w*im.height/im.width)
    const key=sheet(w,h),blue=sheet(w,h)
    key.drawImage(im,0,0,w,h)
    try {
      const neutral=key.getImageData(0,0,w,h)
      const ink=blue.createImageData(w,h)
      // Multiply the blue component by a residual key. At zero offset their product
      // restores the original channels apart from integer rounding.
      const a=neutral.data,b=ink.data
      for(let i=0;i<a.length;i+=4){
        const light=Math.max(a[i],a[i+1],a[i+2],1)
        for(let m=0;m<3;m++){
          const q=i+m
          b[q]=a[i+2]>a[i]?Math.max(1,Math.round(a[q]*255/light)):255
          a[q]=Math.round(a[q]*255/b[q])
        }
        b[i+3]=255
      }
      key.putImageData(neutral,0,0)
      blue.putImageData(ink,0,0)
    }catch{
      // A local file preview may prohibit pixel reads. Use a complementary split.
      blue.drawImage(im,0,0,w,h)
      for(const [ctx,color] of [[key,'#ffff00'],[blue,'#0000ff']]){
        ctx.globalCompositeOperation='lighten'
        rect(ctx,0,0,w,h,color)
      }
    }
    return channels=[key.canvas,blue.canvas]
  }
  modes.registry=(c,[dx,dy],choice,block)=>{
    const im=source('met45434',block)
    rect(c,0,0,W,H,'#f5e7cf')
    if(!im)return
    const [base,ink]=separate(im)
    const w=802,h=w*im.height/im.width,x=(W-w)/2,y=(H-h)/2
    if(!choice)c.drawImage(base,x,y,w,h)
    c.globalCompositeOperation='multiply'
    c.drawImage(ink,x+dx,y+dy,w,h)
    c.globalCompositeOperation='source-over'
    const marks='M27 54V17H64M838 583H873V546'
    if(!choice)path(c,marks,null,'#4d332d',2.5)
    c.translate(dx,dy);path(c,marks,null,'#24659c',2)
    drawingTool(block,({set,values})=>{
      let origin
      return {
        begin(a,b){const [x,y]=values();origin=[a-x,b-y]},
        move(a,b){set(0,a-origin[0]);set(1,b-origin[1])},
      }
    })
  }

  modes.margins=(c,[border,zoom],choice,block)=>{
    rect(c,0,0,W,H,'#343231')
    const [id,l,t,r,b]=[['met451262',.19,.28,.8,.847],['met451263',.375,.255,.836,.747],['met446266',.195,.21,.824,.79]][choice]
    const im=source(id,block)
    if(!im)return
    const s=Math.min(860/im.width,552/im.height)*zoom/100
    const a=im.width*s,h=im.height*s
    const x=450-a*(l+r)/2,y=300-h*(t+b)/2,inset=1-border/100
    c.save()
    clip(c,x+a*l*inset,y+h*t*inset,a*(1-(1-r+l)*inset),h*(1-(1-b+t)*inset))
    c.drawImage(im,x,y,a,h)
    c.restore()
  }

  function waxSample(c,weight,dye,finished,strokes){
    const cloth='#f1deaf',color='rgb('+[230-204*dye,216-163*dye,185-93*dye].join(',')+')'
    const wax=finished?cloth:'#ab6425'
    rect(c,0,0,W,H,finished?color:cloth)
    if(!finished)rect(c,0,482,W,118,color)
    const stem=new Path2D()
    const yAt=x=>320-x*.19+66*Math.sin((x-150)*Math.PI/235)
    for(let x=0;x<=W;x+=2)stem.lineTo(x,yAt(x))
    path(c,stem,null,wax,weight)
    const leaves=[[65,-1.15],[124,1.7],[213,-.98],[304,1.28],[376,-1.85],[440,.34],[530,-1.65],[620,.9],[683,-.97],[770,1.15],[832,-1.92]]
    for(const [x,a] of leaves){
      const y=yAt(x)
      c.save();c.translate(x,y);c.rotate(a)
      path(c,'M0 0Q29 -63 104 0Q42 42 0 0ZM0 0Q44 -9 78 -3',null,wax,weight*.63)
      for(let j=0;j<5;j++)oval(c,20+j*14,-33+Math.abs(j-2)*4,weight*.45,weight*.45,wax)
      c.restore()
    }
    for(let k=0;k<=W;k+=62)path(c,`M${k-31} 548l31 -31 31 31 -31 31Z`,null,cloth,weight*.72)
    for(const line of strokes){
      const p=new Path2D()
      for(const [x,y] of line.points)p.lineTo(x,y)
      path(c,p,null,wax,line.width)
      oval(c,...line.points[0],line.width/2,line.width/2,wax)
    }
    grain(c,.125)
  }
  modes.resist=(c,[weight,dye],finished,block)=>{
    const tool=drawingTool(block,({values,paint})=>{
      const lines=language.state.labs?.[block.dataset.room]?.lines||[]
      return {
        lines,
        begin(x,y){
          lines.push({points:[[x,y]],width:values()[0]})
          paint()
        },
        move(x,y){lines.at(-1).points.push([x,y]);paint()},
        reset(){lines.length=0},
      }
    })
    waxSample(c,weight,dye/100,finished,tool.lines)
  }
})()
