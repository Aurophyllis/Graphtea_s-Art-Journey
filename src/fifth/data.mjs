
export const printType=a=>a.images.length||a.id==='41'||a.id==='63'?'detail':a.id==='66'?'portrait':'model'
export function studyImage(a,small=true){
 const size=small?'-sm':''
 if(a.id==='41')return 'assets/study/met375808'+size+'.webp'
 if(a.id==='63')return fifthImage('redon',small)
 if(printType(a)==='model')return 'assets/fifth/prints/'+a.id+'.svg'
 return fifthImage(a.cover,small)
}
import {readFileSync} from 'node:fs'
import {english,say} from '../locale.mjs'
import {ideas,families} from './atlas.mjs'
import {chapters} from './chapters.mjs'
import {later} from './chapters-late.mjs'
export {ideas,families}
export const plates=JSON.parse(readFileSync(new URL('plates.json',import.meta.url)))
export const select=text=>text[Number(english())]
export const volumeV=()=>({id:5,first:37,last:66,numeral:'V',label:say('第五卷','Volume V'),name:say('当你走进作品','Enter the work')})
export const allIds=ideas.map(a=>a.id)
export const art={
 mirror:[37,['金匠在店中','A Goldsmith in his Shop'],['柜台后有三个人，凸镜立在右下角，映出街道与两名男子。','Three figures behind a counter. A convex mirror at lower right reflects the street and two men.'],['围出小镜子的椭圆，再沿镜中的房檐画弯曲的线。','Outline the mirror and trace the curve of the reflected roofline.']],
 lilith:[38,['莉莉丝夫人','Lady Lilith'],['一位红发女子梳理长发，手中有镜，身边开满了花。','A woman combs her red hair, holding a mirror among flowers.'],['用三根不同方向的线区分发丝、白衣和花朵。','Give the hair, white fabric and flowers three different line directions.']],
 redon:[39,['瓶花','Vase of Flowers'],['在橙粉色前，暗色小花和细茎高出瓶口。','Dark flowers on thin stems rise against orange and pink.'],['先在空中点出三朵深色花，再让细茎相遇于瓶口。','Mark the dark blooms, then gather their fine stems at the vase.']],
 'irises-right':[40,['八桥燕子花图屏风 · 右屏','Irises at Yatsuhashi · Right screen'],['右屏，木桥从金色的上缘向左下折入花间。','The bridge descends from the top into flowers at lower left.'],['沿桥板走一遍折线，再用三簇叶子截住桥角。','Trace the turns in the planks. Break the corners with three clumps of leaves.']],
 'irises-left':[40,['八桥燕子花图屏风 · 左屏','Irises at Yatsuhashi · Left screen'],['左屏，深蓝的燕子花沿金地铺开，桥从右侧延入。','Blue irises rise across gold. A bridge enters from the right.'],['让笔尖在叶尖相遇，给金色空处留下最大的轮廓。','Touch down twice for each leaf tip. Preserve the largest gold gap.']],
 mucha:[42,['装饰纹样','Ornament'],['绿色长茎和扇状粉花并排组成不同的装饰方案。','Tall stems and fans of pink flowers stand side by side.'],['沿一根茎进到扇面的花朵，再沿另一条曲线回来。','Follow one stem to the flowers at the rim of the fan and another back.']],
 garden:[46,['拙政园图 · 竹林与廊桥','Garden of the Inept Administrator · Bamboo'],['竹林、长栏与临水的屋宇。','Bamboo, long railings and an open room by water.'],['先找栏杆的斜线，再用极淡的短线点出竹叶。','Begin with the diagonal railings. Indicate bamboo with pale dashes.']],
 pavilion:[46,['拙政园图 · 亭前','Garden of the Inept Administrator · Pavilion'],['册页中树木环绕一间向前敞开的亭子。','A pavilion opens toward the viewer between trees.'],['对好屋脊、檐线与台阶，再勾树的轮廓。','Align the ridge, eaves and steps before adding the trees.']],
 stream:[46,['拙政园图 · 曲水小桥','Garden of the Inept Administrator · Bridge'],['水面横过画幅，桥边的树斜向岸边。','Water crosses the leaf. A tree leans beside a bridge.'],['从水面两岸同时下笔，让留白形成一条窄溪。','Draw both banks, leaving the stream as unmarked paper.']],
 sparrow:[47,['花鸟走兽册 · 枝头小鸟','Animals, Flowers and Birds · Perching bird'],['淡墨枝条上栖着一只头顶带红褐色的小鸟。','A small bird with a russet crown perches on an ink branch.'],['以卵形定下鸟身，添一支承重的细枝。','Block in the bird with an oval. Add a fine supporting branch.']],
 parrot:[47,['花鸟走兽册 · 红鹦鹉','Animals, Flowers and Birds · Parrot'],['一只红色鹦鹉栖在斜枝上，黑色的喙、眼和爪彼此呼应。','A red parrot on a diagonal branch, its dark eye, beak and claws linked by color.'],['用黑笔压出爪的转折，让鸟腹的边缘尽量轻。','Press into the turns of the claw and lighten the edge of the belly.']],
 cat:[47,['花鸟走兽册 · 猫','Animals, Flowers and Birds · Cat'],['一只墨色斑猫低头望向浅蓝色的花。','A mottled cat bends over pale blue flowers.'],['先给背部画一条长弧，再用碎线松开毛发的边缘。','Start with the long curve of the back, then break the fur into short marks.']],
 stride:[54,['空间中连续性的独特形式','Unique Forms of Continuity in Space'],['青铜人形迈开双腿，翻卷的外缘形成前冲的姿势。','A bronze figure strides forward, its edges curling back.'],['先描两只脚之间的空隙，再反向描出小腿的外缘。','Outline the gap between the feet, then reverse direction along the calves.']],
}
const palette=[['#57415d','#f7eef2'],['#365852','#ecf3ef'],['#48594b','#eff2e9'],['#8f432d','#f8efe4'],['#3f4c74','#eceef7'],['#614977','#f3edf7'],['#285663','#e6f2f4']]
export const topics=()=>ideas.map(a=>{
 const [question,context,analysis,reflection]=chapters[a.id]||later[a.id]
 const [ink,paper]=palette[a.family]
 const images=Object.keys(art).filter(k=>art[k][0]===+a.id)
 return {...a,...Object.fromEntries(Object.entries({name:a.title,group:families[a.family],date:a.date,example:a.example,lead:a.lead,exercise:a.experiment,question,context,analysis,reflection}).map(([k,p])=>[k,select(p)])),ink,paper,images,illustration:'look-'+(a.family+1),cover:images[0]||'look-'+(a.family+1)}
})
export const author=k=>say(({mirror:'彼得鲁斯·克里斯图斯',lilith:'但丁·加百列·罗塞蒂，亨利·特雷弗里·邓协作',redon:'奥迪隆·雷东','irises-right':'尾形光琳','irises-left':'尾形光琳',mucha:'阿尔丰斯·穆夏',garden:'文徵明',pavilion:'文徵明',stream:'文徵明',sparrow:'任伯年',parrot:'任伯年',cat:'任伯年',stride:'翁贝托·博乔尼'})[k],k==='lilith'?'Dante Gabriel Rossetti with Henry Treffry Dunn':plates[k].artist)
export const medium=k=>say(({mirror:'橡木板油画',lilith:'水彩与水粉',redon:'粉彩','irises-right':'纸本金箔、墨与设色','irises-left':'纸本金箔、墨与设色',mucha:'金属凸版与水彩',garden:'纸本水墨',pavilion:'纸本水墨',stream:'纸本水墨',sparrow:'纸本设色',parrot:'纸本设色',cat:'纸本设色',stride:'青铜'})[k],plates[k].medium)
export const year=k=>say(({stride:'1913 年构思，1950 年铸造','irises-right':'1709 年后','irises-left':'1709 年后',sparrow:'19 世纪',cat:'19 世纪',parrot:'19 世纪'})[k]||plates[k].date+' 年',plates[k].date)
export const museum=k=>plates[k].archive==='met'?say('大都会艺术博物馆','The Met'):say('克利夫兰艺术博物馆','Cleveland Museum of Art')
export const fifthImage=(key,small=false)=>'assets/fifth/'+key+(small?'-sm':'')+'.webp'
