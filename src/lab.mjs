import { experiments } from './content/experiments.mjs'
import { icon } from './icons.mjs'
import { esc } from './layout.mjs'

export const labScripts = id => ['lab', ...[['ancient',1,4],['middle',5,8],['early',9,12],['late',13,16],['modern',17,22],['asia',23,29],['world',30,36]]
  .filter(([,start,end])=>!id||(+id>=start&&+id<=end)).map(([file])=>file)]

export function lab(p, standalone=false) {
  const e=experiments[p.id]
  const uid='lab-'+p.id
  return `<div class="experiment" data-lab="${e.mode}" data-room="${p.id}">
    <figure>
      <div class="demo">
        <canvas width="1200" height="800" role="img" aria-label="${esc(e.name+' · '+e.caption)}"></canvas>
      </div>
      <figcaption>${e.caption}</figcaption>
    </figure>
    <div class="bench">
      <h3>${e.name}</h3>
      <p>${e.prompt}</p>
      ${e.options?`<div class="choices" role="group" aria-label="实验选项">${e.options.map((opt,i)=>`<button type="button" data-choice="${i}" aria-pressed="${!i}">${opt}</button>`).join('')}</div>`:''}
      <div class="settings">${e.ranges.map(([label,min,max,start,unit,step=1],i)=>`<div>
        <label for="${uid}-${i}">${label}</label>
        <output for="${uid}-${i}">${start}${unit}</output>
        <input type="range" id="${uid}-${i}" min="${min}" max="${max}" step="${step}" value="${start}" data-unit="${unit}">
      </div>`).join('')}</div>
      <div class="actions">
        <button type="button" class="plain" data-reset>${icon('reset',17)}重置实验</button>
        ${standalone?`<a class="plain" href="gallery-${p.id}.html#works">回看作品 ${icon('upper',16)}</a>`:`<a class="plain" href="atelier.html#${uid}">进入工坊 ${icon('upper',16)}</a>`}
      </div>
      <details class="guide-note"><summary>${icon('eye',19)}观察提示 ${icon('down',16)}</summary><p>${e.observe}</p></details>
    </div>
  </div>`
}
