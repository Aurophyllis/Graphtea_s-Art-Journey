import {page,jsonData,esc} from './layout.mjs'
import {rooms,works} from './content/index.mjs'
import {models,topics} from './drawing.mjs'
import {overlay} from './diagrams.mjs'
import {icon} from './icons.mjs'
import {volumes,volumeRooms,volumeName} from './content/volumes.mjs'

export {models}

function tool(id,symbol,label,content='',attr=''){
  return `<button type="button" id="${id}" class="icon-button" aria-label="${label}" title="${label}" ${attr}>${icon(symbol,19)}${content}</button>`
}

function chooser(){
  return `<dialog id="models" aria-labelledby="models-heading" closedby="any">
    <div class="dialog-head"><h2 id="models-heading">挑选一张底图</h2>${tool('close-picker','close','关闭底图选择')}</div>
    <div class="subject-tabs" role="group" aria-label="按题材挑选底图">
      <button type="button" data-subject="" aria-pressed="true">全部</button>
      ${topics.map(t=>`<button type="button" data-subject="${t.key}" aria-pressed="false">${t.name}</button>`).join('')}
      <button type="button" data-subject="draft" aria-pressed="false">我的练习</button>
    </div>
    <div class="model-controls">
      <select aria-label="筛选时期" id="model-era"><option value="">全部时期</option>
        ${volumes.map(v=>`<optgroup label="${volumeName(v)}"><option value="v${v.id}">${v.name} · 全卷</option>${volumeRooms(v,rooms).map(p=>`<option value="${p.id}">${p.id}　${p.name}</option>`).join('')}</optgroup>`).join('')}
      </select>
      <select aria-label="筛选底图种类" id="model-kind">
        <option value="">全部底图</option>
        ${topics.map(t=>`<option value="${t.key}">${t.name}</option>`).join('')}
        <option value="sketch">铅笔肖像</option><option value="story">旅行造型</option><option value="study">画法研究</option><option value="art">展厅作品</option><option value="draft">我的练习</option>
      </select>
      <input type="search" id="model-search" aria-label="搜索底图" placeholder="作品、花纹、建筑或画家">
    </div>
    <div class="selection-note"><p id="model-count" role="status"></p><button id="clear-filter" type="button" hidden>清除筛选</button></div>
    <div id="models-list"></div>
  </dialog>`
}

