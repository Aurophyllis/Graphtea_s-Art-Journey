import {run} from './browser.mjs'
import {rooms} from '../src/content/index.mjs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

// Automated checks complement the keyboard and touch journeys in visit/trace.
const axe=resolve('node_modules/axe-core/axe.min.js')
const findings=new Map()
await run(async({open,home})=>{
  async function audit(page,tag){
    const issues=await page.evaluate(async()=>{
      await document.fonts.ready
      const result=await window.axe.run({
        runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
        resultTypes:['violations']
      })
      return result.violations.map(v=>[v.id,v.nodes.map(n=>[n.target.join(' '),n.failureSummary])])
    })
    for(const [rule,items] of issues)for(const [selector,reason] of items){
      const key=rule+' '+reason
      if(!findings.has(key))findings.set(key,[])
      findings.get(key).push([tag,selector])
    }
  }
  for(const prefix of ['','en/'])for(const width of [1440,390]){
    const page=await open(width)
    const pages=['index','timeline','gallery','gallery-all','compare','timeline-v2','gallery-v2','timeline-v3','gallery-v3','timeline-v4','gallery-v4','atelier','wardrobe','journal','sources','trace',...rooms.map(r=>'gallery-'+r.id),
      'gallery-v5','timeline-v5','wardrobe-v5','aesthetics','flowers',...Array.from({length:30},(_,i)=>'gallery-'+(i+37))]
    for(const name of pages){
      await page.goto(home+prefix+name+'.html')
      await page.addScriptTag({path:axe})
      await audit(page,prefix+name+width)
      if(/^gallery-\d\d$/.test(name)&&Number(name.slice(-2))<=36){
        // Theme-specific picture frames should never mask the keyboard indicator.
        await page.locator('.opening-text .filled').focus()
        await page.keyboard.press('Tab')
        const frame=await page.locator('.opening figure>a').evaluate(a=>{
          const s=getComputedStyle(a)
          return a.matches(':focus-visible')&&s.outlineStyle==='solid'&&
            parseFloat(s.outlineWidth)>=3&&parseFloat(s.outlineOffset)>0
        })
        assert(frame,name+' '+width+' missing keyboard outline')
      }
      const checks={
        'index':['[data-search]'],
        'timeline-v3':['#parallel-time summary'],
        'compare':['#gray','#observation summary','.comparison-panel [data-full]'],
        'trace':['#help','#choose'],
        'wardrobe':['#compare-looks','#first [data-full]'],
        'gallery-08':['[data-diagram]'],
        'gallery-15':['[data-spot]:visible','[data-costume="study"]'],
        'gallery-23':['[data-diagram]','[data-choice="1"]'],
        'gallery-30':['[data-costume="study"]'],
        'gallery-37':['.object [data-full]'],
        'gallery-59':['#transfer summary','#flatten'],
        'wardrobe-v5':['#look-pair [data-full]:visible'],
        'flowers':['[data-do="reveal"]','#lab-button']
      }
      if(name==='trace')await page.waitForSelector('#ink:visible')
      for(const selector of checks[name]||[]){
        await page.locator(selector).first().click()
        await audit(page,prefix+name+width+selector)
        if(await page.locator('dialog:visible').count())await page.keyboard.press('Escape')
      }
    }
    console.log('axe-core WCAG A / AA',prefix||'zh-CN',width,pages.length,'pages, opened controls and',rooms.length,'cover focus indicators')
    await page.close()
  }
})
for(const [rule,entries] of findings)console.log(rule,entries.length,entries.slice(0,12))
assert.equal(findings.size,0,'See accessibility results above')
