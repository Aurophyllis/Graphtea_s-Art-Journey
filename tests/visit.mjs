import assert from 'node:assert/strict'
import {capture, noOverflow, run} from './browser.mjs'
import {rooms} from '../src/content/index.mjs'
import {inLanguage,localize} from '../src/locale.mjs'
import {experiments} from '../src/content/experiments.mjs'
import {models} from '../src/trace.mjs'

const settle=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
const ready=page=>page.evaluate(()=>document.fonts.ready)
const attr=(node,name,expected)=>node.getAttribute(name).then(value=>assert.equal(value,expected,name+' on '+node))
const go=async(page,url)=>{
  await page.goto(url)
  await ready(page)
  await noOverflow(page)
}

async function slowNavigation(page,home){
  // A public host can deliver the selectable HTML before the deferred script.
  for(const [name,script,id,expected] of [
    ['timeline','route','jump','period-15'],
    ['sources','sources','source-jump','era-15'],
    ['wardrobe','wardrobe','period-first','look-04'],
  ]){
    const pattern='**/assets/'+script+'.js*'
    let release
    const held=new Promise(done=>{release=done})
    await page.route(pattern,async route=>{await held;await route.continue()})
    const chooser=page.locator('#'+id)
    try{
      await page.goto(home+name+'.html',{waitUntil:'commit'})
      await chooser.waitFor({state:'attached'})
      assert(await chooser.isDisabled(),name+' allows input before change handler is ready')
    }finally{release()}
    await page.waitForLoadState('domcontentloaded')
    assert(await chooser.isEnabled())
    await chooser.selectOption(expected.slice(-2))
    await page.waitForURL('**/'+name+'.html#'+expected)
    await page.unroute(pattern)
  }
  console.log('Period selectors on slow connections OK',page.viewportSize().width)
}

async function entrance(page,home,mobile){
  const $=s=>page.locator(s)
  await go(page,home)
  await capture(page,'entrance',null,true)
  if(mobile){
    await $('.menu').click()
    await attr($('.menu'),'aria-expanded','true')
    assert(await $('#navigation').isVisible())
    await capture(page,'menu')
    await page.keyboard.press('Escape')
    assert(await $('#navigation').isHidden())
  }else{
    await $('[data-shift="1"]').click()
    await page.waitForFunction(()=>document.querySelector('#featured').scrollLeft>0)
    await $('[data-shift="-1"]').click()
    await page.waitForFunction(()=>document.querySelector('#featured').scrollLeft===0)
  }
  await $('[data-stop="01"]').click()
  await page.keyboard.press('End')
  await attr($('[data-stop="16"]'),'aria-pressed','true')
  assert(await $('#stop-16').isVisible())
  await page.keyboard.press('ArrowLeft')
  assert(await $('#stop-15').isVisible())
  await capture(page,'river','.river')
  await go(page,home+'timeline.html')
  await capture(page,'timeline')
  for(const i of [1,2,3,0]){
    await $('[data-window="'+i+'"]').click()
    assert(await $('#span-'+i).isVisible())
    await noOverflow(page)
  }
  assert.equal(await $('.itinerary li').count(),16)
  await $('#jump').selectOption('12')
  await page.waitForURL('**/timeline.html#period-12')
  await settle(page)
  const top=(await $('#period-12').boundingBox()).y
  assert(top>35&&top<220,'target behind toolbar '+top)
  await capture(page,'timeline-stop')
  await $('#period-12 .bridge a').click()
  await page.waitForURL('**/timeline.html#period-13')
  await go(page,home+'gallery.html')
  await capture(page,'gallery')
  for(const [id,n] of [['0',4],['1',3],['2',4],['3',5],['all',16]]){
    await $('[data-part="'+id+'"]').click()
    assert.equal(await $('.catalogue>a:visible').count(),n)
  }
  if(mobile)await $('[data-search]').click()
  else await page.keyboard.press('/')
  await $('#search input').fill('没有这张画的名字')
  assert.equal(await $('#matches a').count(),0)
  await $('#search input').fill('梵高')
  assert((await $('#matches a').count())>=3)
  await capture(page,'search')
  await $('#search input').fill('梳妆的女子')
  await page.keyboard.press('Enter')
  await page.waitForURL('**/gallery-15.html#work-aic11723')
  await $('#work-aic11723').waitFor({state:'visible'})
  await $('[data-search]').click()
  await $('#search input').fill('压感')
  await attr($('#matches a').first(),'href','trace.html?from=atelier#guide-atelier')
  await page.keyboard.press('Escape')
  console.log('Entrance, menu, timeline, filters and search OK',page.viewportSize().width)
}

