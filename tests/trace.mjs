import assert from 'node:assert/strict'
import {run,capture,noOverflow} from './browser.mjs'

async function inkWidth(page){
  return page.locator('#ink').evaluate(canvas=>{
    const ctx=canvas.getContext('2d')
    const pixels=ctx.getImageData(Math.floor(canvas.width/2),0,1,canvas.height).data
    let width=0
    for(let i=3;i<pixels.length;i+=4)if(pixels[i]>128)width++
    return width
  })
}

async function dragPen(page,pressure,y=.5){
  const client=await page.context().newCDPSession(page)
  const rect=await page.locator('#ink').boundingBox()
  const send=(type,t)=>client.send('Input.dispatchMouseEvent',{type,x:rect.x+t*rect.width,y:rect.y+y*rect.height,pointerType:'pen',
    force:type==='mouseReleased'?0:pressure,button:'left',buttons:type==='mouseReleased'?0:1})
  await send('mousePressed',.2)
  for(let i=1;i<=16;i++)await send('mouseMoved',.2+i*.0375)
  await send('mouseReleased',.8)
  await client.detach()
}

async function fileCheck(page,white){
  await page.locator('#download').click()
  const [download]=await Promise.all([page.waitForEvent('download'),page.locator(white?'#white':'#transparent').click()])
  const bytes=[]
  for await(const p of await download.createReadStream())bytes.push(p)
  assert(download.suggestedFilename().endsWith('.png'))
  const data='data:image/png;base64,'+Buffer.concat(bytes).toString('base64')
  const result=await page.evaluate(async uri=>{
    const im=new Image()
    im.src=uri
    await im.decode()
    const c=document.createElement('canvas')
    c.width=im.width;c.height=im.height
    const ctx=c.getContext('2d')
    ctx.drawImage(im,0,0)
    const sample=(x,y)=>[...ctx.getImageData(x,y,1,1).data]
    return [sample(0,0),sample(c.width*.5,c.height*.5),Math.max(c.width,c.height)]
  },data)
  assert.deepEqual(result,[white?[255,255,255,255]:[0,0,0,0],[19,18,22,255],2560])
}

async function checkNotebook(open,home,browser){
  const context=await browser.newContext({viewport:{width:1280,height:860},acceptDownloads:true})
  context.setDefaultTimeout(7500)
  const page=await context.newPage()
  await page.goto(home+'trace.html')
  await page.waitForSelector('#ink:visible')
  const stats=await page.evaluate(async()=>{
    const key='test-notebook'
    const strokes=Array.from({length:1200},(_,i)=>({rubber:i%29===0,size:10,pressure:true,points:[[i,10,.8],[i,30,.2]]}))
    const write=lines=>Sketchbook.save(key,{v:1,strokes:lines,width:1320,height:2560,modified:Date.now()})
    const check=async expected=>{
      const read=await Sketchbook.load(key)
      return JSON.stringify(read?.strokes)===JSON.stringify(expected)
    }
    await write(strokes)
    const initial=await check(strokes)
    const shorter=strokes.slice(0,64)
    await write(shorter)
    const truncated=await check(shorter)
    const more=[...shorter,...strokes.slice(-8)]
    await Promise.all([write(more.slice(0,-1)),write(more),write(more.slice(0,62)),write(more)])
    const changed=await check(more)
    const keys=[...await Sketchbook.keys()]
    await Sketchbook.save(key,null)
    const clear=await check(undefined)
    await write(more)
    return [initial,truncated,changed,keys,clear,await check(more)]
  })
  assert.deepEqual(stats,[true,true,true,['test-notebook'],true,true])

  // Both tabs start from the same blank version. A stale tab must keep
  // its own work exportable and cannot silently replace another drawing.
  const second=await page.context().newPage()
  await second.goto(home+'trace.html')
  await second.waitForSelector('#ink:visible')
  const line=async p=>{
    const r=await p.locator('#ink').boundingBox()
    await p.mouse.move(r.x+r.width*.2,r.y+r.height/2)
    await p.mouse.down()
    await p.mouse.move(r.x+r.width*.8,r.y+r.height/2,{steps:6})
    await p.mouse.up()
  }
  await line(page)
  await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已保存'))
  const before=await inkWidth(page)
  await second.locator('#width').fill('28')
  await line(second)
  await second.waitForFunction(()=>document.querySelector('#drawing-notice').textContent.includes('另一页'))
  assert(await inkWidth(second)>before)
  await fileCheck(second,false)
  await second.reload()
  await second.waitForSelector('#ink:visible')
  assert.equal(await inkWidth(second),before)
  await context.close()

  const blocked=await open(1280)
  await blocked.addInitScript(()=>Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('Blocked','SecurityError')}}))
  await blocked.goto(home+'trace.html')
  await blocked.waitForSelector('#ink:visible')
  assert.match(await blocked.locator('#saved').textContent(),/保存不可用/)
  await line(blocked)
  await blocked.waitForFunction(()=>document.querySelector('#saved').textContent.includes('未保存'))
  await fileCheck(blocked,true)
  await blocked.close()
  console.log('Long drawings, rapid undo, simultaneous tabs, blocked storage and recovery export OK')
}

