// A rendering context belongs to one build. Parallel previews can safely use different languages.
import {AsyncLocalStorage} from 'node:async_hooks'
import {readFileSync,readdirSync} from 'node:fs'

const language=new AsyncLocalStorage()
export const inLanguage=(lang,render)=>language.run(lang,render)
export const english=()=>language.getStore()==='en'
export const say=(zh,en)=>english()?en:zh

const directory=new URL('./en/',import.meta.url)
const translations=new Map()
for(const file of readdirSync(directory).filter(file=>file.endsWith('.json')).sort()){
  const records=JSON.parse(readFileSync(new URL(file,directory),'utf8'))
  for(const [key,value] of Object.entries(records)){
    if(translations.has(key)||!value.trim()||/[\p{Script=Han}<>]/u.test(value))throw new Error('Invalid translation in '+file+' for '+key)
    translations.set(key,value)
  }
}

const cache=new WeakMap()
const han=/\p{Script=Han}/u
export function localize(value){
  if(!english())return value
  if(typeof value==='string'&&han.test(value)){
    if(!translations.has(value))throw new Error('Missing English translation for '+value)
    return translations.get(value)
  }
  if(!value||typeof value!=='object')return value
  if(!cache.has(value)){
    // Localise text only. Reuse every catalogue ID, date interval, crop, colour and answer key.
    const result=Array.isArray(value)?value.map(localize):
      Object.fromEntries(Object.entries(value).map(([k,v])=>[k,localize(v)]))
    cache.set(value,result)
  }
  return cache.get(value)
}