async function labCheck(page,p){
  const block=page.locator('.experiment[data-room="'+p.id+'"]')
  const canvas=block.locator('canvas')
  await block.scrollIntoViewIfNeeded()
  await block.locator('canvas[data-settings]').waitFor()
  // Reading pixels can move Chromium from GPU to CPU antialiasing. Compare
  // sampled channel deltas and exact control state instead of byte equality.
  const measure=async()=>{
    await settle(page)
    return canvas.evaluate(c=>{
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      if(!c._reference)c._reference=data
      let diff=0,covered=0
      for(let j=0;j<data.length;j+=52){
        for(let k=0;k<3;k++)diff+=Math.abs(data[j+k]-c._reference[j+k])
        if(data[j+3])covered++
      }
      return {diff:diff*52/(3*data.length),covered,settings:c.dataset.settings}
    })
  }
  if(['14','16','17','20','21','23','25','26','27','28','30','31','34','35'].includes(p.id)){
    await page.waitForFunction(id=>{
      const c=document.querySelector('.experiment[data-room="'+id+'"] canvas')
      const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data
      for(let i=0;i<data.length;i+=3172)if(data[i]!==data[0])return true
    },p.id)
  }
  const baseline=await measure()
  assert(baseline.covered>72000,'empty drawing '+p.id)
  const reset=async()=>{
    await block.locator('[data-reset]').click()
    const restored=await measure()
    assert.equal(restored.settings,baseline.settings)
    assert(restored.diff<1.1,'reset '+p.id+' delta '+restored.diff)
  }
  for(const input of await block.locator('input[type=range]').all()){
    for(const attr of ['min','max']){
      const newValue=await input.getAttribute(attr)
      if(newValue===await input.inputValue())continue
      await input.fill(newValue)
      assert((await measure()).diff>.03,p.id+' '+await input.getAttribute('id'))
      assert((await input.getAttribute('aria-valuetext')).startsWith(newValue))
      await reset()
    }
  }
  for(const option of (await block.locator('[data-choice]').all()).slice(1)){
    await option.click()
    await attr(option,'aria-pressed','true')
    assert((await measure()).diff>.03,'option '+p.id)
    await reset()
  }
  await block.locator('summary').click()
  assert(await block.locator('details p').isVisible())
  await block.locator('summary').click()
  await noOverflow(page)
}

