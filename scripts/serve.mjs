import http from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
import { build, output } from './build.mjs'

const types = {
  '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.html':'text/html; charset=utf-8', '.svg':'image/svg+xml', '.webp':'image/webp',
  '.woff2':'font/woff2', '.txt':'text/plain; charset=utf-8', '.json':'application/json'
}

export function createMuseumServer() {
  return http.createServer(async (req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Cache-Control','no-cache')
    if (!['GET','HEAD'].includes(req.method)) {
      res.writeHead(405, {Allow:'GET, HEAD'}).end()
      return
    }
    try {
      const {pathname:path,search}=new URL(req.url,'http://localhost')
      if(path==='/en'){
        res.writeHead(308,{Location:'/en/'+search}).end()
        return
      }
      const name = path==='/'?'index.html':path==='/en/'?'en/index.html':decodeURIComponent(path.slice(1))
      if(!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(?:\.webp)?\.[a-z0-9]+$/.test(name) || !types[extname(name)]) throw Error()
      const file=await readFile(join(output,name))
      res.writeHead(200,{'Content-Type':types[extname(name)],'Content-Length':file.length})
      res.end(req.method==='HEAD'?undefined:file)
    } catch {
      res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'})
      if(req.url.startsWith('/en/'))res.end('<html lang="en"><title>Page not found</title><p>This page is missing. <a href="/en/">Return to the museum</a></p></html>')
      else res.end('<html lang="zh-CN"><title>页面未找到</title><p>没有找到这个展页。<a href="/">返回博物馆入口</a></p></html>')
    }
  })
}

async function start(){
  await build()
  const server=createMuseumServer()
  let port=Number(process.env.PORT || 4174)
  const address=()=>`http://127.0.0.1:${port}/`
  function announce(reusing){
    const url=address()
    console.log('Graphtea 的艺术史巡礼   '+url+(reusing?'   (已在运行)':'   (Ctrl+C 结束服务)'))
    if(process.argv.includes('--open') && process.platform==='win32'){
      spawn('explorer.exe',[url],{detached:true,stdio:'ignore',windowsHide:true}).unref()
    }
  }
  const bind=()=>server.listen(port, '127.0.0.1')
  server.on('error',async err=>{
    if(err.code!=='EADDRINUSE')throw err
    // Progress and sketch databases belong to one origin. Prefer the same
    // origin even if the user double-clicks the launcher several times.
    try{
      const emblem=await readFile(join(output,'assets/emblem.svg'))
      const res=await fetch(address()+'assets/emblem.svg',{signal:AbortSignal.timeout(1000),redirect:'error'})
      if(res.ok&&Number(res.headers.get('content-length'))===emblem.byteLength&&emblem.equals(new Uint8Array(await res.arrayBuffer()))){
        announce(true)
        return
      }
    }catch{ /* an unrelated local process can occupy this port */ }
    if(process.env.PORT||port>=4185)throw err
    console.warn(`端口 ${port} 被占用。将尝试新的地址，旧地址保存的记录和线稿仍留在原处。`)
    port++;bind()
  })
  server.on('listening',()=>{
    port=server.address().port
    announce(false)
  })
  bind()
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url))await start()
