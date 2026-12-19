import assert from 'node:assert/strict'
import {run,capture,noOverflow} from './browser.mjs'
import {dialogues,pairUrl} from '../src/content/dialogues.mjs'
import {groups,parallels} from '../src/content/route.mjs'
import {volumes,volumePath} from '../src/content/volumes.mjs'
import {models} from '../src/drawing.mjs'

const key='graphtea.museum.v1'
const attr=async(el,name,value)=>assert.equal(await el.getAttribute(name),value,name)
const legacy={completed:['01','16'],recent:['15','01'],notes:{'15':'雨后的倒影'},saved:['pearl'],quizzes:{'16':[1]},experiments:{'15':true}}

async function routes(page,home){
  const $=s=>page.locator(s)
  await page.goto(home)
  await page.evaluate(({key,legacy})=>localStorage.setItem(key,JSON.stringify(legacy)),{key,legacy})
  await page.reload()
  assert.equal(await $('.hero [data-count]').textContent(),'2')
  await attr($('[data-resume]'),'href','gallery-15.html')
  assert.equal(await $('.volumes a').count(),5)
  await attr($('.encounter a'),'href',pairUrl(...dialogues[0]))
  await capture(page,'encounter','.encounter')
  for(const [n,last] of [[2,'22'],[3,'29'],[4,'36'],[1,'16']]){
    await $('[data-current="'+n+'"]').click()
    const river=$('[data-river="'+n+'"]')
    await river.locator('[data-stop="'+last+'"]').click()
    assert(await $('#stop-'+last).isVisible())
    await noOverflow(page)
  }
  await $('[data-search]').click()
  await $('#search input').fill('雨落在哪里')
  await attr($('#matches a').first(),'href',pairUrl(...dialogues[0]))
  await $('#search input').fill('东方艺术')
  await $('#matches a[href="gallery-v3.html"]').click()
  await page.waitForURL(home+'gallery-v3.html')
  await capture(page,'asia-index')
  for(const vol of volumes){
    await $('.volumes a').nth(vol.id-1).click()
    await page.waitForURL(home+volumePath('gallery',vol))
    await attr($('.volumes [aria-current]'),'href',volumePath('gallery',vol))
    assert.equal(await $('.catalogue>a').count(),vol.last-vol.first+1)
    for(const btn of await $('[data-part]:not([data-part="all"])').all()){
      const n=Number(await btn.getAttribute('data-part'))
      await btn.click()
      assert.equal(await $('.catalogue>a:visible').count(),groups[n][3])
      await noOverflow(page)
    }
  }
  await $('.catalogue-links [href="gallery-all.html"]').click()
  await page.waitForURL(home+'gallery-all.html')
  assert.equal(await $('.catalogue>a').count(),36)
  for(const id of [16,22,29]){
    await page.goto(home+'gallery-'+id+'.html#echo')
    await $('.turn a').last().click()
    await page.waitForURL(home+'gallery-'+(id+1)+'.html')
    await noOverflow(page)
    if(id===22){
      await capture(page,'mountains')
      await $('[data-complete]').click()
      await attr($('[data-complete]'),'aria-pressed','true')
      await attr($('#navigation a').filter({hasText:'时间长河'}),'href','timeline-v3.html')
    }
  }
  await page.goto(home+'journal.html')
  assert.deepEqual(await $('.volume-ledger [data-count]').allTextContents(),['2','0','1','0','0'])
  assert((await $('[data-note="15"]').textContent()).includes(legacy.notes['15']))
  assert(await $('[data-favourite="pearl"]').isVisible())
  const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  for(const field of ['notes','quizzes','experiments','saved'])assert.deepEqual(saved[field],legacy[field])
  await page.goto(home+'timeline.html#period-16')
  await $('#period-16 .bridge a').click()
  await page.waitForURL(home+'timeline-v2.html')
  await $('#jump').selectOption('23')
  await page.waitForURL(home+'timeline-v3.html#period-23')
  assert.equal(await $('.itinerary li').count(),7)
  await $('#jump').selectOption('36')
  await page.waitForURL(home+'timeline-v4.html#period-36')
  await page.goto(home+'timeline-v3.html#parallel-time')
  await $('#centuries:visible').waitFor()
  for(const [n,[,title,,ids]] of parallels.entries()){
    await $('#centuries').selectOption(String(n))
    const section=$('[data-same-time]:visible')
    assert.equal(await section.locator('h3').textContent(),title)
    assert.equal(await section.locator('li').count(),ids.length)
    await attr(section.locator('.plain'),'href',pairUrl(...ids))
    await noOverflow(page)
    if(n===1)await capture(page,'parallel-time','#parallel-time')
  }
  await $('[data-same-time]:visible .plain').click()
  await page.waitForURL(home+pairUrl(...parallels.at(-1)[3]))
  await $('#pair-display [data-key]').first().waitFor()
  console.log('Four volumes, all 36 rooms, dates, transitions and first-edition progress OK')
}