async function galleries(page,home,english=false){
  const $=s=>page.locator(s)
  const entries=english?inLanguage('en',()=>localize(rooms)):rooms
  const shot=(name,selector)=>capture(page,(english?'en-':'')+name,selector)
  for(const p of entries){
    const id=p.id
    await go(page,home+'gallery-'+id+'.html')
    await $('.opening img').evaluate(el=>el.decode())
    assert((await $('h1').textContent()).includes(p.name))
    if(['01','07','08','10','15','16','17','22','23','24','25','26','27','28','30','33','36'].includes(id))await shot('room-'+id)
    assert.equal(await $('.chapters a').count(),p.pairing?9:8)
    await attr($('.chapters a[href="#studies"]'),'href','#studies')
    if(id==='15')await shot('context','#history')
    for(const w of p.works){
      const art=$('#work-'+w.id)
      await $('[data-work-tab="'+w.id+'"]').click()
      await art.waitFor({state:'visible'})
      await art.locator('img').evaluate(async el=>{el.loading='eager';await el.decode()})
      await attr(art.locator('.draw-link'),'href','trace.html?from=room#art-'+w.id)
      if(w.id==='aic81545')await shot('reading','#works')
      if(w.diagram){
        await art.locator('[data-diagram]').click()
        await shot(id==='08'?'diagram':'diagram-'+id,'.art-stage')
        assert(await art.locator('.diagram').isVisible())
        await noOverflow(page)
        await attr(art.locator('.draw-link'),'href','trace.html?from=room&lines=1#art-'+w.id)
        await art.locator('[data-diagram]').click()
        await attr(art.locator('.draw-link'),'href','trace.html?from=room#art-'+w.id)
        assert(await art.locator('.diagram').isHidden())
      }
      await art.locator('[data-pins]').click()
      assert(await art.locator('.spots').isHidden())
      await art.locator('[data-pins]').click()
      for(const [k,[name]] of w.details.entries()){
        await art.locator('[data-spot="'+k+'"]').click()
        assert.equal(await art.locator('.stage-caption strong').textContent(),name)
        assert((await art.locator('.frame img').evaluate(el=>el.style.transform)).includes('scale('))
        if(!k&&w.id==='aic81545')await shot('detail','.art-stage')
        await art.locator('[data-whole]').click()
      }
      await noOverflow(page)
    }
    if(p.pairing){
      await $('.reveal input').fill('27')
      assert.equal(await $('.reveal').evaluate(el=>el.style.getPropertyValue('--position')),'27%')
      await shot('compare','#compare')
    }
    await labCheck(page,p)
    if(['07','08','10','13','15','16','18','21','23','27','29','32','36'].includes(id))await shot('lab-'+id,'#lab')
    await $('[data-costume="study"]').click()
    await attr($('.couture .draw-link:visible'),'href','trace.html?from=room#guide-'+id)
    await $('[data-costume="story"]').click()
    await attr($('.couture .draw-link:visible'),'href','trace.html?from=room#guide-'+id+'-story')
    if(['04','15'].includes(id))await shot('costume-'+id,'#guide')
    await $('[data-correct]').first().locator('input').nth(p.quiz[0][2]).check()
    assert.match(await $('.feedback:visible').first().textContent(),english?/That’s right/:/答对了/)
    await $('[data-complete]').click()
    await attr($('[data-complete]'),'aria-pressed','true')
    await $('.bibliography summary').click()
    assert.equal(await $('.bibliography ul a').count(),p.sources.length)
    if(english)assert.doesNotMatch((await $('body').innerText()).replace('中文',''),/\p{Script=Han}/u,'Chinese in English gallery '+id)
    await noOverflow(page)
    console.log('Gallery',p.id,p.name,'OK',page.viewportSize().width)
  }
  await go(page,home)
  assert.equal(await $('[data-count]').textContent(),String(rooms.length))
  await attr($('[data-resume]'),'href','gallery-36.html')
  await go(page,home+'journal.html')
  assert.deepEqual(await $('.volume-ledger [data-count]').allTextContents(),['16','6','7','7','0'])
}