export function tracePage(){
  return page({area:'trace',title:'描摹室',workspace:true,styles:['trace'],scripts:['vendor/perfect-freehand','sketchbook','trace'],body:`
    <header class="drawing-head">
      <a class="icon-button" id="return" aria-label="返回展厅" title="返回展厅" href="atelier.html">${icon('back',23)}</a>
      <h1>描摹室</h1>
      <button type="button" id="choose" aria-haspopup="dialog" title="切换底图">${icon('image',18)}<span>选择底图</span>${icon('down',16)}</button>
      ${tool('pair-view','compare','对临 · 分开参考图与画纸（C）','<span>对临</span>','aria-pressed="false" disabled')}
      <div class="tools">
        ${tool('undo','undo','撤销（Ctrl Z）','','disabled')}
        ${tool('redo','redo','重做（Ctrl Shift Z）','','disabled')}
        ${tool('clear','bin','清空当前线稿','','disabled')}
      </div>
      <button type="button" class="filled" id="download" aria-label="导出线稿" aria-haspopup="dialog" disabled>${icon('download',19)}<span>导出线稿</span></button>
    </header>
    <div class="drawing-tools">
      <div class="tools" role="group" aria-label="画笔工具">
        ${tool('pen','nib','黑笔（B）','<span>黑笔</span>','data-tool="pen" aria-pressed="true"')}
        ${tool('eraser','eraser','橡皮（E）','<span>橡皮</span>','data-tool="eraser" aria-pressed="false"')}
        ${tool('pan','palm','移动画布（H 或按住空格）','<span>移动画布</span>','data-tool="pan" aria-pressed="false"')}
      </div>
      <label class="tune"><span>粗细</span><input type="range" id="width" min="1" max="48" value="6" aria-label="笔画粗细"><output for="width">6</output></label>
      <label class="tune"><span>底图</span><input type="range" id="opacity" min="0" max="100" value="38" aria-label="底图透明度"><output for="opacity">38%</output></label>
      ${tool('reference','eye','隐藏或显示底图（V）','<span>隐藏底图</span>','aria-pressed="true"')}
    </div>
    <div id="boards">
      <section id="reference-desk" aria-label="对临参考图，可拖动或缩放" hidden>
        <div id="reference-sheet" class="paper-window"></div>
      </section>
      <section id="desk" aria-label="绘画区域">
        <div id="sheet" class="paper-window" hidden>
          <canvas id="ink" aria-label="单色线稿。使用触控笔、鼠标或单指绘制，双指移动缩放。"></canvas>
        </div>
        <div id="brush-tip" hidden aria-hidden="true"></div>
      </section>
      <p id="drawing-notice" role="status"></p>
    </div>
    <div class="drawing-foot">
      <span id="pressure">用笔压控制线宽 · 鼠标等宽</span>
      <span id="saved" role="status"></span>
      <div class="tools magnification">
        ${tool('smaller','minus','缩小（−）')}
        <button id="zoom-level" type="button" title="还原画布大小" aria-label="还原为 100%">100%</button>
        ${tool('larger','plus','放大（+）')}
        ${tool('fit','fit','适合窗口（0）')}
      </div>
      <button class="plain" id="guides" aria-pressed="false" aria-label="辅助线（G）" hidden>${icon('grid',17)}<span>辅助线</span></button>
      <button class="plain" id="help" aria-haspopup="dialog" title="查看起笔提示和快捷键">用法</button>
    </div>
    ${chooser()}
    <dialog id="how" aria-labelledby="usage" closedby="any">
      <div class="dialog-head"><h2 id="usage">在底图上练一笔</h2>${tool('close-how','close','关闭用法')}</div>
      <aside class="start-drawing"><strong id="exercise-title"></strong><p id="exercise"></p><p id="subject-info" hidden></p>
        <p id="diagram-hint" hidden></p>
        <nav id="related" aria-label="同一件作品的其他练习" hidden></nav>
      </aside>
      <p>按 C 或点「对临」，看着参考图在旁边的白纸上画。拖动参考图，两边一起移动。再按一次，叠回同一张纸检查比例。</p>
      <p>数位笔轻压画细线，重压画粗线。左下角显示笔压。若数值始终不变，请检查驱动和浏览器的笔输入设置。鼠标和手指默认等宽。</p>
      <p>滚轮以指针为中心缩放。按住空格拖动，或用双指平移和缩放。按 0 回到全图。</p>
      <p>B 用笔，E 用橡皮，H 移动画布，方括号调粗细，V 隐藏或显示底图。Ctrl 或 ⌘ 加 Z 撤销，按住 Shift 可重做。</p>
      <p>每张图独立保存一份本机练习。请留意保存提示，导出 PNG 备份。切换底图后可从「我的练习」找回，清除浏览器数据会丢失草稿。</p>
      <p class="fine">笔刷使用 perfect-freehand 1.2.3 · <a href="assets/vendor/perfect-freehand-LICENSE.txt" target="_blank" rel="noopener">MIT 许可</a>。<a id="trace-credit" href="sources.html" target="_blank" rel="noopener">底图来源</a></p>
    </dialog>
    <dialog id="export" aria-labelledby="export-title" closedby="any">
      <div class="dialog-head"><h2 id="export-title">导出黑色线稿</h2>${tool('close-export','close','取消导出')}</div>
      <p>PNG 图片只含你的笔画，底图和工具栏不会出现在文件里。</p>
      <div class="actions"><button type="button" class="filled" id="transparent">透明背景</button><button type="button" class="outlined" id="white">白纸背景</button></div>
    </dialog>
    <dialog id="empty" aria-labelledby="clear-title" closedby="any">
      <div class="dialog-head"><h2 id="clear-title">清空这张线稿？</h2></div>
      <p>只清除当前底图上的笔画。在离开这张底图前，仍可撤销。</p>
      <div class="actions"><button type="button" class="outlined" id="cancel-clear" autofocus>保留</button><button type="button" class="filled" id="confirm-clear">清空线稿</button></div>
    </dialog>
    ${works.filter(w=>w.diagram).map(w=>`<template data-plate="art-${w.id}" data-caption="${esc(w.diagram.caption)}" data-title="${esc(w.diagram.name)}">${overlay(w.diagram)}</template>`).join('')}
    ${jsonData('trace-models',models())}`})
}