async function pinch(page){
  const client=await page.context().newCDPSession(page)
  const r=await page.locator('#ink').boundingBox()
  const points=d=>[-1,1].map((s,i)=>({id:i+1,x:r.x+r.width*.5+s*d,y:r.y+r.height*.55}))
  const touches=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
  await touches('touchStart',points(30))
  await touches('touchMove',points(45))
  await touches('touchMove',points(70))
  await touches('touchEnd',[])
  await client.detach()
  await page.waitForFunction(()=>parseInt(document.querySelector('#zoom-level').textContent)>150)
  assert(await page.locator('#undo').isDisabled())
  await page.locator('#fit').click()
}

await run(async({home,open,browser})=>{
  const page=await open(1440)
  await page.goto(home+'gallery-15.html#work-aic81545')
  await page.locator('.artwork:visible [data-diagram]').click()
  await page.locator('.artwork:visible .draw-link').click()
  await page.waitForSelector('#ink:visible')
  await page.locator('#sheet .diagram:visible').waitFor()
  await capture(page,'guided-trace')
  await page.keyboard.press('g')
  assert(await page.locator('#sheet .diagram').isHidden())
  await page.locator('#guides').click()
  await page.locator('#pair-view').click()
  assert(await page.locator('#reference-sheet .diagram').isVisible())
  assert.equal(await page.locator('#sheet .diagram').count(),0)
  await page.locator('#pair-view').click()
  assert(await page.locator('#sheet .diagram').isVisible())
  await page.locator('#width').fill('18')
  await dragPen(page,.15)
  const thin=await inkWidth(page)
  await page.keyboard.press('Control+z')
  assert.equal(await inkWidth(page),0)
  await dragPen(page,.9)
  const thick=await inkWidth(page)
  console.log('Pen widths in exported pixels',thin,thick)
  assert(thin>0&&thick>thin*2)
  await page.keyboard.press('Control+z')
  assert.equal(await inkWidth(page),0)
  await page.keyboard.press('Control+Shift+z')
  assert.equal(await inkWidth(page),thick)
  await page.locator('#opacity').fill('63')
  await page.keyboard.press('v')
  assert.equal(await page.locator('#original').evaluate(el=>el.style.opacity),'0')
  assert(await page.locator('#sheet .diagram').isHidden())
  await page.keyboard.press('v')
  assert.equal(await page.locator('#original').evaluate(el=>el.style.opacity),'0.63')
  assert(await page.locator('#sheet .diagram').isVisible())
  await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已保存'))
  await page.reload()
  await page.waitForSelector('#ink:visible')
  assert.equal(await inkWidth(page),thick)
  await fileCheck(page,false)
  await fileCheck(page,true)
  await page.locator('#eraser').click()
  const r=await page.locator('#ink').boundingBox()
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.45)
  await page.mouse.down()
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.55,{steps:6})
  await page.mouse.up()
  assert.equal(await inkWidth(page),0)
  await page.locator('#undo').click()
  assert.equal(await inkWidth(page),thick)
  await page.locator('#clear').click()
  await page.locator('#cancel-clear').click()
  assert.equal(await inkWidth(page),thick)
  await page.locator('#clear').click()
  await page.locator('#confirm-clear').click()
  assert.equal(await inkWidth(page),0)
  await page.locator('#undo').click()
  assert.equal(await inkWidth(page),thick)
  await page.locator('#larger').click()
  assert.equal(await page.locator('#zoom-level').textContent(),'125%')
  await page.keyboard.down('Space')
  assert.equal(await page.locator('#desk').getAttribute('data-mode'),'pan')
  await page.keyboard.up('Space')
  assert.equal(await page.locator('#desk').getAttribute('data-mode'),'eraser')
  await page.keyboard.press('Tab')
  assert(await page.locator('#fit').evaluate(x=>x===document.activeElement))
  await page.keyboard.press('Space')
  assert.equal(await page.locator('#zoom-level').textContent(),'100%')
  await page.locator('#larger').click()
  await page.keyboard.press('h')
  const settle=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  await settle()
  const before=(await page.locator('#ink').boundingBox()).x
  await page.mouse.move(700,340);await page.mouse.down()
  await page.mouse.move(755,368,{steps:5});await page.mouse.up()
  await settle()
  const after=(await page.locator('#ink').boundingBox()).x
  assert(Math.abs(after-before-55)<1)
  await page.keyboard.press('0')
  await page.keyboard.press('b')
  await settle()
  await page.locator('#choose').click()
  await page.locator('#model-kind').selectOption('draft')
  assert.equal(await page.locator('#models-list button').count(),1)
  await page.locator('#model-kind').selectOption('story')
  await page.locator('#model-era').selectOption('15')
  await page.locator('#models-list button').first().click()
  await page.waitForFunction(()=>document.querySelector('#original').src.endsWith('/15-story.webp')&&!document.querySelector('#sheet').hidden)
  assert(await page.locator('#guides').isHidden())
  assert.equal(await page.locator('#boards .diagram').count(),0)
  assert.equal(await inkWidth(page),0)
  await capture(page,'trace')
  const ref=await page.locator('#ink').boundingBox()
  await page.mouse.move(ref.x+ref.width*.25,410);await page.mouse.down()
  await page.mouse.move(ref.x+ref.width*.75,410,{steps:20});await page.mouse.up()
  assert.equal(await inkWidth(page),6)
  await page.goBack()
  await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已恢复'))
  assert.equal(await inkWidth(page),thick)
  await page.close()

  for(const w of [320,390,720,768,1024]){
    const small=await open(w)
    await small.goto(home+'trace.html?from=wardrobe#guide-15-story')
    await small.waitForSelector('#ink:visible')
    await noOverflow(small)
    assert(await small.evaluate(()=>document.querySelector('#sheet').getBoundingClientRect().width<=innerWidth))
    await capture(small,'trace')
    if(w<500){
      await pinch(small)
      const b=await small.locator('#ink').boundingBox()
      await small.touchscreen.tap(b.x+b.width*.5,b.y+b.height*.5)
      assert.equal(await small.locator('#undo').isEnabled(),true)
    }
    await small.locator('#choose').click()
    await small.waitForSelector('#models:visible')
    await noOverflow(small)
    if(w===390)await capture(small,'trace-pick')
    await small.close()
  }
  await checkNotebook(open,home,browser)
  console.log('Trace OK · pressure, drawing, undo, redo, eraser, clearing, pan, zoom, autosave, drafts, transparent and white PNG, touch, layout')
})