async function wardrobe(page,home){
  const $=s=>page.locator(s)
  await go(page,home+'wardrobe.html')
  await capture(page,'wardrobe')
  const select=$('#period-first')
  await select.selectOption('04')
  await attr($('#first .expand'),'data-full','assets/guide/04-story.webp')
  await $('#first [data-version="study"]').click()
  await attr($('#first .expand'),'data-full','assets/guide/04.webp')
  await $('#first .expand').click()
  await attr($('#view-trace'),'href','trace.html?from=wardrobe#guide-04')
  await $('[data-zoom="0.5"]').click()
  assert.equal(await $('#zoom').inputValue(),'1.5')
  await page.keyboard.press('0')
  assert.equal(await $('#zoom').inputValue(),'1')
  await $('#view-trace').click()
  await $('#ink').waitFor({state:'visible'})
  await attr($('#return'),'href','wardrobe.html#look-04-study')
  await $('#return').click()
  await attr($('#first .expand'),'data-full','assets/guide/04.webp')
  await $('#compare-looks').click()
  await $('#period-second').selectOption('04')
  assert.equal(await $('.plate img:visible').count(),2)
  await attr($('#second .expand'),'data-full','assets/guide/04-story.webp')
  await noOverflow(page)
  await $('#second [data-version="study"]').click()
  await attr($('#first .expand'),'data-full','assets/guide/04-story.webp')
  await attr($('#second .expand'),'data-full','assets/guide/04.webp')
  await page.reload()
  await attr($('#second .expand'),'data-full','assets/guide/04.webp')
  await $('#second .expand').click()
  await attr($('#view-trace'),'href','trace.html?from=wardrobe&pair=04-04-study#guide-04')
  await $('#view-trace').click()
  await $('#ink').waitFor({state:'visible'})
  await attr($('#return'),'href','wardrobe.html#compare-04-04-study')
  await $('#return').click()
  await attr($('#first .expand'),'data-full','assets/guide/04-story.webp')
  await attr($('#second .expand'),'data-full','assets/guide/04.webp')
  await $('#compare-looks').click()
  assert(await $('#second').isHidden())
  await go(page,home+'wardrobe.html#compare-15-16')
  await capture(page,'paired',null,true)
  const rows=await page.evaluate(()=>[...document.querySelectorAll('.paired .design')].map(panel=>
    [...panel.querySelectorAll('h2,.look-date,.concept,.swatches,dt,dd,.actions')].map(node=>node.getBoundingClientRect().top)))
  assert(rows[0][0]<rows[0][1]&&rows[0][1]<rows[0][2])
  assert.deepEqual(rows[0],rows[1],'Compare title, date and each explanation side by side')
  await $('[data-collection="study"]').click()
  await $('[data-select="08"]').click()
  await attr($('#first .expand'),'data-full','assets/guide/08.webp')
  await $('#first [data-step="1"]').click()
  await attr($('#first .expand'),'data-full','assets/guide/09.webp')
  await $('#first [data-step="-1"]').click()
  await attr($('#first .expand'),'data-full','assets/guide/08.webp')
  for(const p of rooms){
    await select.selectOption(p.id)
    for(const version of ['story','study']){
      await $('#first [data-version="'+version+'"]').click()
      const file=p.id+(version==='story'?'-story':'')
      await attr($('#first .draw-link'),'href','trace.html?from=wardrobe#guide-'+file)
      await $('#first .plate img').evaluate(el=>el.decode())
      assert.equal(await $('#first .swatches li').count(),5)
      await noOverflow(page)
    }
  }
  await go(page,home+'gallery-04.html#guide')
  await $('[data-costume="study"]').click()
  await $('.couture .draw-link:visible').click()
  await $('#ink').waitFor({state:'visible'})
  await $('#return').click()
  await attr($('[data-costume="study"]'),'aria-pressed','true')
  await attr($('.couture .expand:visible'),'data-full','assets/guide/04.webp')
  console.log('Wardrobe,',rooms.length*2,'looks, comparisons and return links OK')
}

async function studio(page,home){
  const $=s=>page.locator(s)
  await go(page,home+'atelier.html')
  await capture(page,'atelier')
  await $('#field').selectOption('笔触')
  const expected=Object.values(experiments).filter(e=>e.field==='笔触').length
  assert.equal(await $('.lab-index a:visible').count(),expected)
  await $('[data-exercise="16"]').click()
  await $('#lab-16 canvas[data-settings]').waitFor()
  assert.equal(await $('#pick-lab').inputValue(),'16')
  await $('[data-move="1"]').click()
  await $('#lab-17 canvas[data-settings]').waitFor()
  assert.equal(await $('#pick-lab').inputValue(),'17')
  await $('[data-move="-1"]').click()
  await $('#lab-16 canvas[data-settings]').waitFor()
  for(const p of rooms){
    await $('#pick-lab').selectOption(p.id)
    const block=$('.activity:visible')
    await attr(block,'id','lab-'+p.id)
    await block.locator('canvas[data-settings]').waitFor()
    assert.equal(await $('.activity:visible').count(),1)
    await attr(block.locator('.draw-link'),'href','trace.html?from=atelier#art-'+p.cover)
    await noOverflow(page)
  }
  await $('#pick-lab').selectOption('10')
  await $('#lab-10-0').fill('20')
  await $('#lab-10 [data-reset]').click()
  assert.equal(await $('#lab-10-0').inputValue(),'-55')
  await capture(page,'worktop')
  await $('.activity:visible .draw-link').click()
  await $('#ink').waitFor({state:'visible'})
  await $('#return').click()
  await $('#lab-10 canvas[data-settings]').waitFor()
  await $('.drawing-invite .filled').click()
  await $('#ink').waitFor({state:'visible'})
  await attr($('#original'),'src','assets/guide/atelier.webp')
  await $('#help').click()
  assert.match(await $('#exercise').textContent(),/龙角/)
  await capture(page,'trace-help')
  await $('#close-how').click()
  await $('#choose').click()
  await $('#models:visible').waitFor()
  assert.equal(await $('#models-list button').count(),models().length)
  await $('#model-search').fill('苹果篮')
  assert.equal(await $('#models-list button').count(),1)
  await $('#models-list button').click()
  await page.waitForFunction(()=>document.querySelector('#original').src.includes('/aic111436.webp')&&!document.querySelector('#sheet').hidden)
  await $('#help').click()
  assert.match(await $('#exercise').textContent(),/桌沿/)
  await $('#close-how').click()
  console.log('Atelier, all labs, deep links and exercise hints OK')
}

