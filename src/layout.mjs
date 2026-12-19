import {volumeV,allIds} from './fifth/data.mjs'
import {say,english} from './locale.mjs'
import {edition,volumeFor} from './edition.mjs'
import { readFileSync } from 'node:fs'
import { icon, flourish } from './icons.mjs'
import {volumeName,volumePath} from './content/volumes.mjs'

export const collection = JSON.parse(readFileSync(new URL('./content/collections.json', import.meta.url)))
export const museums = {
  cma:'克利夫兰艺术博物馆', loc:'美国国会图书馆 · 版画与摄影部',
  met:'纽约大都会艺术博物馆', aic:'芝加哥艺术博物馆', lascaux:'法国拉斯科洞窟 · 原址',
  vatican:'梵蒂冈博物馆 · 签字厅', wallace:'伦敦华莱士收藏馆', mauritshuis:'海牙莫瑞泰斯皇家美术馆',
  uffizi:'佛罗伦萨乌菲齐美术馆', stonehenge:'英格兰威尔特郡 · 原址',
}
export const route = id => `gallery-${id}.html`
export const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const external = (href, text) => `<a class="external" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}${icon('upper',14)}</a>`
export const themeStyle = p => `--theme:${p.ink};--tint:${p.paper}`
export const jsonData = (id, data) => `<script type="application/json" id="${id}">${JSON.stringify(data).replaceAll('<','\\u003c')}</script>`

export function painting(id, alt, {small=false, eager=false, sizes='(max-width: 760px) 100vw, 62vw', extra=''}={}) {
  const record = collection[id]
  if (!record) throw new Error('Unknown object ' + id)
  const path = 'assets/art/'+id
  const {width,height}=record
  const previewWidth = Math.min(width, Math.round(700 * width / Math.max(width,height)))
  return `<img src="${path}${small?'-sm':''}.webp" width="${width}" height="${height}" alt="${esc(alt)}"
    ${small?'':`srcset="${path}-sm.webp ${previewWidth}w, ${path}.webp ${width}w" sizes="${sizes}"`}
    ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async" ${extra}>`
}

export function portrait(p, alt, small=false, eager=false, study=false) {
  const src='assets/guide/'+p.id+(study?'':'-story')+(small?'-sm':'')+'.webp'
  return `<img src="${src}" width="1024" height="1536" alt="${esc(alt)}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`
}

const brand = () => `<a class="brand" href="index.html" title="Graphtea’s Art Journey · ${say('首页','Home')}">
  <img src="assets/emblem.svg" width="54" height="52" alt="">
  <span lang="en">Graphtea’s <small>Art Journey</small></span></a>`

const counterpart=file=>say('en/','../')+file
export function languageLink(file){
  const lang=say('en','zh-CN')
  return `<a class="language" href="${counterpart(file)}" data-language="${lang}" hreflang="${lang}"
    lang="${lang}" title="${say('Switch to English','切换到中文')}" aria-label="${say('EN · Switch to English','切换到中文')}">${say('EN','中文')}</a>`
}

function header(page,vol,file) {
  const nav=[
    ['index',say('博物馆入口','Home')],['timeline',say('时间长河','Timeline')],['gallery',say('艺术展厅','Galleries')],
    ['atelier',say('艺术工坊','Studio')],['wardrobe',say('时代衣橱','Wardrobe')],
  ]
  const href=path=>['timeline','gallery'].includes(path)?volumePath(path,vol):path+'.html'
  const links = nav.map(([path, name])=>`<a href="${href(path)}" ${page===path?'aria-current="page"':''}>${name}</a>`).join('')
  return `<a class="skip" href="#main">${say("跳至正文","Skip to content")}</a>
  <header class="masthead">
    <div class="mast-inner">
      ${brand()}
      <nav class="main-nav" id="navigation" aria-label="${say("主导航","Main navigation")}">${links}</nav>
      <div class="nav-tools">
        ${languageLink(file)}
        <button data-search class="icon-button" aria-label="${say("搜索作品、艺术家或时期","Search art, artists or periods")}" title="${say("搜索","Search")}">${icon('search',22)}</button>
        <a href="journal.html" class="journal-link" ${page==='journal'?'aria-current="page"':''} aria-label="${say("巡礼手册","Journal")}">${icon('notebook',21)}<span>${say("巡礼手册","Journal")}</span></a>
        <button class="menu icon-button" aria-label="${say("展开主导航","Open navigation")}" aria-expanded="false" aria-controls="navigation">${icon('menu',24)}${icon('close',24)}</button>
      </div>
    </div>
  </header>`
}

