import {say} from '../locale.mjs'
import {sectionTitle,external,esc,fullButton,route} from '../layout.mjs'
import {icon} from '../icons.mjs'
import {topics,art,select,plates,author,medium,year,museum,fifthImage} from './data.mjs'
import {outfits} from './looks.mjs'

export function fifthFeature(){
 return `<section class="wrap v5-feature" aria-label="${say('第五卷新展','Volume V opening')}">
  <a class="v5-cover" href="gallery-v5.html" aria-label="${say('进入第五卷','Enter Volume V')}"><img src="${fifthImage('guide')}" width="1536" height="1024" alt="${say('Graphtea 轻轻折起金属花的一瓣。','Graphtea lifts a single hinged petal.')}"></a>
  <div><div class="v5-eyebrow">${icon('spark',18)} ${say('第五卷　·　30 个专题','Volume V　·　30 studies')}</div>
   <h2>${say('当你走进作品','When you enter the work')}</h2>
   <p>${say('从一面藏着行人的小镜子，到一朵等你来折的花。你愿意让下一位访客改变它的形状吗？','From a mirror holding a street to a flower waiting for your hand. Which fold will you leave for the next visitor?')}</p>
   <div class="actions"><a class="filled" href="gallery-v5.html">${say('翻开第五卷','Open Volume V')} ${icon('arrow',18)}</a><a class="plain" href="flowers.html">${say('特展 · 花与初见','Flowers at First Sight')} ${icon('upper',15)}</a></div>
   <a class="plain personal-link" href="aesthetics.html">${icon('quill',18)} ${say('写下我的审美史','My history of looking')}</a>
  </div></section>`
}
export const smallIndex=()=>`<section id="fifth-index" class="v5-mini">${sectionTitle(say('第五卷 · 当你走进作品','Volume V · Enter the work'),'Volume V')}
 <div class="v5-cross"><a class="plain" href="gallery-v5.html">${say('分主题浏览','By theme')} →</a><a class="plain" href="timeline-v5.html">${say('按年代浏览','By date')} →</a></div>
 <ol>${topics().map(a=>`<li><a href="${route(a.id)}" data-state="${a.id}"><span>${a.id}</span>${a.name}<small data-status></small></a></li>`).join('')}</ol></section>`
export function fifthSources(){
 return `<section class="v5-source" id="v5-sources">${sectionTitle(say('第五卷 · 图版与参考','Volume V · Plates and sources'),'Volume V')}
 <p>${say('本卷新增 13 张开放图版，含同一件作品的不同屏面或册页。未在本馆展示原图的作品，可循专题资料前往馆方查看。标有「实验示意」的题图是馆内练习的预览。教学模型、局部遮罩与虚构场景均由本馆设计。','Thirteen new open images include individual screens and album leaves. For works studied off site, follow the institutional references below. Images labelled “Teaching model” preview our exercises. The models, masks and fictional scenes are teaching aids.')}</p>
 <div class="v5-credit-list">${Object.entries(art).map(([k,[id,name,alt]])=>{
 const r=plates[k]
 return `<article id="v5-${k}"><a href="${route(id)}#studies"><img loading="lazy" src="${fifthImage(k,true)}" alt="${esc(select(alt))}"></a>
 <div><h3>${select(name)}</h3><p>${esc(author(k))} · ${year(k)} · ${esc(medium(k))}</p><p class="fine">${external(r.url,museum(k))} · ${r.number} · ${esc(r.credit)}</p>
 <p>${external(r.image,say('馆方原图','Original image'))} · CC0　<a class="plain" href="trace.html?from=room#fifth-${k}">${say('描摹','Trace')}</a></p></div></article>`
 }).join('')}</div>
 <details><summary>${say('查看全部 30 站的作品、事件与资料','Records for all 30 studies')}</summary><ol>${topics().map(a=>`<li><a class="plain" href="${route(a.id)}">${a.id} · ${a.name}</a>　${external(a.url,a.example)} ${a.url2?external(a.url2,say('另见','See also')):''}</li>`).join('')}</ol></details>
 <h3>${say('第五卷向导插画','Volume V illustrations')}</h3>
 <p>${say('八张幻想造型图以项目方设定为参考，使用内置 imagegen 绘制，归组呈现一种视觉语言。','Eight fantasy illustrations created with the built-in imagegen tool from the project’s character sheet. Each explores a visual language.') } ${external('https://github.com/Aurophyllis/Graphtea_s-Art-Journey/blob/main/docs/volume-v-art.md',say('制作记录','Production notes'))}</p>
 <div class="v5-cross">${outfits().map(o=>`<a href="wardrobe-v5.html#${o.key}" id="v5-${o.key}" class="plain">${o.name}</a>`).join('')}</div>
 </section>`
}
