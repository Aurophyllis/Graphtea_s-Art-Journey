'use strict'
// One drawing per reference. No reference image bytes enter the sketch database.
const Sketchbook=(()=>{
  const name='graphtea.sketches.1'
  const cache=new Map()
  let db
  function open(){
    if(!db)db=new Promise((resolve,reject)=>{
      const request=indexedDB.open(name,1)
      request.onupgradeneeded=()=>request.result.createObjectStore('drawings')
      request.onerror=()=>reject(request.error)
      request.onsuccess=()=>resolve(request.result)
    })
    return db
  }
  // The string key holds metadata. Tuple keys [id, n] hold consecutive groups
  // of ink strokes. One atomic transaction updates the changed tail and index.
  const blockSize=32
  const blocks=(id,start=0)=>IDBKeyRange.bound([id,start],[id,Infinity])
  const versions=new Map()
  const pending=id=>cache.has(id)
  const version=entry=>entry?.revision??entry?.modified??null

  async function access(mode,task){
    const data=await open()
    return new Promise((resolve,reject)=>{
      const transaction=data.transaction('drawings',mode)
      let failure
      const stop=error=>{failure=error;transaction.abort()}
      transaction.onabort=()=>reject(failure||transaction.error)
      try{
        const result=task(transaction.objectStore('drawings'),stop)
        transaction.oncomplete=()=>resolve(result())
      }catch(error){stop(error)}
    })
  }
  async function keys(){
    const ids=await access('readonly',list=>{
      const request=list.getAllKeys(IDBKeyRange.upperBound('\uffff'))
      return ()=>request.result
    }).catch(()=>[])
    const set=new Set(ids)
    for(const [id,entry] of cache)entry?set.add(id):set.delete(id)
    return set
  }

  // Strokes are immutable after pen-up. A matching last stroke identifies an
  // unchanged full block, even after a series of undo and redo operations.
  function checkpoint(entry,lines){
    const tails=[]
    if(entry?.v===2){
      for(let i=blockSize-1;i<lines.length;i+=blockSize)tails.push(lines[i])
    }
    return {version:version(entry),tails}
  }
  async function load(id){
    if(pending(id))return cache.get(id)
    const [entry,parts]=await access('readonly',list=>{
      const head=list.get(id),body=list.getAll(blocks(id))
      return ()=>[head.result,body.result]
    })
    const lines=entry?.v===2?parts.flat():entry?.strokes
    if(entry&&(!Array.isArray(lines)||entry.v===2&&entry.count!==lines.length)){
      throw new Error('Incomplete drawing')
    }
    if(pending(id))return cache.get(id)
    versions.set(id,checkpoint(entry,lines))
    // The canvas also reads single-record drawings from the first version.
    return entry&&{v:1,width:entry.width,height:entry.height,strokes:lines,modified:entry.modified}
  }

  async function save(id,entry){
    // Cache while a write is pending, or if storage is blocked.
    cache.set(id,entry)
    const lines=entry?.strokes||[]
    const head=entry&&{v:2,width:entry.width,height:entry.height,modified:entry.modified,
      count:lines.length,revision:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
    const next=checkpoint(head,lines)
    await access('readwrite',(list,stop)=>{
      const request=list.get(id)
      request.onsuccess=()=>{
        try{
          const current=request.result
          const base=versions.get(id)
          if((base?.version??null)!==version(current)){
            stop(new DOMException('Drawing changed in another tab','ConflictError'))
            return
          }
          if(!head){
            list.delete(blocks(id))
            list.delete(id)
            return
          }
          const count=Math.ceil(lines.length/blockSize)
          let block=0
          while(block<next.tails.length&&next.tails[block]===base?.tails[block])block++
          for(let i=block;i<count;i++)list.put(lines.slice(i*blockSize,(i+1)*blockSize),[id,i])
          if(current?.count>lines.length)list.delete(blocks(id,count))
          list.put(head,id)
        }catch(error){stop(error)}
      }
      return ()=>{}
    })
    versions.set(id,next)
    if(cache.get(id)===entry)cache.delete(id)
  }
  function paint(ctx,stroke){
    const {points,size,rubber,pressure}=stroke
    if(!points.length)return
    const edge=Freehand.getStroke(points,{
      size, simulatePressure:false, thinning:pressure ? .84 : 0,
      smoothing:.46,streamline:.27,last:true,
    })
    if(!edge.length)return
    ctx.save()
    ctx.globalCompositeOperation=rubber?'destination-out':'source-over'
    ctx.fillStyle='#131216'
    ctx.beginPath()
    const last=edge.at(-1),first=edge[0]
    ctx.moveTo((last[0]+first[0])/2,(last[1]+first[1])/2)
    for(let i=0;i<edge.length;i++){
      const [a,b]=edge[i],[u,v]=edge[(i+1)%edge.length]
      ctx.quadraticCurveTo(a,b,(a+u)/2,(b+v)/2)
    }
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  return {keys,load,save,paint,pending}
})()
