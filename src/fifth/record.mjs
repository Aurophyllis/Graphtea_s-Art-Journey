import {say} from '../locale.mjs'
import {icon} from '../icons.mjs'
export const senses=()=>[say('形','Form'),say('色','Colour'),say('光','Light'),say('触感','Texture'),say('空间','Space'),say('记忆','Memory')]
export function recordPanel(id){
 return `<section class="takeaway" data-takeaway="${id}">
  <h3>${say('此刻，什么打动了你？','What moved you just now?')}</h3>
  <div class="sense-row" role="group" aria-label="${say('选择感受，可多选','What stood out? Choose any')}">${senses().map((s,i)=>`<button type="button" data-sense="${i}" aria-pressed="false">${s}</button>`).join('')}</div>
  <p class="fine">${say('可以只选一个词，也可以把上面的观察一起留下。再来时，可以记下新的感受。','Choose a word or keep the note above with it. Come back to add another impression.')}</p>
  <div class="v5-cross"><button class="outlined" id="keep-moment">${icon('quill',18)}${say('记下此刻','Keep this moment')}</button><a class="plain" href="aesthetics.html">${say('我的审美史','My history of looking')} →</a></div>
  <p id="moment-state" role="status" class="fine"></p></section>`
}