async function journal(page,home){
  const $=s=>page.locator(s)
  await go(page,home+'journal.html')
  assert(await $('#empty-saved').isVisible())
  assert(await $('#export-notes').isDisabled())
  await capture(page,'journal')
  const note='河面与天光。\n<想法> 与 “引号” ’ « > &　　　　　'+'波光'.repeat(163)
  await go(page,home+'gallery-15.html#work-aic16568')
  await $('#work-aic16568 [data-save]').click()
  await $('#note').fill(note)
  await $('[data-correct]').first().locator('input').first().check()
  await $('[data-complete]').click()
  await page.reload()
  assert.equal(await $('#note').inputValue(),note)
  await attr($('#work-aic16568 [data-save]'),'aria-pressed','true')
  assert.match(await $('.feedback:visible').first().textContent(),/再想一想/)
  await capture(page,'notebook','#reflection')
  await $('#work-aic16568 [data-full]').click()
  await capture(page,'zoom')
  await $('#view-trace').click()
  await $('#ink').waitFor({state:'visible'})
  const r=await $('#ink').boundingBox()
  await $('#width').fill('19')
  await page.mouse.move(r.x+r.width*.25,r.y+r.height*.4)
  await page.mouse.down()
  for(let i=1;i<=67;i++)await page.mouse.move(r.x+r.width*(.25+i/134),r.y+r.height*(.45+Math.sin(i/8)*.12))
  await page.mouse.up()
  await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已保存'))
  await go(page,home+'journal.html#drawings')
  await $('#sketches canvas').waitFor()
  await $('#sketches canvas').scrollIntoViewIfNeeded()
  await page.waitForFunction(()=>{
    const c=document.querySelector('#sketches canvas')
    return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x>100)
  })
  assert.equal(await $('.note:visible').textContent(),note)
  assert.equal(await $('[data-favourite]:visible').count(),1)
  await noOverflow(page)
  await capture(page,'journal-filled','#drawings')
  const [download]=await Promise.all([page.waitForEvent('download'),$('#export-notes').click()])
  const chunks=[]
  for await(const bytes of await download.createReadStream())chunks.push(bytes)
  assert(Buffer.concat(chunks).toString('utf8').includes(note))
  await $('#sketches a').click()
  await page.waitForFunction(()=>document.querySelector('#saved').textContent.includes('已恢复'))
  assert(await $('#undo').isEnabled())
  await $('#return').click()
  await $('#sketches canvas').waitFor()
  await $('[data-favourite]:visible [data-save]').click()
  assert(await $('#empty-saved').isVisible())
  await $('.entry:visible a').click()
  await $('#note').fill('')
  await $('[data-complete]').click()
  await attr($('[data-complete]'),'aria-pressed','false')
  await go(page,home+'journal.html')
  assert(await $('#empty-notes').isVisible())
  assert.equal(await $('[data-count]').first().textContent(),'0')
  console.log('Journal state, draft thumbnail, restore, favourite, long note, download OK')
}

