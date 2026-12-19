import assert from 'node:assert/strict'
import {run,capture,noOverflow,shots} from './browser.mjs'
import {models,topics,forRoom} from '../src/drawing.mjs'
import {rooms} from '../src/content/index.mjs'

const items=models()
async function ready(page,key){
  const t=items.find(m=>m.key===key)
  assert(t,key)
  await page.waitForFunction(({title,key})=>location.hash==='#'+key&&!document.querySelector('#sheet').hidden&&
    document.querySelector('#choose span').textContent===title,{title:t.title,key})
  const result=await page.evaluate(()=>{
    const img=document.querySelector('#original')
    const ink=document.querySelector('#ink')
    const a=img.getBoundingClientRect()
    const b=ink.getBoundingClientRect()
    const box=[(b.left-a.left)/a.width,(b.top-a.top)/a.height,b.width/a.width,b.height/a.height]
    return {box:box.map(x=>x*100),size:[ink.width,ink.height],original:[img.naturalWidth,img.naturalHeight],
      frame:ink.parentElement.style.cssText,scale:getComputedStyle(img).getPropertyValue('--img-w'),
      src:img.getAttribute('src'),credit:document.querySelector('#trace-credit').getAttribute('href')}
  })
  assert.equal(result.src,t.src)
  assert.equal(result.credit,'sources.html#'+(t.volume==='v5'?'v5-'+t.source:t.source?'source-'+t.source:'guide-images'))
  const [x,y,w,h]=t.crop||[0,0,100,100]
  const crop=t.turn?[100-y-h,x,h,w]:[x,y,w,h]
  assert(result.box.every((v,i)=>Math.abs(v-crop[i])<.035),t.key+' '+JSON.stringify(result))
  const [a,b]=result.size
  assert.equal(Math.max(a,b),2560)
  const [width,height]=t.turn?result.original.reverse():result.original
  const ratio=width*crop[2]/(height*crop[3])
  assert(Math.abs(a/b/ratio-1)<.002,t.key+' aspect ratio')
}

async function allReferences(page,home){
  await page.goto(home+'trace.html#guide-atelier')
  for(const t of items){
    await page.evaluate(id=>location.hash=id,t.key)
    await ready(page,t.key)
    if(rooms.some(p=>t.key==='art-'+p.cover)){
      await page.keyboard.press('g')
      assert(await page.locator('#sheet .diagram').isVisible())
      assert(await page.locator('#sheet .diagram path').evaluateAll(paths=>paths.every(el=>el.getTotalLength()>0)))
    }
    if(shots&&t.kind==='exercise'){
      await page.locator('#opacity').fill('100')
      const box=await page.locator('#ink').boundingBox()
      await page.screenshot({clip:box,path:'test-results/paper-'+t.key+'.jpg',type:'jpeg',quality:92})
    }
  }
  console.log('Loaded all',items.length,'models with correct canvas, original image, crop and attribution')
}

async function explore(page,home){
  const $=s=>page.locator(s)
  const count=n=>$('#models-list button').count().then(actual=>assert.equal(actual,n))
  await page.goto(home+'atelier.html')
  await noOverflow(page)
  await capture(page,'practice-entry')
  await $('.subject-links a').nth(2).click()
  await $('#models:visible').waitFor()
  assert(!page.url().includes('pick='))
  await count(topics[2].count)
  await capture(page,'patterns')
  for(const t of topics){
    await $('[data-subject="'+t.key+'"]').click()
    assert.equal(await $('#model-kind').inputValue(),t.key)
    await count(t.count)
    assert.equal(await $('#models-list').evaluate(e=>e.scrollWidth<=e.clientWidth),true)
    if(t.key==='architecture')await capture(page,'architecture')
  }
  await $('[data-subject="pattern"]').click()
  await $('#model-era').selectOption('03')
  await count(2)
  await $('#model-search').fill('梅花')
  await count(0)
  await $('#clear-filter').click()
  await count(items.length)
  await $('#model-search').fill('花纹')
  // Free text also finds the title of the porcelain flask 青花团花纹扁壶.
  await count(topics[2].count+1)
  assert(await $('#models-list [data-key="art-met42505"]').isVisible())
  await $('#models-list [data-key="detail-palmettes"]').click()
  await ready(page,'detail-palmettes')
  await noOverflow(page)
  await capture(page,'pottery')
  const box=await $('#ink').boundingBox()
  await page.mouse.move(box.x+box.width*.45,box.y+box.height*.75)
  await page.mouse.down()
  await page.mouse.move(box.x+box.width*.55,box.y+box.height*.25,{steps:15})
  await page.mouse.up()
  await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已保存'))
  await $('#help').click()
  await capture(page,'reference-note')
  await $('#related a[href="#art-met246725"]').click()
  await ready(page,'art-met246725')
  assert(await $('#undo').isDisabled())
  await $('#help').click()
  await $('#related a[href="#detail-meander"]').click()
  await ready(page,'detail-meander')
  assert(await $('#undo').isDisabled())
  await $('#choose').click()
  await $('[data-subject="draft"]').click()
  await count(1)
  await $('#models-list button').click()
  await ready(page,'detail-palmettes')
  assert(await $('#undo').isEnabled())
  await page.goto(home+'journal.html#drawings')
  await $('a[href$="#detail-palmettes"]').click()
  await ready(page,'detail-palmettes')
  assert.equal(await $('#return').getAttribute('href'),'journal.html#drawings')
  await page.goto(home+'gallery-15.html#studies')
  await capture(page,'room-practice','#studies')
  await noOverflow(page)
  await $('#studies .plain').click()
  await $('#models:visible').waitFor()
  await count(forRoom('15').length)
  await $('[data-subject="architecture"]').click()
  await count(1)
  await $('#models-list button').click()
  await ready(page,'detail-paris-corner')
  await $('#return').click()
  await page.waitForURL('**/gallery-15.html#studies')
  await $('[data-search]').click()
  await $('#search input').fill('圣母院西立面')
  await $('#matches a').first().click()
  await ready(page,'study-met268866')
  await capture(page,'cathedral')
  await page.goto(home+'sources.html#source-met268866')
  await capture(page,'supplement')
  await $('#source-met268866 h4 a').click()
  await ready(page,'study-met268866')
  await page.reload()
  await ready(page,'study-met268866')
  assert.equal(await $('#models').isVisible(),false)
  console.log('Subject filters, period list, related plates, separate drafts and return links OK',page.viewportSize().width)
}