function footer() {
  return `<footer><div class="wrap footer-inner">
    ${brand()}
    <p>${say("与龙娘一起，穿越人类的审美长河。","Journey through art history with a white dragon.")}</p>
    <nav aria-label="${say("更多信息","More information")}"><a href="gallery-v5.html">${say("第五卷","Volume V")}</a><a href="flowers.html">${say("花与初见","Flowers")}</a><a href="journal.html">${say("巡礼手册","Journal")}</a><a href="sources.html">${say("图源与参考","Sources")}</a>
    <a href="#top">${say("返回顶部","Back to top")} ${icon('up',15)}</a></nav>
  </div></footer>`
}

function overlays() {
  return `<dialog id="search" aria-labelledby="search-title" closedby="any">
    <div class="dialog-head"><h2 id="search-title">${say("馆内搜索","Search the museum")}</h2><button class="icon-button" data-close aria-label="${say("关闭搜索","Close search")}">${icon('close',23)}</button></div>
    <label class="finder">${icon('search',23)}<input type="search" placeholder="${say("输入时期、艺术家、作品或实验名称","Period, artist, work or experiment")}" aria-label="${say("搜索全馆","Search all galleries")}" autofocus></label>
    <p id="match-count" role="status"></p><div id="matches"></div>
  </dialog>
  <dialog id="viewer" aria-labelledby="view-title" closedby="any">
    <div class="dialog-head"><h2 id="view-title"></h2>
      <a id="view-trace" class="plain" hidden>${icon('nib',18)}${say("描摹","Trace")}</a>
      <button class="icon-button" data-close aria-label="${say("关闭大图","Close viewer")}" autofocus>${icon('close',25)}</button></div>
    <div class="view-stage" tabindex="0" role="group" aria-label="${say("双击或滚轮缩放，拖动或用方向键移动图像","Double click or scroll to zoom. Drag or use the arrow keys to pan.")}"></div>
    <div class="view-tools">
      <span>${say("双击放大 · 拖动平移","Double click to zoom · Drag to pan")}</span>
      <button class="icon-button" type="button" data-zoom="-0.5" aria-label="${say("缩小","Zoom out")}">${icon('minus')}</button>
      <input type="range" min="1" max="5" step="0.05" value="1" aria-label="${say("图片缩放比例","Image zoom")}" id="zoom">
      <button class="icon-button" type="button" data-zoom="0.5" aria-label="${say("放大","Zoom in")}">${icon('plus')}</button>
      <output for="zoom">100%</output>
      <button class="icon-button" type="button" data-zoom="reset" aria-label="${say("还原大图","Reset zoom")}">${icon('reset')}</button>
    </div>
  </dialog><div id="notice" role="status"></div>`
}