async function checkSources(page,home){
  await go(page,home+'sources.html#source-lascaux')
  await capture(page,'sources')
  await page.locator('#source-jump').selectOption('12')
  await page.waitForURL('**/sources.html#era-12')
  const target=page.locator('#source-met436105')
  await target.locator('summary').click()
  assert(await target.locator('details p').isVisible())
  await target.locator('h3 a').click()
  await page.waitForURL('**/gallery-12.html#work-met436105')
  assert(await page.locator('#work-met436105').isVisible())
}

// Sample real pixels behind the links. A flat CSS background check would miss
// text falling on the painted cover of the book at narrow tablet widths.
async function checkBookContrast(page){
  await page.evaluate(async()=>{
    await document.fonts.ready
    await document.querySelector('.hero-scene').decode()
    document.querySelector('.hero .tally b').textContent='66'
  })
  const hidden=await page.addStyleTag({content:'.hero-copy{visibility:hidden}'})
  const png=await page.screenshot({animations:'disabled'})
  await hidden.evaluate(style=>style.remove())
  const contrast=await page.evaluate(async src=>{
    const image=new Image()
    image.src=src
    await image.decode()
    const canvas=document.createElement('canvas')
    canvas.width=image.width
    canvas.height=image.height
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(image,0,0)
    function light(r,g,b){
      const value=n=>n<=10?n/3294.6:((n/255+.055)/1.055)**2.4
      return .2126*value(r)+.7152*value(g)+.0722*value(b)
    }
    return ['.old-clock','.hero .progress'].map(selector=>{
      const texts=document.createTreeWalker(document.querySelector(selector),NodeFilter.SHOW_TEXT)
      let min=Infinity
      for(let node=texts.nextNode();node;node=texts.nextNode()){
        if(!node.textContent.trim())continue
        const range=document.createRange()
        range.selectNodeContents(node)
        const {x,y,width,height}=range.getBoundingClientRect()
        const color=getComputedStyle(node.parentElement).color.match(/\d+/g).map(Number)
        const fg=light(...color)
        const pixels=ctx.getImageData(x,y,Math.ceil(width),Math.ceil(height)).data
        for(let i=0;i<pixels.length;i+=4)min=Math.min(min,(light(pixels[i],pixels[i+1],pixels[i+2])+.05)/(fg+.05))
      }
      return min
    })
  },'data:image/png;base64,'+png.toString('base64'))
  console.log('Narrow tablet link and progress minimum contrast',page.viewportSize().width,contrast.map(c=>c.toFixed(2)))
  assert(contrast.every(c=>Number.isFinite(c)&&c>=4.5))
}

async function widths(page,home){
  for(const url of ['','gallery.html','timeline.html','gallery-15.html','gallery-13.html','gallery-07.html','atelier.html','wardrobe.html','wardrobe.html#compare-15-16','sources.html','journal.html',
    'gallery-all.html','gallery-v2.html','gallery-v3.html','gallery-v4.html','timeline-v3.html#parallel-time','timeline-v4.html','gallery-17.html','gallery-22.html','gallery-26.html','gallery-30.html','gallery-36.html','compare.html?left=met10497&right=loc12973']){
    await go(page,home+url)
    if(!url&&[720,768].includes(page.viewportSize().width))await checkBookContrast(page)
  }
}

await run(async({home,open})=>{
  const stages=[
    ['navigation',async page=>{await slowNavigation(page,home);await entrance(page,home,page.viewportSize().width<720);await checkSources(page,home)}],
    ['practice',async page=>{await wardrobe(page,home);await studio(page,home);await journal(page,home)}],
    ['rooms',async page=>galleries(page,home)],
    ['english',async page=>galleries(page,home+'en/',true)]
  ]
  const target=process.argv.find(arg=>arg.startsWith('--only='))?.split('=')[1]
  for(const width of [1440,390]){
    for(const [name,task] of stages){
      if(target&&name!==target)continue
      console.log(name,width)
      const page=await open(width)
      try{await task(page)}
      catch(error){console.log('Stopped at',page.url());await capture(page,'failed');throw error}
      finally{await page.close()}
    }
  }
  if(!target||target==='widths')for(const width of [320,680,701,720,768,900,1024,1280]){
    const page=await open(width,width===1280?720:undefined)
    try{
      await widths(page,home)
      await widths(page,home+'en/')
    }
    finally{await page.close()}
    console.log('Layout OK',width)
  }
})
