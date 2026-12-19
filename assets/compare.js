'use strict'
;(()=>{
  const {$,all}=Museum
  const pairs=JSON.parse($('#pair-index').textContent)
  const sides=all('[data-side]'),topic=$('#pairing'),display=$('#pair-display')
  const ids=new Set([...sides[0].options].map(o=>o.value))
  const params=new URLSearchParams(location.search)
  const initial=[params.get('left'),params.get('right')]
  let selected=initial.every(id=>ids.has(id))&&initial[0]!==initial[1]?initial:pairs[0].slice(0,2)
  let current=0
  function show(push){
    current=pairs.findIndex(([a,b])=>selected.includes(a)&&selected.includes(b))
    topic.value=current<0?'':String(current)
    const [left,right]=selected
    const query=new URLSearchParams({left,right})
    if(push)history.replaceState(null,'','?'+query)
    $('#question').textContent=pairs[current]?.[3]||'挑出两件作品里最相近的一条线。它们各自把你的目光带到哪里？'
    const tip=$('#observation')
    tip.open=false
    $('p',tip).textContent=pairs[current]?.[4]||'我先用眼睛比两个方向，再分别遮住这条线的一端。哪一幅失去了深度，哪一幅的人物或图案却忽然连在一起？你也可以从颜色、材料或观看位置重新比较。'
    for(const [i,picker] of sides.entries()){
      picker.value=selected[i]
      for(const option of picker.options)option.disabled=option.value===selected[1-i]
      const tpl=$('#compare-'+selected[i])
      const view=tpl.content.firstElementChild.cloneNode(true)
      const link=$('.draw-link',view)
      // A detached template has no page base URL, so its anchor.hash may be empty.
      const trace='trace.html?from=compare&'+query+'#art-'+selected[i]
      link.setAttribute('href',trace)
      $('img',view).loading='eager'
      const target=display.children[i]
      if(target.dataset.key!==selected[i]){
        view.dataset.key=selected[i]
        target.replaceWith(view)
      }else $('.draw-link',target).setAttribute('href',trace)
    }
    document.title=(current<0?'自由并看':pairs[current][2])+' · 作品并看 · Graphtea 的艺术史巡礼'
  }
  for(const [i,picker] of sides.entries()){
    picker.onchange=()=>{selected[i]=picker.value;show(true)}
  }
  function switchTo(i){
    selected=pairs[i].slice(0,2)
    show(true)
  }
  topic.onchange=()=>switchTo(+topic.value)
  $('#next-question').onclick=()=>switchTo((current+1)%pairs.length)
  $('#swap-pair').onclick=()=>{selected.reverse();show(true)}
  $('#gray').onclick=e=>{
    const gray=display.classList.toggle('muted')
    e.currentTarget.setAttribute('aria-pressed',gray)
    $('span',e.currentTarget).textContent=gray?'恢复彩色':'只看明暗'
  }
  show(false)
  all('.parallel button,.parallel select').forEach(el=>el.disabled=false)
})()
