// Optional maintenance task. A normal build uses the committed WOFF2 file.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {join} from 'node:path'

const tool=createRequire(new URL('../.local/package.json',import.meta.url))
const subsetFont=tool('subset-font')
const source=process.argv[2]||'.local/source/Noto.ttf'
const noto=readFileSync(source)
function textFiles(folder){
  return readdirSync(folder,{withFileTypes:true}).flatMap(e=>{
    const name=join(folder,e.name)
    if(e.isDirectory())return textFiles(name)
    return /\.(?:css|html|js|mjs|json)$/.test(name)&&!name.endsWith('.webp.json')?[name]:[]
  })
}
const input=[...textFiles('src'),...textFiles('assets'),'PRODUCT.md'].map(f=>readFileSync(f,'utf8')).join('')
const chars=[...new Set(input.match(/[^\x00-\x7f]/gu))].sort().join('')
const subset=await subsetFont(noto,chars,{targetFormat:'woff2',variationAxes:{wght:{min:400,max:700,default:500}}})
writeFileSync('assets/fonts/journey-serif.woff2',subset)
console.log('Input SHA-256',createHash('sha256').update(noto).digest('hex'))
console.log('Subset',chars.length,'characters,',subset.length,'bytes')
