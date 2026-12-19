'use strict'
;(()=>{
  const {modes,mix,color,rgb,oval,path,rect,blend,clamp,seeded,grain}=Atelier
  const tau=Math.PI*2
  function mosaic(c,[size,angle,rough]){
    const rnd=seeded()
    const shell=[251,223,154],gold=[210,145,41],blue=[52,72,89],sage=[68,112,90],wine=[149,54,44]
    function motif(x,y){
      const u=x-450,v=y-300,d=Math.hypot(u,v)
      const petals=Math.cos(8*Math.atan2(u,v))
      if(d<26)return wine
      if(d<38)return shell
      if(d<50)return blue
      if(d<115+petals*57)return d<98+petals*53?shell:wine
      if(d<195)return sage
      if(d<213)return gold
      if(d<235)return blue
      if(d<250)return shell
      const r=Math.hypot((x+90)%180-90,(y+50)%100-50)
      if(Math.abs(x-450)>315)return r<18?wine:r<31?shell:blue
      if(Math.abs(x-450)>292)return wine
      return gold
    }
    const light=angle*Math.PI/180
    rect(c,0,0,900,600,'#583f2d')
    for(let y=-size;y<600+size;y+=size){
      for(let x=-size;x<900+size;x+=size){
        const a=x+size*.5,b=y+size*.5
        const tilt=(rnd()-.5)*rough/55
        const diffuse=clamp(Math.cos(light-tilt))
        const spec=Math.pow(Math.max(0,Math.cos(light-2*tilt)),24)
        const tone=motif(a,b)
        const tint=tone===gold?1:.62
        const base=rgb([26,19,23],tone,.59+.38*diffuse+rnd()*.09)
        c.save()
        c.translate(a,b);c.rotate(tilt*.056)
        const margin=size*.049
        rect(c,-size/2+margin,-size/2+margin,size-margin*2,size-margin*2,color(rgb(base,[255,245,196],spec*tint*.8)))
        rect(c,-size/2+margin,-size/2+margin,size-margin*2,size*.066,'#fff2cd87')
        rect(c,-size/2+margin,-size/2+margin,size*.065,size-margin*2,'#fffdcb52')
        c.restore()
      }
    }
    grain(c,.09)
  }

  function distantHills(c){
    rect(c,0,0,900,600,blend(c,0,60,0,450,['#6b94ac','#f5deb0']))
    oval(c,627,245,48,48,'#fff1ca')
    path(c,'M-180 360L30 296L105 317L281 213L359 260L418 250L602 317L758 213L874 254L1040 208V604H-190Z','#9babb0')
    path(c,'M-180 380Q126 242 294 329T690 320T1130 282V604H-180Z','#647872')
    path(c,'M-185 430Q200 335 498 381T1080 340V604H-185Z','#b4ac76')
    for(let i=0;i<12;i++){
      const xx=[76,99,284,390,475,520,731,815,876,898,930,966][i]
      const yy=363+Math.sin(i*33)*20
      const h=74+Math.sin(i*145)*28
      path(c,`M${xx} ${yy-h}q-37 ${h} 0 ${h}q37 0 0 -${h}Z`,i%2?'#324e44':'#4d6250')
    }
  }

  function arcades(c,[count,width,step]){
    const span=900/count
    const r=span*(1-width*.01)/2
    const base=267,stone='#5d4638'
    rect(c,0,0,900,600,stone)
    c.save()
    const holes=new Path2D()
    for(let i=-1;i<=count+1;i++){
      const cx=span*(i+.5-step*.01)
      holes.moveTo(cx-r,492)
      holes.arc(cx,base,r,Math.PI,tau)
      holes.lineTo(cx+r,492)
      holes.closePath()
    }
    c.clip(holes)
    c.translate(-step*.69,0)
    distantHills(c)
    rect(c,0,418,1000,74,'#c1a17b')
    for(let i=0;i<10;i++)rect(c,0,418+i*i,950,2,'#927657')
    c.restore()
    for(let i=-1;i<=count+1;i++){
      const cx=span*(i+.5-step*.01)
      const a=cx-span/2
      const s=span*width/100
      for(let j=0;j<13;j++){
        const p=new Path2D()
        const t=Math.PI+j*Math.PI/13
        p.arc(cx,base,r+2,t,t+.235)
        p.arc(cx,base,r+Math.min(44,s*.47),t+.235,t,true)
        p.closePath()
        path(c,p,['#ac8860','#bd936b','#cfae81','#ad855f'][j%4],'#392b22',1.2)
      }
      rect(c,a-s/2,base,s,232,blend(c,a-s/2,0,a+s/2,0,['#c59f72','#86684a','#553d32','#3e2b24','#917152']))
      for(const y of [base,460]){
        rect(c,a-s*.65,y,s*1.3,11,'#3d2a21')
        rect(c,a-s*.55,y+11,s*1.1,19,'#9f7957')
        rect(c,a-s*.55,y+11,s*1.1,3,'#cfb087')
      }
      path(c,`M${a-s*.35} 303Q${a} 299 ${a} 326Q${a} 299 ${a+s*.35} 303`,null,'#d0af74',2)
    }
    rect(c,0,492,900,108,blend(c,0,492,0,600,['#7b604a','#473229']))
    rect(c,0,489,900,5,'#d1af85')
    for(let i=-1;i<=count+1;i++){
      const cx=span*(i+.5-step*.01)
      path(c,`M${cx-r} 494h${r*2}l-94 106h${-r*2}Z`,'#dbad70a6')
    }
    grain(c,.12)
  }

  function windowLight(c,[intensity,lead],scheme){
    const palettes=[['#487bdf','#ce343e','#e8a93f','#eff9ec','#5438a1'],['#317968','#c55729','#ffc054','#fff3bd','#1d5494']]
    const jade=palettes[scheme]
    const ridge='#171420'
    rect(c,0,0,900,600,'#171522')
    const glass=(d,index)=>path(c,d,jade[index],ridge,lead)
    c.save()
    c.translate(450,300)
    oval(c,0,0,288,288,'#7a696a','#c7aaa0',4)
    oval(c,0,0,271,271,jade[4],ridge,lead*1.7)
    for(let i=0;i<12;i++){
      c.save()
      c.rotate(tau*i/12)
      glass('M0 0L-69 -260Q0 -278 69 -260Z',i%2?0:4)
      glass('M0 -54Q-71 -163 0 -232Q71 -163 0 -54Z',i%2?1:0)
      glass('M0 -88Q-39 -159 0 -204Q39 -159 0 -88Z',i%2?2:3)
      glass('M0 -112Q-20 -161 0 -180Q20 -161 0 -112Z',i%2?4:1)
      glass('M-60 -242Q-31 -276 0 -238Q31 -276 60 -242Q28 -227 0 -238Q-28 -227 -60 -242Z',2)
      oval(c,0,-249,10,10,jade[1],ridge,lead*.6)
      c.rotate(tau/24)
      oval(c,0,-202,19,28,jade[3],ridge,lead)
      oval(c,0,-202,8,13,jade[2],ridge,lead*.65)
      c.restore()
    }
    oval(c,0,0,78,78,jade[1],ridge,lead)
    for(let i=0;i<6;i++){
      c.rotate(tau/6)
      glass('M0 -10Q-52 -43 0 -70Q52 -43 0 -10Z',i%2?0:3)
    }
    oval(c,0,0,23,23,jade[2],ridge,lead)
    c.restore()
    const r=seeded()
    for(let i=0;i<2100;i++){
      const x=r()*900,y=r()*600
      if(Math.hypot(x-450,y-300)<265)oval(c,x,y,1+r()*11,1+r()*6,r()>.42?'#fff7b418':'#13132036',null,0,x)
    }
    const glow=c.createRadialGradient(413,249,24,450,300,305)
    glow.addColorStop(0,'#ffdeab40');glow.addColorStop(1,'#0c0a1700')
    rect(c,0,0,900,600,glow)
    c.globalAlpha=1-(.075+.925*intensity/100)
    rect(c,0,0,900,600,'#151424')
    c.globalAlpha=1
    grain(c,.045)
  }

  function perspective(c,[horizontal,height],clean){
    const vx=9*horizontal,vy=6*(100-height)
    const X=(x,t)=>mix(vx,x,t),Y=(y,t)=>mix(vy,y,t)
    const pt=(x,y,t)=>X(x,t)+' '+Y(y,t)
    const far=.28
    rect(c,0,0,900,600,'#c3a077')
    // Equal steps in depth project at reciprocally decreasing intervals.
    const layers=Array.from({length:10},(_,i)=>1/(1+(1/far-1)*i/9))
    path(c,`M0 0H900L${pt(900,0,far)}L${pt(0,0,far)}Z`,'#584635')
    for(let k=0;k<9;k++){
      const t=layers[k],s=layers[k+1]
      for(let i=-1;i<9;i++){
        const x=112.5*i
        for(const y of [0,600]){
          const ink=y===0?'#6d5240':(i+k)%2?'#936e59':'#e9ce9f'
          path(c,`M${pt(x,y,t)}L${pt(x+112.5,y,t)}L${pt(x+112.5,y,s)}L${pt(x,y,s)}Z`,ink,y?'#84634b':'#cb9b69',y?1:4*t)
        }
      }
      if(k%2===0){
        for(let side of [0,900]){
          const x=X(side,t),w=55*t
          rect(c,x-w/2,Y(0,t),w,600*t,blend(c,x-w/2,0,x+w/2,0,['#956344','#ffe6b9','#b3805d','#704536']))
          for(const v of [18,70,520,557])rect(c,x-w*.68,Y(v,t),w*1.36,22*t,'#724c38')
        }
      }
    }
    for(let a of [0,900]){
      for(let y of [0,63,482,561]){
        path(c,`M${a} ${y}L${pt(a,y,far)}L${pt(a,y+14,far)}L${a} ${y+14}Z`,'#ebc68a','#875d43',1)
      }
    }
    const left=X(0,far),top=Y(0,far),w=900*far,h=600*far
    rect(c,left,top,w,h,'#d9ad7e')
    c.save()
    c.translate(left,top)
    c.scale(far,far)
    const arc=new Path2D('M229 600V292A221 221 0 0 1 671 292V600Z')
    path(c,arc,null,'#896244',44)
    c.clip(arc)
    distantHills(c)
    c.restore()
    grain(c,.055)
    if(!clean){
      c.setLineDash([12,9])
      path(c,`M0 ${vy}H900`,null,'#fff',3)
      c.setLineDash([])
      for(const [a,b] of [[0,0],[900,0],[0,600],[900,600],[225,600],[675,600]]){
        path(c,`M${a} ${b}L${vx} ${vy}`,null,'#592a218c',5)
        path(c,`M${a} ${b}L${vx} ${vy}`,null,'#ffdf76',2.5)
      }
      oval(c,vx,vy,13,13,'#932e29','#fffce6',4)
    }
  }
  Object.assign(modes,{mosaic,arcades,window:windowLight,perspective})
})()
