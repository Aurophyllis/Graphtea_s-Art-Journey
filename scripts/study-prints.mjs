import {run} from '../tests/browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {topics} from '../src/fifth/data.mjs'

// The little prints are frames of our own teaching models, never images of the off-site works.
const dest=new URL('../assets/fifth/prints/',import.meta.url)
await mkdir(dest,{recursive:true})
const stops=topics().filter(a=>!a.images.length&&!['41','63','66'].includes(a.id))
await run(async({open,home})=>{
 const p=await open(1200)
 for(const {id} of stops){
  await p.goto(home+'en/gallery-'+id+'.html#lab')
  if(id==='57'||id==='58'){
   await p.locator('#study-act').click()
   if(id==='58')await p.locator('select[data-axis]').selectOption('2')
   else{
    const pad=p.locator('#gesture-pad')
    await pad.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
    const b=await pad.boundingBox()
    for(let i=0;i<4;i++){
     for(let j=0;j<66;j++){
      const t=j/65
      const x=.04+t*.9+Math.sin(t*13+i)*.07
      const y=.5+Math.cos(i+15*t)*.25+Math.sin(22*t+i*.15)*.15
      await p.mouse.move(b.x+b.width*x,b.y+b.height*y)
      if(j===0)await p.mouse.down()
     }
     await p.mouse.up()
    }
   }
  }
  const raw=await p.evaluate(id=>{
   const ns='http://www.w3.org/2000/svg'
   let s
   if(id==='53'){
    s=document.createElementNS(ns,'svg')
    s.setAttribute('viewBox','0 0 520 310')
    s.setAttribute('style','background:#f3e2c2')
    document.querySelectorAll('[data-box] svg').forEach((el,i)=>{
      const pack=el.cloneNode(true)
      for(const [k,v]of Object.entries({width:80,height:90,x:20+80*(i%6),y:20+90*Math.floor(i/6)}))pack.setAttribute(k,v)
      s.append(pack)
    })
   }else s=document.querySelector('#study-board svg.study-art,#optics-image,#hinged').cloneNode(true)
   for(const key of ['id','role','aria-label','class'])s.removeAttribute(key)
   for(const el of s.querySelectorAll('text'))if(!['43','52'].includes(id))el.remove()
   for(const el of s.querySelectorAll('[data-index]'))el.removeAttribute('data-index')
   if(id==='56'){
    const line=s.querySelector('path')
    line.removeAttribute('id')
    // Remove redundant straight segments only.
    line.setAttribute('d',line.getAttribute('d').split('M').map(row=>{
     const pts=row.trim().split('L')
     const y=i=>pts[i].split(' ')[1]
     return pts.filter((p,i)=>!i||i===pts.length-1||y(i-1)!==y(i)||y(i+1)!==y(i)).join('L')
    }).join('M'))
   }
   return new XMLSerializer().serializeToString(s)
  },id)
  assert(!/<(?:script|image|foreignObject)|href=|onload=/i.test(raw))
  const print=raw.replace(/(\d+\.\d\d)\d+/g,'$1').replace(/>\s+</g,'><')
  await writeFile(new URL(id+'.svg',dest),print+'\n')
  console.log(id,print.length)
 }
 await p.close()
})
