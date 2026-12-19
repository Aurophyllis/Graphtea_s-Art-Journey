import {chromium} from 'playwright-core'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {createMuseumServer} from '../scripts/serve.mjs'
import {build} from '../scripts/build.mjs'

export const shots=process.argv.includes('--shots')
export async function run(test){
  await build()
  if(shots)await mkdir('test-results',{recursive:true})
  const service=createMuseumServer()
  service.listen(0,'127.0.0.1')
  await once(service,'listening')
  const home=`http://127.0.0.1:${service.address().port}/`
  let browser
  try{
    for(const channel of [process.env.BROWSER_CHANNEL||'chrome','msedge',undefined]){
      try{browser=await chromium.launch({headless:true,channel});break}
      catch(error){if(!channel)throw error}
    }
    const errors=[]
    const open=async(width,height=width<720?844:900)=>{
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:width<720,hasTouch:width<720,reducedMotion:'reduce',acceptDownloads:true})
      page.setDefaultTimeout(7500)
      page.on('pageerror',error=>errors.push(error.stack))
      page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
      page.on('requestfailed',r=>{if(!r.failure()?.errorText.includes('ERR_ABORTED'))errors.push([r.url(),r.failure()])})
      page.on('request',r=>{
        if(!r.url().startsWith(home)&&!r.url().startsWith('blob:')&&!r.url().startsWith('data:'))errors.push('External '+r.url())
      })
      return page
    }
    try{await test({open,home,browser})}finally{if(errors.length)console.log(errors)}
    assert.deepEqual(errors,[])
  }finally{
    await browser?.close()
    service.closeAllConnections()
    service.close()
  }
}

export async function capture(page,name,selector,fullPage=false){
  if(!shots)return
  if(selector)await page.locator(selector).first().evaluate(e=>e.scrollIntoView({block:'start'}))
  await page.evaluate(async all=>{
    await document.fonts.ready
    await Promise.all([...document.images].filter(el=>{
      const r=el.getBoundingClientRect()
      return r.width>0&&(all||r.top<innerHeight&&r.bottom>0)
    }).map(async el=>{
      el.loading='eager'
      try{await el.decode()}catch{}
    }))
  },fullPage)
  await page.waitForTimeout(180)
  await page.screenshot({type:'jpeg',quality:91,fullPage,path:`test-results/${name}-${page.viewportSize().width}.jpg`})
}

export async function noOverflow(page){
  const size=await page.evaluate(()=>[innerWidth,document.documentElement.scrollWidth])
  assert.equal(size[1],size[0],page.url()+' has horizontal overflow '+size)
}
