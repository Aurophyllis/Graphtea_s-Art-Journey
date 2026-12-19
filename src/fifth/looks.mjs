import {select,art,plates,fifthImage,author,topics,volumeV} from './data.mjs'
import {say} from '../locale.mjs'
export const designs=[
 [59,['接过一朵花','A flower passed on'],['白龙娘在工作台前轻触折叠花，夕阳掠过立体衣褶。','Graphtea touches a hinged flower as low sunlight crosses her pleats.'],['金属瓣接住窗光，衣领、胸前的褶与桌面的光斑再把同一形状重复三次。转向与明暗在这里互相解释。','A petal catches the light. Collar, pleats and patches on the table repeat its shape. Value tells us which way each face turns.'],['先取肩、肘、手腕的三点，再画指尖与花瓣之间的距离。','Mark shoulder, elbow and wrist, then measure the gap between fingertip and petal.'],['#434e60','#a394bb','#da9853']],
 [40,['金地上的归燕','Swallows on gold'],['靛蓝衣袖上飞着白燕，花丛、木桥和龙尾连成一片。','White swallows cross indigo sleeves among irises, a walkway and the pale tail.'],['金色背景压平了远近，袖上的燕子像是能越过衣料飞向金地。腰带用暖赭把深色花丛与银发隔开。','Gold flattens the space. The swallows seem about to fly beyond the sleeve. An ochre sash separates dark blooms from silver hair.'],['沿一片花叶起笔，换一个方向，在衣袖重画一次。','Trace a leaf, then change direction and repeat it on the sleeve.'],['#b58241','#393458','#dbceb1']],
 [42,['蔷薇的回线','A rose returns'],['藤蔓绕过 Graphtea 的白角，长发穿过玫瑰花环。','Vines curl past white horns and loose hair threads a ring of roses.'],['让裙褶和长发共用一条弯线，再看铜色花枝如何把线引回头顶。浅绿的裙摆像又一层萼片。','A fold and a lock of hair share a curve. Copper stems carry it back above the head. The green skirt becomes another sepal.'],['从额角到花环，用一条线把发丝与藤梢接上。','Connect a curl at the temple to the trellis with a single stroke.'],['#698375','#daafa2','#b4885d']],
 [46,['竹影入袖','Bamboo in the folds'],['Graphtea 拢袖站在栏旁，远处是水与亭子。','Graphtea gathers her sleeves at a railing. A pavilion recedes across water.'],['袍袖用纸白留出，近竹靠墨色变重，远亭却淡得快融进水里。想象把这张小页翻过去，先离开的会是哪一层？','The robe borrows the white of paper. Dark bamboo advances while the pavilion nearly dissolves into water. Which layer leaves first as the page turns?'],['只画袖口的空处和两道石栏，竹叶以短笔收住。','Trace the space at the cuffs and two rails. Finish with short bamboo strokes.'],['#7a826b','#ddd0c3','#716778']],
 [52,['风穿过街口','Across the crossing'],['高架车从上方穿过，绿色长外套与围巾迎着风展开。','An elevated train passes above a flaring green coat and scarf.'],['车轨压向画角，赭黄翻领和红色斜面反向顶住。外套口袋收起双手，运动感留给被吹开的长发。','Rails drive into a corner. Ochre lapels and red wedges push back. Hands in pockets, she leaves the movement to her hair.'],['用三条直线排出车轨和衣襟，再逆着它们勾出围巾。','Lay out the tracks and lapel with three lines. Sweep the scarf across them.'],['#265257','#ce593a','#eabc70']],
 [56,['线间的风','Air between lines'],['黑白线条在两角和肩部周围收紧，眼睛与翼膜留着淡紫色。','Dark bands bunch around horns and shoulders. The eyes and wings retain lilac.'],['衣领上的粗条纹有转折，脑后的线却一直弯曲。给眼睛留一块浅色，目光就能在密集的线之间停下。','The collar has sharp bends, the lines behind the head continuous curves. Pale space at the eyes offers a resting place.'],['先勾龙角，再画外侧三根等宽而间隔不同的线。','Outline a horn and draw three equally thick lines at varying intervals.'],['#272237','#ede7da','#baa7d4']],
 [58,['纸的另一面','The other face of paper'],['白龙娘从撕开的蓝色纸面望出，衣领横过一笔朱红。','Graphtea looks through a torn blue sheet. A red stroke crosses the collar.'],['深蓝衣料与底纸互相连通，白色破边同时框住肩和翼。折回的纸角比画出的阴影更像是能摸到的东西。','Dark cloth joins the blue paper. A white tear frames shoulder and wing. The curled paper edge looks almost touchable.'],['用长线稳定肩线，再用细碎的不规则短线沿纸边走。','Steady the shoulder with a long line and break the torn edge into irregular marks.'],['#29345b','#e6dfd2','#b54b31']],
 [65,['屏幕微光','Borrowed light'],['深蓝展室里，屏幕的青绿映到银发和深色外套上。','In a dark room, cyan screens cast their light on pale hair and a coat.'],['同一层蓝紫从玻璃过渡到翼膜。衣服用大块暗色让开光源，发梢只留一圈薄亮边。','Blue-violet passes from glass to wing. The dark coat makes space for the light and a narrow rim defines the hair.'],['先以矩形搭起屏幕，再画一条受光的侧脸轮廓。','Draw the screens as rectangles, then a single lit profile.'],['#282443','#86bdd4','#aa8db8']],
]
export const outfits=()=>designs.map(([id,name,alt,detail,hint,palette],i)=>({
 id:String(id),key:i?'look-'+i:'guide',name:select(name),alt:select(alt),detail:select(detail),hint:select(hint),palette
}))
export function extraModels(){
 const list=topics()
 const make=(k,n,title,maker,hint,kind,subject)=>{
  const id=String(n),r=plates[k],ratio=r?r.width/r.height:k==='guide'?1.5:2/3
  return {key:'fifth-'+k,title,artist:maker,kind,id,source:k,reference:title,subject,
   label:subject==='painting'?say('名画','Painting'):subject==='object'?say('器物','Object'):subject==='pattern'?say('纹样','Pattern'):say('旅行造型','Travel portrait'),
   src:fifthImage(k),hint,era:list.find(x=>x.id===id).name,volume:'v5',volumeName:volumeV().name,
   frame:'--sheet-ratio:'+ratio,returnTo:r?'gallery-'+n+'.html#studies':'wardrobe-v5.html#'+k}
 }
 return [...Object.entries(art).map(([k,[n,name,,hint]])=>make(k,n,select(name),author(k),select(hint),'exercise',k==='stride'?'object':k==='mucha'?'pattern':'painting')),
 ...outfits().map(o=>make(o.key,o.id,o.name,'Graphtea',o.hint,'story'))]
}
