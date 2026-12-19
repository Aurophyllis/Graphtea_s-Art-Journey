import {topics as fifthTopics,volumeV} from './fifth/data.mjs'
import {extraModels} from './fifth/looks.mjs'
import {say,localize} from './locale.mjs'
import {edition} from './edition.mjs'
import {page,jsonData,esc,languageLink} from './layout.mjs'
import {models,topics} from './drawing.mjs'
import {overlay} from './diagrams.mjs'
import {icon} from './icons.mjs'
import {volumeRooms,volumeName} from './content/volumes.mjs'

export {models}

function tool(id,symbol,label,content='',attr=''){
  return `<button type="button" id="${id}" class="icon-button" aria-label="${label}" title="${label}" ${attr}>${icon(symbol,19)}${content}</button>`
}

function chooser(){
  const {rooms,volumes}=edition()
  return `<dialog id="models" aria-labelledby="models-heading" closedby="any">
    <div class="dialog-head"><h2 id="models-heading">${say("挑选一张底图","Choose a reference")}</h2>${tool('close-picker','close',say("关闭底图选择","Close references"))}</div>
    <div class="subject-tabs" role="group" aria-label="${say("按题材挑选底图","Filter references by subject")}">
      <button type="button" data-subject="" aria-pressed="true">${say("全部","All")}</button>
      ${localize(topics).map(t=>`<button type="button" data-subject="${t.key}" aria-pressed="false">${t.name}</button>`).join('')}
      <button type="button" data-subject="draft" aria-pressed="false">${say("我的练习","My sketches")}</button>
    </div>
    <div class="model-controls">
      <select aria-label="${say("筛选时期","Filter by period")}" id="model-era"><option value="">${say("全部时期","All periods")}</option>
        ${volumes.map(v=>`<optgroup label="${volumeName(v)}"><option value="v${v.id}">${v.name} · ${say("全卷","Whole volume")}</option>${volumeRooms(v,rooms).map(p=>`<option value="${p.id}">${p.id}　${p.name}</option>`).join('')}</optgroup>`).join('')}
        <optgroup label="${volumeName(volumeV())}"><option value="v5">${say("第五卷 · 全卷","Whole volume V")}</option>${fifthTopics().filter(p=>extraModels().some(m=>m.id===p.id)).map(p=>`<option value="${p.id}">${p.id}　${p.name}</option>`).join('')}</optgroup>
      </select>
      <select aria-label="${say("筛选底图种类","Filter by type")}" id="model-kind">
        <option value="">${say("全部底图","All references")}</option>
        ${localize(topics).map(t=>`<option value="${t.key}">${t.name}</option>`).join('')}
        <option value="sketch">${say("铅笔肖像","Pencil portrait")}</option><option value="story">${say("旅行造型","Travel portraits")}</option><option value="study">${say("画法研究","Style studies")}</option><option value="art">${say("展厅作品","Gallery works")}</option><option value="draft">${say("我的练习","My sketches")}</option>
      </select>
      <input type="search" id="model-search" aria-label="${say("搜索底图","Search references")}" placeholder="${say("作品、花纹、建筑或画家","Title, artist or pattern")}">
    </div>
    <div class="selection-note"><p id="model-count" role="status"></p><button id="clear-filter" type="button" hidden>${say("清除筛选","Clear filters")}</button></div>
    <div id="models-list"></div>
  </dialog>`
}

