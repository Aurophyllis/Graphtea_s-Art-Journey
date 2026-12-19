'use strict'
;(() => {
  const { $,all,state,persist,sync }=Museum
  const id=document.body.dataset.period
  state.recent=[id,...state.recent.filter(v=>v!==id)]
  persist()
  sync()
  const sectionLinks=all('.chapters a')
  const activeSections=sectionLinks.map(a=>$(a.hash))
  let currentIndex=-1, scrolling=false
  function highlight(){
    scrolling=false
    let chosen=0
    for(let i=0;i<activeSections.length;i++){
      if(activeSections[i].getBoundingClientRect().top<=Math.min(180,innerHeight/3))chosen=i
    }
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-8)chosen=sectionLinks.length-1
    if(currentIndex===chosen)return
    currentIndex=chosen
    sectionLinks.forEach(a=>a.removeAttribute('aria-current'))
    const link=sectionLinks[chosen]
    link.setAttribute('aria-current','location')
    const strip=link.parentElement
    if(strip.scrollWidth>strip.clientWidth){
      strip.scrollLeft=link.offsetLeft-strip.offsetLeft-(strip.clientWidth-link.offsetWidth)/2
    }
  }
  window.addEventListener('scroll',()=>{if(!scrolling){requestAnimationFrame(highlight);scrolling=true}},{passive:true})
  highlight()
  function setCostume(edition){
    all('[data-costume]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.costume===edition))
    all('[data-edition]').forEach(el=>el.hidden=el.dataset.edition!==edition)
  }
  all('[data-costume]').forEach(b=>b.addEventListener('click',()=>{
    setCostume(b.dataset.costume)
    const query=new URLSearchParams(location.search)
    if(b.dataset.costume==='study')query.set('look','study')
    else query.delete('look')
    history.replaceState(null,'',location.pathname+(query.size?'?'+query:'')+'#guide')
  }))
  if(new URLSearchParams(location.search).get('look')==='study')setCostume('study')
  const works=all('.artwork')
  const tabs=all('[data-work-tab]')
  function displayWork(hash=location.hash,scroll=false){
    const target=works.find(a=>'#'+a.id===hash)
    if(!target&&works.some(a=>!a.hidden)&&works.some(a=>a.hidden))return
    const current=target||works[0]
    works.forEach(a=>a.hidden=a!==current)
    tabs.forEach(a=>{
      if(a.hash==='#'+current.id){
        a.setAttribute('aria-current','true')
        const nav=a.parentElement
        nav.scrollLeft=a.offsetLeft-nav.offsetLeft-(nav.clientWidth-a.offsetWidth)/2
      } else a.removeAttribute('aria-current')
    })
    if(scroll&&target)target.scrollIntoView({block:'start'})
  }
  displayWork()
  tabs.forEach(tab=>tab.addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
    event.preventDefault()
    displayWork(tab.hash)
    history.replaceState(null,'',tab.hash)
  }))
  window.addEventListener('hashchange',()=>displayWork(location.hash,true))
  for (const work of works) {
    const frame=$('.frame',work), art=$('img',frame)
    const dots=$('.spots',work), whole=$('[data-whole]',work), pin=$('[data-pins]',work)
    const choices=all('[data-look]',work)
    const caption=$('.stage-caption',work)
    const diagram=$('.diagram',work), toggle=$('[data-diagram]',work)
    const drawing=$('.draw-link',work)
    const paper=drawing.getAttribute('href')
    const showDiagram=visible=>{
      if(!toggle)return
      diagram.hidden=toggle.nextElementSibling.hidden=!visible
      toggle.setAttribute('aria-pressed',visible)
      drawing.setAttribute('href',visible?paper.replace('#','&lines=1#'):paper)
      pin.hidden=visible||detail!==-1
      dots.hidden=visible||detail!==-1||pin.getAttribute('aria-pressed')==='false'
    }
    toggle?.addEventListener('click',()=>{
      const visible=diagram.hidden
      if(detail!==-1)show(-1)
      showDiagram(visible)
    })
    let detail=-1
    function show(n) {
      detail=n
      showDiagram(false)
      dots.hidden=n!==-1 || pin.getAttribute('aria-pressed')==='false'
      whole.hidden=n===-1
      caption.hidden=n===-1
      pin.hidden=n!==-1
      choices.forEach((btn,index)=>{
        btn.setAttribute('aria-expanded',index===n)
        btn.nextElementSibling.hidden=index!==n
      })
      if(n<0){
        art.style.transform=''
        return
      }
      const {x,y}=choices[n].dataset
      $('strong',caption).textContent=choices[n].childNodes[2].textContent.trim()
      $('p',caption).textContent=choices[n].nextElementSibling.textContent
      const scale=2.55
      const shift=p=>Math.min(0,Math.max(100*(1-scale),50-p*scale))
      art.sizes='100vw'
      art.style.transform=`translate(${shift(Number(x))}%,${shift(Number(y))}%) scale(${scale})`
    }
    pin.addEventListener('click',()=>{
      const value=detail!==-1||pin.getAttribute('aria-pressed')==='false'
      pin.setAttribute('aria-pressed',value)
      $('span',pin).textContent=value?say("隐藏标记","Hide pins"):say("显示标记","Show pins")
      show(-1)
    })
    whole.addEventListener('click',()=>{
      const previous=detail
      show(-1)
      const target=dots.hidden?choices[previous]:$('[data-spot="'+previous+'"]',work)
      target?.focus({preventScroll:true})
    })
    choices.forEach((button,n)=>button.addEventListener('click',()=>{
      show(detail===n?-1:n)
      if(detail>=0 && matchMedia('(max-width:850px)').matches) {
        $('.art-stage',work).scrollIntoView({block:'start'})
      }
    }))
    all('[data-spot]',work).forEach((button,n)=>button.addEventListener('click',()=>{
      show(n)
      if(matchMedia('(max-width:850px)').matches)frame.scrollIntoView({block:'start'})
      whole.focus({preventScroll:true})
    }))
    const prior=language.state.work
    if(prior?.id===work.id){
      displayWork('#'+work.id)
      if(!prior.pins)pin.click()
      if(prior.diagram)showDiagram(true)
      else if(choices[prior.detail])show(prior.detail)
    }
    language.onSwitch(data=>{
      if(!work.hidden)data.work={id:work.id,detail,pins:pin.getAttribute('aria-pressed')==='true',diagram:diagram&&!diagram.hidden}
    })
  }
  all('.reveal input').forEach(slider=>{
    const set=()=>{
      slider.parentElement.style.setProperty('--position',slider.value+'%')
      slider.setAttribute('aria-valuetext',say('左图占 '+slider.value+'%，右图占 '+(100-slider.value)+'%',`Left ${slider.value}%, right ${100-slider.value}%`))
    }
    slider.addEventListener('input',set)
    if(language.state.split)slider.value=language.state.split
    language.onSwitch(data=>{data.split=slider.value})
    set()
  })
  const notes=$('#note')
  notes.value=typeof state.notes[id]==='string'?state.notes[id]:''
  function storeNote(){
    if(notes.value.trim())state.notes[id]=notes.value
    else delete state.notes[id]
    $('#note-state').textContent=persist()?say("已保存在此浏览器","Saved in this browser"):say("记录未保存","Not saved")
  }
  notes.addEventListener('input',storeNote)
  const quizzes=all('[data-correct]')
  quizzes.forEach((question,i)=>{
    const inputs=all('input',question)
    const feedback=$('.feedback',question)
    const update=(radio,save=true)=>{
      radio.checked=true
      const correct=radio.value===question.dataset.correct
      $('strong',feedback).textContent=correct?say("答对了。","That’s right."):say("再想一想。","Take another look.")
      feedback.hidden=false
      if(save){
        if(!Array.isArray(state.quizzes[id]))state.quizzes[id]=[]
        state.quizzes[id][i]=radio.value
        persist()
      }
    }
    inputs.forEach(r=>r.addEventListener('change',()=>update(r)))
    const choice=state.quizzes[id]?.[i]
    if(inputs[choice] && typeof choice==='string' && /^\d+$/.test(choice))update(inputs[choice],false)
  })
})()
