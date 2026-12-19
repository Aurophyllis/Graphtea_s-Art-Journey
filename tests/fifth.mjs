import {run,noOverflow} from './browser.mjs'
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {topics} from '../src/fifth/data.mjs'
const errors=[]
const check=async(tag,fn)=>{
 try{await fn()}catch(e){console.error(tag,e.message.slice(0,500));errors.push(tag)}
}
async function interact(p,id){
 const $=s=>p.locator(s)
 const select=async(s,v)=>$(s).selectOption(String(v))
 const stage=$('#study-board')
 if(id===56){
  const old=await $('#bends').getAttribute('d')
  await $('#parallel').click()
  assert.notEqual(old,await $('#bends').getAttribute('d'))
  await $('#bend-reset').click()
  assert.equal(old,await $('#bends').getAttribute('d'))
  return
 }
 if(id===59){
  await $('#flatten').click()
  assert.equal(await $('#sequence').inputValue(),'0-0-0-0-0-0-0')
  await $('[data-petal="4"]').click()
  await $('#petal').focus();await p.keyboard.press('End')
  assert.equal(await $('#sequence').inputValue(),'0-0-0-0-88-0-0')
  await $('#transfer summary').click()
  await $('#sequence').fill('20-30-50-35-12-78-60');await $('#apply-fold').click()
  assert.equal(await $('#azimuth').inputValue(),'60')
  await $('#blossom').click()
  return
 }
 if(id===64){
  for(const [k,v]of Object.entries({maker:'A',work:'B',source:'C'}))await $('#maker-'+k).fill(v)
  await $('#study-act').click()
  assert.equal(await $('#note').inputValue(),'A · B · C')
 }else if(id===66){
  for(const n of [2,0,1,'again',0])await $('[data-story="'+n+'"]').click()
  await $('#study-act').click()
  assert((await $('#study-state').innerText()).includes('→'))
 }else{
  const before=await stage.innerHTML()
  for(const el of await $('[data-axis]').all()){
   if(await el.evaluate(e=>e.tagName==='SELECT'))await el.selectOption({index:1})
   else{
    await el.focus()
    await p.keyboard.press('End')
   }
  }
  if(id===57||id===58){
   await $('#study-act').click()
   assert((await $('#gesture-pad svg path').count())>0)
   if(id===57){
    const mark=$('#gesture-pad svg path').first()
    assert.equal(await mark.getAttribute('fill'),'none')
    assert.equal(await mark.getAttribute('stroke-width'),'14')
    assert.match(await mark.getAttribute('stroke'),/^#[0-9a-f]{6}$/i)
   }
   await $('#gesture-pad').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
   const box=await $('#gesture-pad').boundingBox()
   await p.mouse.move(box.x+28,box.y+26);await p.mouse.down()
   await p.mouse.move(box.x+125,box.y+69,{steps:7});await p.mouse.up()
   assert((await $('#gesture-pad svg path').count())>=2)
  }
  if(id===46){await $('#study-act').click();assert.equal(await $('[data-walk]').count(),1)}
  if(id===53)await $('[data-box="11"]').click()
  if(id===52)await $('#study-act').click()
  assert.notEqual(await stage.innerHTML(),before)
 }
 await $('#study-reset').click()
 await noOverflow(p)
}
async function galleries(open,home,en){
 const p=await open(en?320:1440,en?724:900)
 p.setDefaultTimeout(3500)
 const base=home+(en?'en/':'')
 for(const a of topics()){
  await check(a.id+' '+base,async()=>{
   await p.goto(base+'gallery-'+a.id+'.html#lab')
   await p.evaluate(()=>document.fonts.ready)
   await noOverflow(p)
   if(en)assert(!/\p{Script=Han}/u.test(await p.locator('main').innerText()),'Unexpected Han in English content')
   await interact(p,+a.id)
   await p.locator('[data-complete]').click()
   assert.equal(await p.locator('[data-complete]').getAttribute('aria-pressed'),'true')
  })
 }
 console.log('Interacted with all 30 studies',en?'EN 320':'ZH 1440')
 await p.close()
}
async function personal(open,home){
 const p=await open(390,850)
 p.setDefaultTimeout(4500)
 const $=s=>p.locator(s)
 const goto=path=>p.goto(home+path)
 const tap=async s=>$(s).tap()
 const swap=async path=>{await tap('[data-language]');await p.waitForURL(home+path)}
 await goto('gallery-v5.html')
 await noOverflow(p)
 await $('#v5-group').selectOption('0')
 assert.equal(await $('#atlas-list li:visible').count(),4)
 await tap('#period-37 [data-save]');await tap('#only-saved')
 assert.equal(await $('#atlas-list li:visible').count(),1)
 await swap('en/gallery-v5.html')
 assert.equal(await $('#atlas-list li:visible').count(),1)
 const [file]=await Promise.all([p.waitForEvent('download'),tap('#download-list')])
 assert((await readFile(await file.path(),'utf8')).includes('Northern Renaissance'))
 await goto('timeline-v5.html')
 assert.equal(await $('#atlas-list li').first().getAttribute('id'),'period-37')
 assert.equal(await $('#atlas-list li').last().getAttribute('id'),'period-66')
 await goto('gallery-56.html#lab')
 await tap('#parallel')
 await swap('en/gallery-56.html#lab')
 assert.equal(await $('#curvature').inputValue(),'0')
 await goto('gallery-59.html#lab')
 await tap('#flatten');await tap('[data-petal="1"]')
 await $('#petal').focus();await p.keyboard.press('End')
 await swap('en/gallery-59.html#lab')
 assert.equal(await $('#sequence').inputValue(),'0-88-0-0-0-0-0')
 assert.equal(await $('[data-petal="1"]').getAttribute('aria-pressed'),'true')
 await goto('gallery-37.html#lab')
 await $('#s0').focus();await p.keyboard.press('End')
 await swap('en/gallery-37.html#lab')
 assert.equal(await $('#s0').inputValue(),'100')
 await $('#note').fill('I saw myself <b>inside</b>.')
 await tap('[data-sense="0"]');await tap('#keep-moment')
 await tap('[data-complete]')
 await goto('gallery-37.html#reflection')
 await $('#note').fill('第二次我看到了窗外。')
 await tap('[data-sense="1"]');await tap('#keep-moment')
 await goto('gallery-15.html#reflection')
 await tap('[data-sense="3"]');await tap('#keep-moment')
 await goto('aesthetics.html')
 assert.equal(await $('.life-row [data-delete]').count(),3)
 assert.equal(await $('.life-note b').count(),0)
 await noOverflow(p)
 await tap('[data-filter="1"]')
 assert.equal(await $('.life-row').count(),1)
 await goto('journal.html')
 assert(await $('[data-favourite="topic-37"]').isVisible())
 assert.equal(await $('#volume-5 [data-count]').innerText(),'1')
 assert((await $('[data-note="37"]').innerText()).includes('第二次'))
 await goto('wardrobe-v5.html#look-4')
 assert.equal(await $('[data-outfit="0"]').inputValue(),'look-4')
 await $('[data-outfit="1"]').selectOption('look-6')
 await swap('en/wardrobe-v5.html#look-4')
 assert.equal(await $('[data-outfit="1"]').inputValue(),'look-6')
 await noOverflow(p)
 await goto('trace.html?from=room#fifth-irises-right')
 await p.waitForFunction(()=>document.querySelector('#original')?.src.includes('/irises-right.webp'))
 await tap('#choose')
 await $('#model-era').selectOption('v5')
 assert.equal(await $('#models-list button').count(),21)
 await tap('#close-picker')
 await goto('flowers.html#korin')
 await tap('#ground')
 await $('#word').fill('我想多看一次')
 await tap('[data-do="reveal"]')
 await tap('[data-do="lab"]')
 assert.equal(await $('.fold').count(),12)
 await tap('.dialog-head [data-do="close"]')
 await $('#word').fill('桥的另一端')
 await swap('en/flowers.html#korin')
 await noOverflow(p)
 assert.equal(await $('#word').inputValue(),'桥的另一端')
 await tap('[data-do="hide"]')
 assert.equal(await $('#word').inputValue(),'我想多看一次')
 await tap('[data-do="reveal"]')
 for(const id of ['morris','mucha','redon','monet']){
  await tap('.sequence [href="#'+id+'"]')
  await tap('[data-do="reveal"]')
  await tap('#lab-button')
  assert(await $('#aid').isVisible())
  await tap('.undo-lab')
  await noOverflow(p)
 }
 await tap('#nav a[href="#notes"]')
 assert.equal(await $('.leaf').count(),5)
 await goto('aesthetics.html')
 assert((await $('#life-list').innerText()).includes('桥的另一端'))
 await swap('en/aesthetics.html')
 await $('.life-row img').evaluateAll(els=>Promise.all(els.map(el=>{el.loading='eager';return el.decode()})))
 const [notes]=await Promise.all([p.waitForEvent('download'),tap('#export-life')])
 assert((await readFile(await notes.path(),'utf8')).includes('我想多看一次'))
 console.log('Album, five flower plates, drawing link, bilingual personal history, favourites and export passed')
 await p.close()
}
await run(async({open,home})=>{
 await Promise.all([galleries(open,home,false),galleries(open,home,true),check('personal',()=>personal(open,home))])
 assert.deepEqual(errors,[])
})