async function compare(page,home){
  const $=s=>page.locator(s)
  const width=page.viewportSize().width
  const wait=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const check=async()=>{
    const result=await page.evaluate(()=>{
      const rect=id=>document.getElementById(id).getBoundingClientRect()
      const a=rect('reference-sheet'),b=rect('ink'),c=rect('reference-desk'),d=rect('desk')
      return [a.width-b.width,a.height-b.height,a.x-c.x-(b.x-d.x),a.y-c.y-(b.y-d.y)]
    })
    assert(result.every(v=>Math.abs(v)<.1),'Moving paper separated from reference '+result)
  }
  await page.goto(home+'trace.html#study-met268866')
  await ready(page,'study-met268866')
  await $('#opacity').fill('48')
  await $('#pair-view').click()
  assert.equal(await $('#opacity').inputValue(),'100')
  await $('#reference-desk #original').waitFor()
  await check()
  const r=await $('#reference-sheet').boundingBox()
  const pos=await $('#ink').boundingBox()
  if(width<500)assert(pos.y>r.y+r.height)
  else assert(pos.x>r.x+r.width)
  await noOverflow(page)
  await capture(page,'compare-cathedral')
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.5)
  await page.mouse.wheel(0,-285)
  await page.waitForFunction(()=>parseInt(document.querySelector('#zoom-level').textContent)>150)
  await wait()
  await check()
  const left=(await $('#ink').boundingBox()).x
  await page.mouse.down()
  await page.mouse.move(r.x+r.width*.5+23,r.y+r.height*.5-17,{steps:5})
  await page.mouse.up()
  await wait()
  assert(Math.abs((await $('#ink').boundingBox()).x-left-23)<1)
  assert(await $('#undo').isDisabled())
  await check()
  await $('#fit').click()
  await page.mouse.move(pos.x+pos.width*.15,pos.y+pos.height*.5)
  await page.mouse.down()
  await page.mouse.move(pos.x+pos.width*.85,pos.y+pos.height*.5,{steps:12})
  await page.mouse.up()
  const alpha=()=>$('#ink').evaluate(el=>el.getContext('2d').getImageData(el.width*.5,el.height*.5,1,1).data[3])
  assert(await alpha()>128)
  await page.keyboard.press('c')
  await $('#sheet #original').waitFor()
  assert.equal(await $('#opacity').inputValue(),'48')
  assert(await alpha()>128)
  await page.keyboard.press('c')
  await page.evaluate(()=>location.hash='detail-wave')
  await page.waitForFunction(()=>document.querySelector('#choose span').textContent.includes('涡卷')&&!document.querySelector('#sheet').hidden)
  assert.equal(await alpha(),0)
  assert.equal(await $('#boards').evaluate(e=>e.classList.contains('stacked')),true)
  await check()
  await capture(page,'compare-wave')
  await page.keyboard.press('c')
  await ready(page,'detail-wave')
  await page.goBack()
  await ready(page,'study-met268866')
  assert(await alpha()>128)
  await page.close()
  console.log('Side-by-side, stacked, matching zoom, reference drag, drawing and overlay OK',width)
}

await run(async({home,open})=>{
  for(const w of [1440,390])await compare(await open(w),home)
  const audit=await open(1366,880)
  await allReferences(audit,home)
  await audit.close()
  for(const w of [1440,390]){
    const page=await open(w)
    await explore(page,home)
    await page.close()
  }
  for(const [w,h] of [[320,568],[720,900],[768,1024],[640,320]]){
    const page=await open(w,h)
    await page.goto(home+topics[1].entry)
    await page.waitForSelector('#models:visible')
    await noOverflow(page)
    assert(await page.locator('#models-list').evaluate(e=>e.clientHeight>95&&e.clientWidth>=e.scrollWidth))
    await page.locator('#models-list button').last().click()
    await page.waitForSelector('#ink:visible')
    await noOverflow(page)
    await page.goto(home+'trace.html?from=room&lines=1#art-athens')
    await ready(page,'art-athens')
    assert(await page.locator('#sheet .diagram').isVisible())
    await page.mouse.click(w/2,h/2)
    await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已保存'))
    await noOverflow(page)
    await capture(page,'paper-toolbar')
    await page.close()
  }
  console.log('Selection works on small tablets, portrait phones and landscape phones')
})