async function pairings(page,home){
  const $=s=>page.locator(s)
  const current=()=>$('.comparison-panel').evaluateAll(list=>list.map(el=>el.dataset.key))
  const select=side=>$('[data-side="'+side+'"]')
  await page.goto(home+'compare.html')
  assert.deepEqual(await current(),dialogues[0].slice(0,2))
  await capture(page,'rain')
  for(const [i,[a,b,,question,hint]] of dialogues.entries()){
    await $('#pairing').selectOption(String(i))
    assert.deepEqual(await current(),[a,b])
    assert.equal(await $('#question').textContent(),question)
    assert.equal(await $('#observation p').textContent(),hint)
    assert.equal(await select(1).locator('option[value="'+a+'"]').isDisabled(),true)
    assert.equal(await select(0).locator('option[value="'+b+'"]').isDisabled(),true)
    assert.deepEqual(await $('.comparison-panel .draw-link').evaluateAll(links=>links.map(a=>a.hash)),['#art-'+a,'#art-'+b])
    await $('.comparison-panel img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())))
    await noOverflow(page)
  }
  await $('#next-question').click()
  assert.equal(await $('#pairing').inputValue(),'0')
  await $('#observation summary').click()
  assert(await $('#observation p').isVisible())
  await $('#swap-pair').click()
  assert.deepEqual(await current(),['met55433','aic20684'])
  assert(!await $('#observation p').isVisible())
  await $('#gray').click()
  assert.equal(await $('.comparison-panel img').first().evaluate(e=>getComputedStyle(e).filter),'grayscale(1)')
  await $('.comparison-panel [data-full]').last().click()
  assert.equal(await $('#viewer .view-stage img').evaluate(e=>getComputedStyle(e).filter),'grayscale(1)')
  await page.keyboard.press('Escape')
  await $('#gray').click()
  await select(0).selectOption('met39547')
  await select(1).selectOption('cma136928')
  assert.equal(await $('#pairing').inputValue(),'')
  const link=pairUrl('met39547','cma136928')
  assert.equal(page.url(),home+link)
  await page.reload()
  assert.deepEqual(await current(),['met39547','cma136928'])
  await $('.comparison-panel [data-full]').first().click()
  await $('#viewer:visible #view-trace').click()
  await $('#ink:visible').waitFor()
  assert.equal(new URL(page.url()).hash,'#art-met39547')
  await attr($('#return'),'href',link)
  await $('#return').click()
  await page.waitForURL(home+link)
  await $('.comparison-panel h2 a').last().click()
  await page.waitForURL(home+'gallery-36.html#work-cma136928')
  await $('#work-cma136928:visible').waitFor()
  await $('.across a').click()
  await page.waitForURL(url=>url.pathname==='/compare.html'&&url.searchParams.has('left'))
  assert((await current()).includes('cma136928'))
  await page.goto(home+'compare.html?left=invalid&right=cma136928')
  assert.deepEqual(await current(),dialogues[0].slice(0,2))
  console.log('26 comparison prompts, free choice, swap, values, viewer, tracing and return links OK')
}

async function browse(page,home){
  const $=s=>page.locator(s)
  await page.goto(home+'wardrobe.html#compare-23-36-study')
  await attr($('#first .expand'),'data-full','assets/guide/23-story.webp')
  await attr($('#second .expand'),'data-full','assets/guide/36.webp')
  await capture(page,'far-looks')
  await $('#album-volume').selectOption('3')
  assert.equal(await $('[data-select]:visible').count(),7)
  await $('[data-select="27"]').click()
  await attr($('#first .expand'),'data-full','assets/guide/27-story.webp')
  await noOverflow(page)
  await page.goto(home+'trace.html?from=room#art-met45434')
  await $('#choose').click()
  for(const id of ['v1','v2','v3','v4','23']){
    await $('#model-era').selectOption(id)
    const expected=models().filter(m=>m.volume===id||m.id===id)
    assert.equal(await $('#models-list button').count(),expected.length)
  }
  await $('#models-list [data-key="art-met39915"]').click()
  await $('#ink:visible').waitFor()
  await noOverflow(page)
  await page.goto(home+'atelier.html#directory')
  await $('#lab-volume').selectOption('3')
  assert.equal(await $('[data-exercise]:visible').count(),7)
  await $('#field').selectOption({label:'版画'})
  assert.equal(await $('[data-exercise]:visible').count(),1)
  await $('#lab-volume').selectOption('4')
  assert(await $('#lab-empty').isVisible())
  await $('#all-labs').click()
  assert.equal(await $('[data-exercise]:visible').count(),36)
  await noOverflow(page)
}

async function gestures(page){
  const $=s=>page.locator(s)
  const frame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const touch=page.viewportSize().width<720
  const client=touch?await page.context().newCDPSession(page):null
  for(const id of ['23','27','29','33']){
    await $('#pick-lab').selectOption(id)
    const lab=$('#lab-'+id)
    const canvas=lab.locator('canvas[data-settings]')
    await canvas.waitFor()
    await canvas.evaluate(el=>el.scrollIntoView({block:'center'}))
    await page.waitForFunction(id=>{
      const c=document.querySelector('#lab-'+id+' canvas')
      const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      for(let n=0;n<pixels.length;n+=2112)if(Math.abs(pixels[n]-pixels[0])>20)return true
    },id)
    await frame()
    const snapshot=()=>canvas.evaluate(el=>{
      const {width,height}=el
      const bytes=el.getContext('2d').getImageData(0,0,width,height).data
      if(!el._before)el._before=bytes
      let changed=0
      // Count visibly changed pixels. Antialiasing may switch on repeated canvas reads.
      for(let i=0;i<bytes.length;i+=16){
        if(Math.abs(bytes[i]-el._before[i])+Math.abs(bytes[i+1]-el._before[i+1])+Math.abs(bytes[i+2]-el._before[i+2])>90)changed++
      }
      return {settings:el.dataset.settings,changed}
    })
    const original=await snapshot()
    const rect=await canvas.boundingBox()
    const points=Array.from({length:13},(_,i)=>({
      x:rect.x+rect.width*(.3+i*.03),y:rect.y+rect.height*(.42+(id==='29'?i*.019:0)),
    }))
    if(touch){
      const gesture=(type,point)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:point?[point]:[]})
      await gesture('touchStart',points[0])
      for(const pt of points.slice(1))await gesture('touchMove',pt)
      await gesture('touchEnd')
    }else{
      await page.mouse.move(points[0].x,points[0].y)
      await page.mouse.down()
      for(const pt of points.slice(1))await page.mouse.move(pt.x,pt.y)
      await page.mouse.up()
    }
    await frame()
    const moved=await snapshot()
    if(id!=='29')assert.notEqual(original.settings,moved.settings,id+' did not respond')
    assert(moved.changed>100,id+' did not redraw')
    if(id==='29'){
      await lab.locator('[data-choice="1"]').click()
      await frame()
      assert((await snapshot()).changed>moved.changed*10)
      await capture(page,'dyed','#lab-29')
    }
    await lab.locator('[data-reset]').click()
    await frame()
    const after=await snapshot()
    assert.equal(after.settings,original.settings)
    if(id==='29')assert(after.changed<moved.changed*.1,'reset should clear the wax '+JSON.stringify({after,moved}))
    await noOverflow(page)
  }
  await client?.detach()
  console.log('Wardrobe, drawing and studio filters, handscroll, registration, wax and rotating cup OK')
}

await run(async({open,home})=>{
  for(const width of [1440,390]){
    console.log('Extended routes at',width)
    const page=await open(width)
    await routes(page,home)
    await pairings(page,home)
    await browse(page,home)
    await gestures(page)
    await page.close()
  }
})
