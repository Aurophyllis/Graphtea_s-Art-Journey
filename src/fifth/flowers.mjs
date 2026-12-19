// Each bilingual field holds the Chinese text followed by the English edition.
// The two Met photographs meet at the bridge. Coordinates run from left to right across both.
const met=['大都会艺术博物馆','The Metropolitan Museum of Art']
const cma=['克利夫兰艺术博物馆','Cleveland Museum of Art']
const aic=['芝加哥艺术博物馆','Art Institute of Chicago']
export const works=[
  {
    id:'korin', art:['korinB','korinA'], ratio:4.117, start:[.829,.49,1.08],
    title:['八桥燕子花图屏风','Irises at Yatsuhashi (Eight Bridges)'],
    name:['尾形光琳','Ogata Kōrin'], year:['1709 年后','After 1709'],
    theme:['琳派','Rinpa'], medium:['一对六曲屏风，纸本金箔、墨与设色','Pair of six-panel screens, ink and color on gold leaf on paper'],
    museum:met, accession:'53.7.1, .2', credit:'Purchase, Louisa Eldridge McBurney Gift, 1953', license:'CC0',
    url:'https://www.metmuseum.org/art/collection/search/39664',
    reading:'https://www.metmuseum.org/perspectives/japan-rinpa-school-screens',
    alt:['金色的两扇屏风上，木桥几次转弯，桥边是一丛丛直立的绿叶和深蓝色花朵。','A bridge bends across two gold screens, threading between upright leaves and dark blue irises.'],
    first:['有一处地方，我总想再走回去看一眼。你的目光停在哪儿了？','There’s a spot here I keep coming back to. Where did your eyes come to rest?'],
    story:['《伊势物语》里，旅人在八桥看见燕子花，想起远方的妻子。他把花名的五个音藏进和歌每句的开头。光琳画出了花和桥，把那个人留在了画外。','In The Tales of Ise, a traveler sees irises at Eight Bridges and thinks of his wife far away. Each line of his poem begins with a sound from the flower’s name, ka-ki-tsu-ba-ta. Kōrin gives us the bridge and the flowers. The traveler is missing.'],
    prompt:['从右往左走过那座空桥。读过故事以后，你愿意站在哪儿？','Follow the empty bridge from right to left. Now that you know the story, where would you stand?'],
    lab:['折起屏风','Fold the screens'],
    hint:['把两屏立起来，再试着沿桥走一遍。','Stand the panels up and try crossing the bridge again.'],
    trip:['看广重笔下的另一座桥','Another bridge, by Hiroshige','gallery-27.html#work-met55433']
  },
  {
    id:'morris', art:['morris'], ratio:1512/1912, start:[.485,.53,1.28],
    title:['野郁金香','Wild Tulip'], name:['威廉·莫里斯设计，莫里斯公司制作','Designed by William Morris, made by Morris & Company'],
    year:['1884 年设计','Designed in 1884'], theme:['英国工艺美术运动','Arts and Crafts'],
    medium:['木版套印胶彩壁纸','Wallpaper, block-printed in distemper colors'],
    museum:met, accession:'23.163.4f', credit:'Purchase, Edward C. Moore Jr. Gift, 1923', license:'CC0',
    url:'https://www.metmuseum.org/art/collection/search/375808',
    reading:'https://www.metmuseum.org/exhibitions/listings/2014/william-morris',
    alt:['橙红底的壁纸上，浅色郁金香与重瓣花沿长茎交错排列。','Pale tulips and many-petalled flowers entwine on long stems against orange-red wallpaper.'],
    first:['如果明天早上又在这儿醒来，你最先认出的会是哪一朵？','If you woke up here again tomorrow, which flower would you recognize first?'],
    story:['莫里斯把设计的心思花在每天都要见面的墙上。大都会博物馆指出，这张英国壁纸还借鉴了十七世纪的土耳其织锦。试着沿一根茎往上走，留心它怎样绕开另一枝。','Morris brought careful design into a place we see every day, the walls around us. The Met traces this English wallpaper to Turkish brocades of the seventeenth century. Follow a stem up and watch it make room for another.'],
    prompt:['同一朵花在别处出现了。你感到安稳，还是想让其中一朵长歪一点？','There it is again. Does the repeat settle you, or do you want one flower to grow a little crooked?'],
    lab:['找一组重复','Find a repeat'],
    hint:['对照圈出的两朵花，再看看它们右下方的小花苞。','Compare the two circled flowers, then look just below and to the right of each.'],
    trip:['到馆内描摹这张壁纸','Trace this wallpaper','trace.html#study-met375808']
  },
  {
    id:'mucha', art:['mucha'], ratio:2378/3400, start:[.615,.526,1.24],
    title:['装饰纹样','Ornament'], name:['阿尔丰斯·穆夏','Alphonse Mucha'],
    year:['1901–1902 年','1901–02'], theme:['新艺术运动','Art Nouveau'],
    medium:['金属凸版与水彩','Metal relief and watercolor'],
    museum:cma, accession:'1992.35', credit:'Gift of Louise S. Richards', license:'CC0',
    url:'https://www.clevelandart.org/art/1992.35', reading:'https://www.metmuseum.org/essays/art-nouveau',
    alt:['浅蓝与淡粉的图案稿分成几栏。左侧细茎抽长，右侧粉色花朵沿拱形枝条垂下。','In a study in pale blue and pink, stems stretch upward at left. Pink flowers curve over a fan of fine lines on the right.'],
    first:['挑一根你想用指尖跟着走的线。你会在哪里停下来？','Pick a line to follow with a fingertip. Where would you pause?'],
    story:['十九世纪末，新艺术运动的设计师从植物的生长里找线条，带它们走进书页、家具和建筑。在穆夏这张图稿上，右边的花枝拢在一起，像一柄刚刚张开的扇子。','Around 1900, Art Nouveau designers followed the curves of growing plants into books, furniture and buildings. At the right of Mucha’s sheet, a bundle of stems opens like a fan.'],
    prompt:['把花暂时忘掉，只沿着茎走。你是在往上长，还是在向下坠？','Forget the blossoms for a moment and follow the stems. Are you growing up or falling down?'],
    lab:['跟着弧线走','Follow the curve'],
    hint:['虚线标出一条可能的观看路径。沿它走一遍，再反向试一次。','The dashed line suggests one path for your eye. Try it in both directions.'],
    trip:['去描一笔洛可可卷线','Trace a Rococo curve','trace.html#detail-rocaille']
  },
  {
    id:'redon', art:['redon'], ratio:2137/3400, start:[.50,.329,1.06],
    title:['瓶花','Vase of Flowers'], name:['奥迪隆·雷东','Odilon Redon'],
    year:['1916 年','1916'], theme:['从象征主义看雷东','A Symbolist reading'], medium:['粉彩','Pastel'],
    museum:cma, accession:'1958.46', credit:'Bequest of Leonard C. Hanna Jr.', license:'CC0',
    url:'https://www.clevelandart.org/art/1958.46', reading:'https://www.metmuseum.org/essays/symbolism',
    alt:['细高深色花瓶托着一蓬花。三朵接近黑色的花从黄橙和粉色的背景前浮出。','A slender dark vase holds a spray of flowers. Three nearly black blooms stand out against orange and pink.'],
    first:['倘若这幅画也有温度，你想把手放在哪里？','If this picture had a temperature, where would you hold out your hand?'],
    story:['雷东与植物学家克拉沃的交往激起了他画花的兴趣。象征主义者关心形与色如何唤起内心的经验。借这个问题看晚年的雷东，试试那三朵暗花会不会改变整束花的心情。','Redon’s friendship with the botanist Armand Clavaud encouraged him to draw flowers. Symbolists asked how forms and colors could evoke an inner experience. Bring that question to this late pastel. Do three dark blooms change the mood of the whole bouquet?'],
    prompt:['如果把颜色暂时拿走，那三朵暗花离你更近了，还是更远了？','Take the color away for a moment. Do those three dark flowers come closer or recede?'],
    lab:['暂时褪色','Set color aside'],
    hint:['灰度是观看实验。切回原色，留意花心附近那一点粉。','Grayscale is a study aid. Return to color and look for a little pink inside the dark blooms.'],
    trip:['回到梵高的笔触','Return to Van Gogh’s brushwork','gallery-16.html']
  },
  {
    id:'monet', art:['monet'], ratio:2200/2118, start:[.59,.637,1.34],
    title:['睡莲','Water Lilies'], name:['克洛德·莫奈','Claude Monet'], year:['1906 年','1906'],
    theme:['印象派画家的晚期探索','An Impressionist’s later work'], medium:['布面油画','Oil on canvas'],
    museum:aic, accession:'1933.1157', credit:'Mr. and Mrs. Martin A. Ryerson Collection', license:'Public Domain',
    url:'https://www.artic.edu/artworks/16568/water-lilies', reading:null,
    original:'https://commons.wikimedia.org/wiki/File:Claude_Monet_-_Water_Lilies_-_1933.1157_-_Art_Institute_of_Chicago.jpg',
    alt:['蓝绿色几乎铺满画布，成群的圆叶和几点粉花散在蓝色倒影周围。','Rafts of green leaves and small pink blossoms gather around a wide blue reflection.'],
    first:['最后一幅了。要多待一会儿的话，你会选哪一小块地方？','One last picture. If you could linger a little, which patch would you choose?'],
    story:['莫奈在吉维尼画池塘。这一次，岸和地平线都退到了画框外。叶子贴着水面，天空和树的倒影却伸进水里。你可以同时向下看，也向上看。','Monet painted his pond at Giverny. Here the bank and horizon lie beyond the frame. Leaves rest on the surface while the sky and trees reach down into the water as reflections. You can look down and up at once.'],
    prompt:['少了四周的叶子，这一小块蓝还有多深？把叶子还给它，再看一眼。','Without the leaves around it, how deep is this patch of blue? Put them back and look again.'],
    lab:['只留一片蓝','Isolate the blue'],
    hint:['这里遮住了四周的画面，蓝色本身没有改动。','The edges are masked. The paint inside the opening is unchanged.'],
    trip:['到馆内描摹《睡莲》','Trace Water Lilies','trace.html#art-aic16568']
  },
]