export function page({area,title,body,description,period,volume=volumeFor(period?.id)||edition().volumes[0],file,styles=[],scripts=[],workspace=false}) {
  const {periods}=edition()
  file??=period?route(period.id):['timeline','gallery'].includes(area)?volumePath(area,volume):area+'.html'
  const full=title?title+say(' · Graphtea 的艺术史巡礼',' · Graphtea’s Art Journey'):say("Graphtea 的艺术史巡礼 · Graphtea's Art Journey","Graphtea’s Art Journey")
  const resources=workspace?scripts:[say('catalog','catalog-en'),'app','keepsake',...scripts]
  return `<!doctype html>
<html lang="${say('zh-CN','en')}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="${period?.paper||'#fcfaf5'}">
  <title>${esc(full)}</title>
  <meta name="description" content="${esc(description||say('与龙娘一起，穿越人类的审美长河。从西方与现代艺术到亚洲、非洲、美洲与大洋洲，细看作品，动手实验，写下你自己的审美判断。','Travel through art history with Graphtea, a white dragon. Explore five volumes, compare works of art, try a studio experiment and draw what you see.'))}">
  <link rel="alternate" hreflang="zh-CN" href="${say('', '../')+file}">
  <link rel="alternate" hreflang="en" href="${say('en/','')+file}">
  <link rel="icon" type="image/svg+xml" href="assets/emblem.svg">
  <link rel="preload" href="assets/fonts/${say('journey-serif','eb-garamond')}.woff2" as="font" type="font/woff2" crossorigin>
  ${['base',...styles,...(english()?['english']:[])].map(s=>`<link rel="stylesheet" href="assets/${s}.css">`).join('\n  ')}
  ${['language',...resources].map(s=>`<script src="assets/${s}.js" defer></script>`).join('\n  ')}
</head>
<body class="page-${area}${period?' room room-'+period.theme:''}" id="top" data-rooms="${[...periods.map(p=>p.id),...allIds].join(' ')}" ${period?`data-period="${period.id}" style="${themeStyle(period)}"`:''}>
  ${workspace?'':header(area,volume,file)}
  <main id="main">${body}</main>
  ${workspace?'':footer()+overlays()}
  <noscript><p>${say("作品和导览可直接阅读。使用搜索、笔记、放大与实验，请开启浏览器的 JavaScript。","You can read the guide and see the works here. Enable JavaScript to search, write notes, zoom in and try experiments.")}</p></noscript>
</body>
</html>`
}

export function sectionTitle(title,en,level=2){
  if(english())return `<h${level} class="section-title">${title}</h${level}>`
  return `<h${level} class="section-title">${title} <span lang="en">${en}</span></h${level}>`
}

export function progress(volume) {
  const {periods}=edition()
  const first=volume?.first||1, last=volume?.last||periods.length+allIds.length
  const label=volume?volumeName(volume):say('全馆巡礼','Your journey')
  return `<a class="progress" href="journal.html${volume?'#volume-'+volume.id:''}" data-first="${first}" data-last="${last}" title="${say('在巡礼手册中查看'+label+'进度','View progress in your journal')}">
    <span>${label}</span><progress aria-label="${label+say('进度',' progress')}" value="0" max="${last-first+1}"></progress>
    <span class="tally"><b data-count>0</b> / ${last-first+1} ${say('厅','galleries')}</span>
  </a>`
}

export function volumeNav(area,volume){
  const volumes=[...edition().volumes,volumeV()]
  return `<nav class="wrap volumes" aria-label="${say("选择巡礼分卷","Choose a volume")}">${volumes.map(v=>
    `<a href="${volumePath(area,v)}" ${v.id===volume?.id?'aria-current="page"':''}><i>${v.numeral}</i><span>${v.name}</span></a>`
  ).join('')}</nav>`
}

export function fullButton(type,id,name,label=say("放大查看","Enlarge")){
  return `<button type="button" class="expand" aria-label="${esc(label+' · '+name)}" data-full="assets/${type}/${id}.webp" data-title="${esc(name)}">${icon('expand',20)}<span>${label}</span></button>`
}

export function traceLink(type,id,from='room',text=say("描摹","Trace")) {
  return `<a class="plain draw-link" href="trace.html?from=${from}#${type}-${id}">${icon('nib',17)}${text}</a>`
}

export function swatches(palette) {
  return `<ul class="swatches" aria-label="${say("造型配色","Portrait palette")}">${palette.map(([hex,name])=>`<li><i style="--swatch:${hex}" title="${hex}"></i>${name}</li>`).join('')}</ul>`
}

export function roomMark(p) {
  return `<div class="room-mark" aria-hidden="true">${flourish()}<span>${p.en}</span></div>`
}
