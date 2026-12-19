import {say as t} from '../locale.mjs'
import {jsonData,esc} from '../layout.mjs'
import {select,art,fifthImage} from './data.mjs'
export const settings={
 37:['mirror',['镜中可见范围','Mirror uncovered',0,100,0,'%']],
 38:['flower',['从花朵拉远','Pull back',0,100,8,'%']],
 39:['pastel',['恢复色彩','Colour',0,100,25,'%']],
 40:['fold',['屏风折角','Fold angle',0,62,26,'°']],
 41:['repeat',['放大纹样','Magnification',100,250,120,'%'],['重复间隔标记','Repeat guides',0,100,85,'%']],
 42:['curve',['沿着弧线走','Follow the curve',0,100,56,'%']],
 43:['wall',['画与边框的距离','Mat width',4,58,28],['金色方格','Gold tiles',3,17,8]],
 44:['finish',['灯的位置','Light position',0,100,58,'%'],['表面','Finish',0,2,0,['漆面|金属|玻璃','Lacquer|Metal|Glass']]],
 45:['loom',['经线密度','Warp threads',6,48,15],['转动图形','Rotation',0,90,28,'°']],
 46:['garden',['展读位置','View',0,2,0,['竹林|亭前|曲水','Bamboo|Pavilion|Stream']]],
 47:['bird',['画页','Leaf',0,2,1,['小鸟|鹦鹉|猫','Bird|Parrot|Cat']],['恢复色彩','Colour',0,100,0,'%']],
 48:['wash',['水色深浅','Wash density',5,100,55,'%'],['框边','Border',0,48,26]],
 49:['register',['分开线和面','Offset lines',-100,100,8],['底色','Ground',0,100,80,'%']],
 50:['street',['镜头远近','Zoom',100,300,135,'%'],['街角取景','Framing',0,100,50,'%']],
 51:['corridor',['沿走廊行走','Position',0,100,40,'%'],['转身','Turn around',0,1,0,['向右|向左','Right|Left']]],
 52:['message',['版面倾角','Poster angle',-24,24,-12,'°'],['字号','Type size',34,105,78]],
 53:['shelf',['每层几盒','Packs per shelf',3,9,6]],
 54:['stride',['动作残影','Traces',1,9,4],['步幅','Stride length',4,38,22]],
 55:['plane',['倾斜','Rotation',-90,90,-23,'°'],['向右平移','Shift right',0,100,38,'%']],
 56:['op'],
 57:['gesture',['假想画布宽度','Canvas width',20,600,280,' cm'],['颜料宽度','Mark width',1,14,6]],
 58:['paper',['纸张','Paper',0,2,1,['厚卡纸|折纸|薄纸','Card|Folded|Tissue']]],
 59:['hinge'],
 60:['tide',['水位','Water level',0,100,40,'%'],['视点高度','Viewpoint',0,100,42,'%']],
 61:['space',['间隔相对盒高','Gap to height',10,210,100,'%'],['站位','Viewpoint',-65,65,30,'°']],
 62:['cloth',['摊开布料','Spread cloth',0,100,46,'%'],['台座高度','Plinth height',0,125,82]],
 63:['word',['藏起一项','Hide one',0,3,0,['都保留|名称|图像|描述','Show all|Word|Image|Description']]],
 64:['place'],
 65:['windows',['打开的屏幕','Active screens',1,12,6],['手动时间轴','Scrub time',0,100,34,'%']],
 66:['paths'],
}
const prompts={
 37:['先猜街景的位置，再揭开凸镜。','Guess where the street is before revealing the mirror.'],
 40:['原作共两屏，每屏六扇。此处模拟等宽折面和侧光，窄屏上方是右屏。','Two screens of six panels. Equal folds and side light are simulated. On narrow screens the right screen is above the left.'],
 46:['点选画页，再把这一景记进你的游园路线。','Choose a view and add it to your walk.'],
 53:['点选少了一片叶子的茶盒。换行不会改变它的编号。','Choose the tea pack missing a leaf. Changing rows keeps its number.'],
 57:['在画布上画一条线，试试用一次挥臂走完它。可用示例笔迹。','Draw on the canvas or use a sample gesture. Imagine sweeping that distance in one motion.'],
 58:['用手指、笔或鼠标划过纸，换纸后同一条轨迹会被重新解释。','Drag across the paper with a finger, pen or mouse. Change sheets to replay the same path.'],
 60:['这段石径是虚构地形，不表示大盐湖实测水位。','This fictional terrain uses no measured lake data.'],
 64:['只记公开的创作贡献。点“写进观察”后，可在下方修改、保存。','Use public contributions only. Send your label to My notes below to edit or keep it.'],
 65:['这里用无声图形模拟多路屏幕。拖动时间，不会自动播放。','Silent shapes stand for channels. Drag through time at your own pace.'],
 66:['从任意一件东西进入。读完后，换一个开头。','Start with any object. When you reach the end, try a different beginning.'],
}
export function experiment(a){
 const n=+a.id,[kind,...controls]=settings[n]
 if(n===56||n===59)return `<div id="special" data-special="${n}"></div>`
 const files=n===41?['assets/study/met375808.webp']:n===63?['assets/fifth/redon-sm.webp']:a.images.map(key=>fifthImage(key))
 const label=n===46?t('把这一景放进路线','Add to my walk'):n===52?t('试看一秒','Show for a second'):n===53?t('重新摆一组','New arrangement'):n===57||n===58?t('示例笔迹','Sample gesture'):n===64?t('写进观察','Send to My notes'):n===66?t('对照上一次','Compare paths'):''
 return `<div class="try-study" data-study="${kind}">
 <div class="try-stage" id="study-board" aria-label="${esc(a.question)}" role="group"></div>
 <div class="try-controls">
 ${prompts[n]?`<p>${select(prompts[n])}</p>`:''}
 ${controls.map(([zh,en,min,max,start,unit=''],i)=>{
 const labels=Array.isArray(unit)?select(unit).split('|'):null
 return `<div class="control-pair"><label for="s${i}">${t(zh,en)}</label>
 ${labels?`<select id="s${i}" data-axis>${labels.map((l,j)=>`<option value="${j}" ${j===start?'selected':''}>${l}</option>`).join('')}</select>`:`<output for="s${i}">${start}${unit}</output><input id="s${i}" data-axis type="range" min="${min}" max="${max}" value="${start}" data-unit="${unit}">`}</div>`
 }).join('')}
 ${n===64?['maker','work','source'].map((key,i)=>`<label class="maker-field">${t(['创作者','具体贡献','依据或出处'][i],['Maker','Contribution','Evidence or source'][i])}<input type="text" maxlength="120" id="maker-${key}"></label>`).join(''):''}
 <p id="study-state" role="status"></p>
 <div class="v5-cross">${label?`<button class="outlined" type="button" id="study-act">${label}</button>`:''}<button type="button" class="plain" id="study-reset">${t('重置实验','Reset')}</button></div>
 </div>
 ${jsonData('study-data',{files,alt:a.images.map(k=>select(art[k][2]))})}
 </div>`
}
