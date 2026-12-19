'use strict'
;(()=>{
  const {modes,oval,path,rect,blend,seeded,grain,source}=Atelier
  const horseOutline='M106 341 Q115 307 181 297 Q323 263 350 215 L324 199 Q350 110 449 71 L514 53 L543 63 L567 101 L623 91 L619 118 L586 120 L575 142 L554 116 L541 108 Q517 131 540 207 Q550 248 522 276 L529 374 L561 431 L582 427 L610 475 L606 511 Q577 507 579 483 L539 449 L533 527 Q566 565 527 570 Q502 546 522 516 L509 459 Q440 464 408 494 Q378 516 278 477 L252 536 L302 588 L325 633 L286 622 L216 557 L187 612 L190 640 L157 644 L175 601 L186 548 L213 507 L157 453 L116 413 L96 378 Q84 351 106 341'
  let horseLength
  function pigment(c,[line,fill,visible],choice,block){
    const im=source('horse',block)
    const random=seeded(1908)
    const rock=c.createRadialGradient(486,282,60,486,312,568)
    rock.addColorStop(0,'#eed09b');rock.addColorStop(.62,'#c08a57');rock.addColorStop(1,'#613625')
    rect(c,0,0,900,600,rock)
    c.save()
    c.translate(156,18);c.scale(.84,.84)
    for(let i=0;i<740;i++){
      oval(c,random()*1120-230,random()*750-35,3+random()**2*123,1+random()*21,random()>.5?'#6d39260e':'#ffd89e12',null,0,-.38+random()*.25)
    }
    path(c,'M-182 390L-40 296L-10 282L2 229L33 182L40 130L87 30M38 143L149 67L283 -47 M901 217L809 314L728 335L697 441L606 559L544 704 M687 462L740 470L819 515',null,'#5d302534',5)
    c.globalAlpha=fill/100
    path(c,'M100 334 Q236 296 356 218 Q420 109 512 54 Q548 41 597 107 L533 103 Q542 193 513 268 L530 379 L495 414 L472 310 Q443 347 398 433 Q362 460 262 407 Q230 391 207 478 L115 416Z',blend(c,190,110,444,433,['#733117','#c47028','#91411c']))
    path(c,'M105 331Q84 294 52 311L21 290L41 332L124 345M538 56L543 31L604 38L589 10L562 19Z','#80381d')
    c.globalAlpha=1
    if(!horseLength){
      const s=document.createElementNS('http://www.w3.org/2000/svg','path')
      s.setAttribute('d',horseOutline)
      horseLength=s.getTotalLength()
    }
    c.save()
    c.setLineDash([line/100*horseLength,horseLength+10])
    if(line>0)path(c,horseOutline,null,'#39241d',6)
    c.restore()
    c.globalAlpha=Math.min(1,line/40)
    path(c,'M345 210 Q341 223 319 195 Q362 74 507 56 Q435 100 402 208 Z M560 97 Q600 86 621 88L613 114L578 139Z M531 96l8 4l-13 3Z','#31201b')
    c.globalAlpha=Math.max(0,(line-60)/40)
    path(c,'M111 331Q96 403 131 518L121 626L103 638M201 530L277 468M506 468L504 409L543 381M581 468L600 496 M178 609L164 638',null,'#261915',9)
    c.restore()
    grain(c,.21)
    if(im&&visible){
      c.globalAlpha=visible/100
      c.drawImage(im,156,18,588,563)
    }
  }

  function register(c,[factor,rise]){
    const bronze='#693324', lapis='#215465',gold='#cd9344',papyrus='#ebd3a6'
    rect(c,0,0,900,600,blend(c,0,0,0,600,['#dcb882',papyrus,'#dbc18a']))
    for(const y of [32,543]){
      rect(c,0,y-6,900,2,bronze)
      for(let n=0;n<38;n++)rect(c,n*24,y,22,23,[lapis,'#a95136',gold,papyrus][n%4])
      rect(c,0,y+28,900,2,bronze)
    }
    rect(c,0,505,900,5,bronze)
    const lifted=rise*2.09
    if(rise)rect(c,385,505-lifted,231,4,bronze)
    function figure(x,base,scale,flip,leader){
      c.save()
      c.translate(x,base);c.scale(flip?-scale:scale,scale)
      const skin=leader?'#bb693e':'#a95331'
      path(c,'M-22 -81L-22 -20L-28 -5L-25 -1H13L14 -6L-10 -13L-4 -53L1 -84 M-11 -89L30 -42L43 -7L41 -1H79L78 -6L55 -13L45 -50L13 -90Z',skin,bronze,2)
      path(c,'M-27 -160Q-1 -173 0 -182L13 -189L14 -168L35 -158L31 -125L21 -101L-19 -101Z',skin,bronze,2)
      path(c,'M-26 -153L-38 -111L-34 -72L-27 -66L-24 -81L-24 -112L-11 -149 M24 -156L42 -127L67 -161L72 -171L79 -165L78 -153L46 -110L37 -110L17 -137',skin,bronze,2)
      path(c,'M-14 -207L15 -209L20 -200L29 -190L24 -190L22 -179L9 -179L7 -173L-14 -165Z',skin,bronze,2)
      path(c,'M-25 -164Q-33 -182 -27 -207Q-19 -226 14 -215L21 -205L6 -204L-3 -172Z','#28252b',bronze,2)
      path(c,'M7 -198Q13 -203 19 -197Q13 -194 7 -198L0 -200','#241f24')
      path(c,'M-25 -162Q-1 -138 35 -157',null,leader?gold:lapis,6)
      path(c,'M-24 -118L20 -118L40 -74L-27 -71Z','#f6e8c6',bronze,2)
      for(let k=0;k<5;k++)path(c,`M${-22+k*10} -113l${k*4} 38`,null,'#c6a16d',1)
      rect(c,-24,-119,45,7,leader?lapis:gold)
      if(leader){
        rect(c,-28,-209,49,5,gold)
        path(c,'M74 -194L74 -3',null,'#5b3b25',4)
        oval(c,74,-195,5,8,gold,bronze,2)
      }else{
        path(c,'M67 -169L72 -195M72 -194Q46 -196 46 -216Q66 -216 73 -201Q79 -220 97 -216Q93 -195 72 -194Z',lapis,lapis,2)
        oval(c,72,-208,6,16,gold)
      }
      c.restore()
    }
    figure(205,505,factor/100,false,true)
    figure(532,505-lifted,1,true,false)
    figure(752,505,1,true,false)
    for(let n=0;n<3;n++){
      const x=704+n*49
      oval(c,x,136,13,18,null,bronze,4)
      path(c,`M${x} 154v44m-19 -29h38`,null,bronze,5)
    }
    grain(c,.16)
  }

  function vase(c,[line,h],red){
    const clay='#d8864e',dark='#241b19'
    const figure=red?clay:dark,inner=red?dark:clay
    const wall=c.createRadialGradient(430,195,36,450,265,590)
    wall.addColorStop(0,'#f8edcc');wall.addColorStop(1,'#b49475')
    rect(c,0,0,900,600,wall)
    oval(c,450,560,270,18,'#5a352756')
    for(const sign of [-1,1]){
      c.save();c.translate(450,0);c.scale(sign,1)
      path(c,'M80 71C189 28 137 189 192 230',null,dark,24)
      path(c,'M85 67C188 17 151 194 204 231',null,'#745144',4)
      c.restore()
    }
    const body='M345 43Q332 59 366 65C385 170 208 153 235 327Q246 427 369 500L367 528Q344 534 338 549L345 559H555L562 549Q555 534 533 528L531 500Q654 427 665 327C692 153 515 170 534 65Q568 59 555 43Z'
    c.save()
    c.clip(path(c,body,dark))
    rect(c,205,160,490,256,inner)
    for(const y of [63,133,151,422,449,510,546])rect(c,200,y,500,4,clay)
    for(let x=210;x<680;x+=30){
      path(c,`M${x} 441v-11h18v7h-9M${x} 185l14 -19 14 19`,null,clay,3)
    }
    for(let n=-2;n<=2;n++){
      oval(c,450+n*30,103,8,21,clay,null,0,n*.22)
    }
    // Two profiles framing a circular shield.
    for(const dir of [-1,1]){
      c.save()
      c.translate(450+dir*131,201);c.scale(-dir*.87,.87)
      path(c,'M-20 23Q3 6 15 23L20 43L12 43L11 55L3 55L4 62L26 69L54 100L78 76L84 86L58 118L23 97L21 124L46 156L39 163L53 217L72 228H42L17 163L-2 153L-44 207L-32 229H-63L-57 198L-35 156L-41 153L-15 122L-20 90L-44 126L-53 119L-32 74L-10 61L-12 48Z',figure)
      path(c,'M-26 30Q-28 6 -6 9Q-1 -12 -46 4Q-62 14 -59 48Q-82 9 -49 -5Q2 -25 5 11Q15 13 22 23L3 32L-1 49L-26 63Z',figure)
      path(c,'M-17 30Q-8 22 14 22M3 36l8 -1M-17 87Q-1 95 20 86M-13 117Q0 122 21 117M-30 155L-7 131L18 132L32 157M-4 135L-21 153M6 135L13 155',null,inner,line)
      path(c,'M-73 217L81 9',null,figure,4)
      c.restore()
    }
    const y=347-h*.95
    oval(c,450,y,69,69,figure,inner,line)
    oval(c,450,y,57,57,null,inner,line)
    for(let i=0;i<8;i++){
      c.save();c.translate(450,y);c.rotate(i*Math.PI/4)
      path(c,'M0 -9Q-16 -25 0 -46Q16 -25 0 -9Z',inner)
      c.restore()
    }
    oval(c,450,y,8,8,inner)
    rect(c,200,20,500,550,blend(c,230,0,660,0,['#15090585','#ffffff10','#ffddbc22','#17070400','#13080665']))
    c.restore()
    oval(c,450,43,106,10,dark,clay,3)
    grain(c,.086)
  }

  function villa(c,[gap,shade],flat){
    const stone='#edc689'
    rect(c,0,0,900,600,blend(c,0,0,0,480,['#5293a1','#ccddd0','#f9d58d']))
    if(!flat){
      path(c,'M0 352L0 210L91 248L196 207L353 290L590 236L776 283L900 243V440H0Z','#89a599')
      path(c,'M0 372L0 308L92 267L173 301L375 275L492 315L649 279L787 285L900 214V441H0Z','#627c66')
      rect(c,300,234,300,155,'#966041')
      for(const x of [300,353,406,459,512,565])rect(c,x,225,26,174,blend(c,x,0,x+26,0,['#a57742','#ffda8f','#865530']))
      path(c,'M268 232L450 143L632 232Z','#bf633b',stone,9)
      path(c,'M318 218L450 157L582 218Z','#724532',stone,4)
      for(const x of [63,116,214,247,662,715,820]){
        oval(c,x,313,20,125+x%54,'#334e42')
        oval(c,x-9,303,8,100,'#536945')
      }
      for(let i=0;i<22;i++)rect(c,i*43,356,15,66,stone)
      rect(c,0,346,900,13,'#f9d7a1')
    }else{
      rect(c,0,0,900,440,'#963524')
      rect(c,0,86,900,77,'#346050')
      for(const y of [91,155,182,363,391])rect(c,0,y,900,6,stone)
      for(const x of [114,378,642])rect(c,x,110,90,31,'#be833c')
    }
    rect(c,0,420,900,100,'#a44530')
    rect(c,0,407,900,13,stone)
    rect(c,0,429,900,5,'#663227')
    rect(c,0,520,900,80,'#d3a972')
    for(let i=0;i<9;i++){
      rect(c,100*i+6,439,88,72,'#c26940')
      rect(c,100*i+13,445,74,62,'#a7462b')
    }
    for(const dir of [-1,1]){
      const x=450+dir*(112+gap*2.3)
      const column=blend(c,x-40,0,x+40,0,['#85552c','#fee2a4','#e4b269','#bb7635','#633925'])
      c.save()
      if(!flat){
        c.beginPath()
        c.rect(0,407,900,193)
        c.clip()
      }
      c.globalAlpha=shade/100*.8
      path(c,`M${x-76} 568L${x+74} 568L${x+226} 520L${x+226} 60H${x+143}V520Z`,'#42202a')
      c.restore()
      rect(c,x-41,88,82,446,column)
      for(let k=-3;k<=3;k++){
        rect(c,x+k*11-2,92,4,427,'#75472661')
        rect(c,x+k*11-4,92,2,427,'#fff5c49e')
      }
      for(const [w,y,h] of [[118,64,21],[96,86,9],[108,516,12],[128,529,16],[148,546,21]]){
        rect(c,x-w/2,y,w,h,column)
        rect(c,x-w/2,y,w,3,'#f8cc84')
      }
    }
    rect(c,0,0,900,68,'#732e20')
    rect(c,0,40,900,22,blend(c,0,40,0,62,[stone,'#ae6633',stone]))
    for(let i=0;i<39;i++)rect(c,i*24,15,15,15,'#c58646')
    grain(c,.16)
  }
  Object.assign(modes,{pigment,register,vase,villa})
})()
