'use strict'
;(()=>{
  const {W,H,modes,rect,oval,path,source,grain,seeded}=Atelier
  const tau=Math.PI*2
  function frame(c,im,x,y,w,h){
    const scale=Math.min(w/im.width,h/im.height)
    const a=im.width*scale,b=im.height*scale
    const left=x+(w-a)/2,top=y+(h-b)/2
    c.drawImage(im,left,top,a,b)
    return [left,top,a,b]
  }
  modes.independent=(c,[angle,saturation],choice,block)=>{
    const im=source('aic87045',block)
    rect(c,0,0,W,H,'#332e36')
    if(!im)return
    // Match the mask to the uncropped, framed photograph.
    c.translate(450-334*1.91/2,300-182*1.91)
    c.scale(1.91,1.91)
    c.drawImage(im,0,0,334,390)
    c.save()
    if(!choice){
      c.clip(new Path2D('M21 22H314V283L274 262L252 248L234 253L220 240L210 213L174 210L159 204L161 165L173 154L188 191L218 206L243 183L260 169L273 171L271 153L289 131L287 91L265 113L248 118L211 108L199 123L171 115L175 98L202 94L192 70L177 71L170 52L184 29L145 26L137 61L98 66L71 90L53 111L40 143L69 128L81 139L82 172L110 200L102 215L63 176L21 181Z'))
    }
    if('filter' in c){
      c.filter='hue-rotate('+angle+'deg) saturate('+saturation+'%)'
      c.drawImage(im,0,0,334,390)
    }else{
      c.globalCompositeOperation='hue'
      rect(c,0,0,334,390,'hsl('+(212+angle)+' 70% 52%)')
      c.globalCompositeOperation='saturation'
      rect(c,0,0,334,390,'hsl(210 '+saturation/2+'% 50%)')
    }
    c.restore()
    grain(c,.025)
  }

  modes.facets=(c,[degrees,shift],choice)=>{
    const tilt=degrees*Math.PI/180
    const edge='#292b39'
    function cup(x,tip,side,offset){
      const tall=224*Math.cos(side),base=95*Math.sin(side),lip=110*Math.sin(tip)
      const y=300-tall/2
      c.save()
      c.translate(x,y)
      // Parallel projection of a circular saucer and the loop of the handle.
      oval(c,12,tall+12,155,base*1.48+7,'#dfceab',edge,3)
      oval(c,12,tall+12,132,base*1.3+3,null,'#816440',2)
      c.save()
      c.scale(1,Math.cos(side))
      oval(c,118,106,60,73,null,edge,32)
      oval(c,118,106,60,73,null,'#f4e8ca',25)
      c.restore()
      for(const [i,left,right] of [[0,-130,-39],[1,-39,38],[2,38,130]]){
        c.save()
        c.translate(i===1?offset:0,i===1?-offset*.36:0)
        c.beginPath()
        c.rect(left,-130,right-left,580)
        c.clip()
        path(c,`M-110 0H110L95 ${tall} A95 ${base} 0 0 1 -95 ${tall} Z`,['#e1cba7','#fff2cf','#cd9d67'][i],edge,4)
        const a=tall*.48
        path(c,`M-103 ${a} A103 ${base} 0 0 0 103 ${a} L101 ${a+tall*.21} A101 ${base} 0 0 1 -101 ${a+tall*.21}Z`,'#254175')
        oval(c,0,0,110,lip,'#f5edcd',edge,4)
        oval(c,0,0,92,lip*.81,'#563626',edge,2)
        oval(c,-12,lip*.07,51,lip*.43,null,'#b49668',2)
        if(i===1&&offset!==0)rect(c,left,-lip,2,tall+base+lip,edge)
        c.restore()
      }
      c.restore()
    }
    rect(c,0,0,W,H,'#d8c6a7')
    path(c,'M0 0H545L0 445Z','#627377')
    path(c,'M0 460L900 150V600H0Z','#ae643e')
    path(c,'M310 600L900 328V600Z','#274057')
    rect(c,446,0,3,600,'#34303b')
    cup(201,tilt,tilt,0)
    cup(640,tilt,choice?tilt:.32,shift)
    grain(c,.095)
  }

  modes.counterweight=(c,[l,r,b],choice)=>{
    const start=170,size=560
    const x=size*l/100,y=size-size*b/100,end=size-size*r/100
    const colors=[['#bc2e22','#f0ce37','#154788'],['#f0ce37','#bc2e22','#154788'],['#555553','#cac9bb','#434449']][choice]
    rect(c,0,0,W,H,'#d4d2cc')
    c.translate(start,20)
    rect(c,0,0,size,size,'#f5f4ed')
    rect(c,0,0,x,202,colors[0])
    rect(c,end,91,size-end,y-91,colors[1])
    const bottom=x+(end-x)*.57
    rect(c,x,y,bottom-x,size-y,colors[2])
    const black='#121720'
    rect(c,x-5,0,10,size,black)
    rect(c,0,86,size,10,black)
    rect(c,0,197,x,10,black)
    rect(c,end-5,88,10,y-87,black)
    rect(c,x,y-5,size-x,10,black)
    rect(c,bottom-5,y,10,size-y,black)
    grain(c,.055)
  }

  modes.scraps=(c,[count,seed,turn],choice,block)=>{
    const prints=['cma138684','cma159216'].map(id=>source(id,block))
    rect(c,0,0,W,H,'#eee0c3')
    if(prints.some(im=>!im))return
    const rng=seeded(513829+seed*89053)
    for(let i=0;i<count;i++){
      const im=prints[Number(rng()>.55)]
      const a=100+rng()*134,b=64+rng()*149
      const u=.23+rng()*.3,v=.17+rng()*.30
      const h=.18*im.width/im.height*b/a
      const x=rng(),y=rng()
      c.save()
      c.translate(choice?106+i%6*139:140+620*x,choice?87+Math.floor(i/6)*142:119+362*y)
      c.rotate((2*rng()-1)*turn*Math.PI/180)
      c.translate(-a/2,-b/2)
      const edge=new Path2D(`M0 ${b*rng()*.32}L${a*.83} 0L${a} ${b*rng()*.34}L${a-8} ${b}L${a*.2} ${b-3}L4 ${b*.78}Z`)
      c.shadowColor='#4624145e';c.shadowOffsetY=4;c.shadowOffsetX=2;c.shadowBlur=6
      path(c,edge,'#ffebc8')
      c.shadowColor='transparent'
      c.clip(edge)
      c.drawImage(im,im.width*u,im.height*v,im.width*.18,im.height*h,0,0,a,b)
      c.restore()
    }
    grain(c,.08)
  }

  modes.frameStory=(c,[left,top,width],choice,block)=>{
    const im=source(choice?'loc8b29516':'loc8c52415',block)
    rect(c,0,0,W,H,'#25242a')
    if(!im)return
    const [x,y,w,h]=frame(c,im,18,25,411,550)
    const ratio=width/100, sx=left/100*(1-ratio),sy=top/100*(1-ratio)
    const a=x+sx*w,b=y+sy*h
    c.beginPath();c.rect(x,y,w,h);c.rect(a,b,w*ratio,h*ratio)
    c.fillStyle='#15121e96';c.fill('evenodd')
    c.lineWidth=3;c.strokeStyle='#ffefc4';c.strokeRect(a,b,w*ratio,h*ratio)
    c.drawImage(im,im.width*sx,im.height*sy,im.width*ratio,im.height*ratio,x+453,y,w,h)
  }

  modes.arcade=(c,[percent,rise,elevation],choice)=>{
    rect(c,0,0,W,H,'#e8efe9')
    const inclination=elevation*Math.PI/180
    function point(t,outer){
      const phi=t*tau*3.25-.7
      const radius=(202+36*t)*(outer?1:.65)
      const x=Math.cos(phi)*radius,z=Math.sin(phi)*radius,y=(.5-t)*3.25*rise
      return [x,z,y]
    }
    function model(cx,cy,angle,scale){
      const project=([x,z,y])=>[cx+x*scale,cy+scale*(z*Math.sin(angle)+y*Math.cos(angle))]
      const surface=[]
      for(let i=0;i<238;i++){
        const t=i/238,u=(i+1)/238
        const p=[point(t,1),point(t,0),point(u,0),point(u,1)]
        const skirt=[p[0],p[3],...([p[3],p[0]].map(([x,z,y])=>[x,z,y+21]))]
        const depth=p[0][1]*Math.cos(angle)-p[0][2]*Math.sin(angle)
        surface.push({depth,points:p,fill:u<=percent/100?'#b16c29':'#fff8e7'})
        surface.push({depth:depth+(p[0][1]>0?.02:-.02),points:skirt,fill:p[0][1]>0?'#397173':'#21464f'})
      }
      for(const q of surface.sort((a,b)=>a.depth-b.depth)){
        const poly=new Path2D()
        q.points.forEach(p=>poly.lineTo(...project(p)))
        poly.closePath()
        path(c,poly,q.fill,q.fill,1)
      }
      // The marker remains legible through the model like a location pin on a plan.
      const p=point(percent/100,true)
      const [x,y]=project(p)
      path(c,`M${x} ${y}v-25`,null,'#712e29',3)
      oval(c,x,y-25,10,10,'#dc8127','#fff9e9',3)
    }
    if(choice){
      model(228,304,Math.PI/2,.86)
      model(675,304,0,.86)
      rect(c,449,70,2,460,'#9caaa0')
      // Ruler for the selected viewing angle.
      path(c,`M600 537h150M600 537l${150*Math.cos(inclination)} ${-150*Math.sin(inclination)}`,null,'#804332',3)
    }else model(450,307,inclination,.92)
    grain(c,.035)
  }
})()