export function tracePage(){
  const {works}=edition()
  return page({area:'trace',title:say("描摹室","Drawing room"),workspace:true,styles:['trace'],scripts:['vendor/perfect-freehand','sketchbook','reference-names','trace'],body:`
    <header class="drawing-head">
      <a class="icon-button" id="return" aria-label="${say("返回展厅","Back to gallery")}" title="${say("返回展厅","Back to gallery")}" href="atelier.html">${icon('back',23)}</a>
      <h1>${say("描摹室","Drawing room")}</h1>
      ${languageLink('trace.html')}
      <button type="button" id="choose" aria-haspopup="dialog" title="${say("切换底图","Change reference")}">${icon('image',18)}<span>${say("选择底图","Choose reference")}</span>${icon('down',16)}</button>
      ${tool('pair-view','compare',say("对临 · 分开参考图与画纸（C）","Draw beside the reference (C)"),say("<span>对临</span>","<span>Beside</span>"),'aria-pressed="false" disabled')}
      <div class="tools">
        ${tool('undo','undo',say("撤销（Ctrl Z）","Undo (Ctrl Z)"),'','disabled')}
        ${tool('redo','redo',say("重做（Ctrl Shift Z）","Redo (Ctrl Shift Z)"),'','disabled')}
        ${tool('clear','bin',say("清空当前线稿","Clear this drawing"),'','disabled')}
      </div>
      <button type="button" class="filled" id="download" aria-label="${say("导出线稿","Export")}" aria-haspopup="dialog" disabled>${icon('download',19)}<span>${say("导出线稿","Export")}</span></button>
    </header>
    <div class="drawing-tools">
      <div class="tools" role="group" aria-label="${say("画笔工具","Drawing tools")}">
        ${tool('pen','nib',say("黑笔（B）","Pen (B)"),say("<span>黑笔</span>","<span>Pen</span>"),'data-tool="pen" aria-pressed="true"')}
        ${tool('eraser','eraser',say("橡皮（E）","Eraser (E)"),say("<span>橡皮</span>","<span>Eraser</span>"),'data-tool="eraser" aria-pressed="false"')}
        ${tool('pan','palm',say("移动画布（H 或按住空格）","Pan (H or hold Space)"),say("<span>移动画布</span>","<span>Pan</span>"),'data-tool="pan" aria-pressed="false"')}
      </div>
      <label class="tune"><span>${say("粗细","Size")}</span><input type="range" id="width" min="1" max="48" value="6" aria-label="${say("笔画粗细","Brush size")}"><output for="width">6</output></label>
      <label class="tune"><span>${say("底图","Reference")}</span><input type="range" id="opacity" min="0" max="100" value="38" aria-label="${say("底图透明度","Reference opacity")}"><output for="opacity">38%</output></label>
      ${tool('reference','eye',say("隐藏或显示底图（V）","Toggle reference (V)"),say("<span>隐藏底图</span>","<span>Hide reference</span>"),'aria-pressed="true"')}
    </div>
    <div id="boards">
      <section id="reference-desk" aria-label="${say("对临参考图，可拖动或缩放","Reference image. Drag or zoom to reposition.")}" hidden>
        <div id="reference-sheet" class="paper-window"></div>
      </section>
      <section id="desk" aria-label="${say("绘画区域","Drawing surface")}">
        <div id="sheet" class="paper-window" hidden>
          <canvas id="ink" aria-label="${say("单色线稿。使用触控笔、鼠标或单指绘制，双指移动缩放。","Draw in black with a pen, mouse or one finger. Use two fingers to pan or zoom.")}"></canvas>
        </div>
        <div id="brush-tip" hidden aria-hidden="true"></div>
      </section>
      <p id="drawing-notice" role="status"></p>
    </div>
    <div class="drawing-foot">
      <span id="pressure">${say("用笔压控制线宽 · 鼠标等宽","Pressure pen · Fixed-width mouse")}</span>
      <span id="saved" role="status"></span>
      <div class="tools magnification">
        ${tool('smaller','minus',say("缩小（−）","Zoom out (−)"))}
        <button id="zoom-level" type="button" title="${say("还原画布大小","Reset zoom")}" aria-label="${say("还原为 100%","Reset to 100%")}">100%</button>
        ${tool('larger','plus',say("放大（+）","Zoom in (+)"))}
        ${tool('fit','fit',say("适合窗口（0）","Fit to window (0)"))}
      </div>
      <button class="plain" id="guides" aria-pressed="false" aria-label="${say("辅助线（G）","Guides (G)")}" hidden>${icon('grid',17)}<span>${say("辅助线","Guides")}</span></button>
      <button class="plain" id="help" aria-haspopup="dialog" title="${say("查看起笔提示和快捷键","Drawing tips and shortcuts")}">${say("用法","Help")}</button>
    </div>
    ${chooser()}
    <dialog id="how" aria-labelledby="usage" closedby="any">
      <div class="dialog-head"><h2 id="usage">${say("在底图上练一笔","Drawing tips")}</h2>${tool('close-how','close',say("关闭用法","Close help"))}</div>
      <aside class="start-drawing"><strong id="exercise-title"></strong><p id="exercise"></p><p id="subject-info" hidden></p>
        <p id="diagram-hint" hidden></p>
        <nav id="related" aria-label="${say("同一件作品的其他练习","Other studies of this work")}" hidden></nav>
      </aside>
      <p>${say("按 C 或点「对临」，看着参考图在旁边的白纸上画。拖动参考图，两边一起移动。再按一次，叠回同一张纸检查比例。","Press C or choose Beside to draw on blank paper next to the reference. Drag the image to move both views. Press C again to overlay them and check your proportions.")}</p>
      <p>${say("数位笔轻压画细线，重压画粗线。左下角显示笔压。若数值始终不变，请检查驱动和浏览器的笔输入设置。鼠标和手指默认等宽。","Press lightly for thin strokes or firmly for broad ones. Check the pressure readout at the lower left. If it stays constant, check your pen driver and browser settings. Mouse and finger strokes have a fixed width.")}</p>
      <p>${say("滚轮以指针为中心缩放。按住空格拖动，或用双指平移和缩放。按 0 回到全图。","Scroll to zoom around the pointer. Hold Space and drag to pan, or move and pinch with two fingers. Press 0 to fit the whole image.")}</p>
      <p>${say("B 用笔，E 用橡皮，H 移动画布，方括号调粗细，V 隐藏或显示底图。Ctrl 或 ⌘ 加 Z 撤销，按住 Shift 可重做。","B selects the pen, E the eraser and H the hand tool. Use [ and ] for size and V to toggle the image. Ctrl or ⌘ + Z undoes a stroke. Add Shift to redo.")}</p>
      <p>${say("每张图独立保存一份本机练习。请留意保存提示，导出 PNG 备份。切换底图后可从「我的练习」找回，清除浏览器数据会丢失草稿。","Each reference has its own local draft. Check the save message and export a PNG for safekeeping. Find previous drawings in My sketches. Clearing site data erases drafts.")}</p>
      <p class="fine">${say("笔刷使用 ","Brush powered by ")}perfect-freehand 1.2.3 · <a href="assets/vendor/perfect-freehand-LICENSE.txt" target="_blank" rel="noopener">${say("MIT 许可","MIT licence")}</a>${say("。"," · ")}<a id="trace-credit" href="sources.html" target="_blank" rel="noopener">${say("底图来源","Image credits")}</a></p>
    </dialog>
    <dialog id="export" aria-labelledby="export-title" closedby="any">
      <div class="dialog-head"><h2 id="export-title">${say("导出黑色线稿","Export ink drawing")}</h2>${tool('close-export','close',say("取消导出","Cancel export"))}</div>
      <p>${say("PNG 图片只含你的笔画，底图和工具栏不会出现在文件里。","The PNG contains only your strokes. The reference and controls stay out of the file.")}</p>
      <div class="actions"><button type="button" class="filled" id="transparent">${say("透明背景","Transparent")}</button><button type="button" class="outlined" id="white">${say("白纸背景","White paper")}</button></div>
    </dialog>
    <dialog id="empty" aria-labelledby="clear-title" closedby="any">
      <div class="dialog-head"><h2 id="clear-title">${say("清空这张线稿？","Clear this drawing?")}</h2></div>
      <p>${say("只清除当前底图上的笔画。在离开这张底图前，仍可撤销。","This clears the strokes on this reference only. You can undo until you leave this drawing.")}</p>
      <div class="actions"><button type="button" class="outlined" id="cancel-clear" autofocus>${say("保留","Keep")}</button><button type="button" class="filled" id="confirm-clear">${say("清空线稿","Clear drawing")}</button></div>
    </dialog>
    ${works.filter(w=>w.diagram).map(w=>`<template data-plate="art-${w.id}" data-caption="${esc(w.diagram.caption)}" data-title="${esc(w.diagram.name)}">${overlay(w.diagram)}</template>`).join('')}
    ${jsonData('trace-models',models())}`})
}
