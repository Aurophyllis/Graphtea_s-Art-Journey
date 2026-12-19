// 教学窗口允许重叠。轴上的先后只表达这一卷的参观顺序。
export const periods = [
  {
    id: '01', name: '史前艺术', en: 'Prehistoric Art', date: '约公元前 4 万年 – 前 2000 年',
    artists: '姓名失传的洞穴绘者与雕刻者', features: '岩壁起伏、动物轮廓、叠绘',
    theme: 'earth', ink: '#803f28', paper: '#f6eadc', cover: 'lascaux',
    thread: '沿着石头的起伏，一匹马有了背脊。', title: '岩壁上的呼吸',
  },
  {
    id: '02', name: '古埃及艺术', en: 'Ancient Egypt', date: '约公元前 3100 年 – 前 30 年',
    artists: '墓室画师、雕刻工匠与王室作坊', features: '复合视角、分层排列、等级尺度',
    theme: 'nile', ink: '#176464', paper: '#f7eed8', cover: 'met543912',
    thread: '当图像要把供奉留给来世，身体有了稳定的秩序。', title: '为了永恒的侧影',
  },
  {
    id: '03', name: '古希腊艺术', en: 'Ancient Greece', date: '约公元前 900 年 – 前 31 年',
    artists: '阿马西斯画家、菲狄亚斯、波留克列托斯', features: '器形与轮廓、人体比例、重心转换',
    theme: 'clay', ink: '#8e412b', paper: '#f7ece2', cover: 'met247238',
    thread: '从程式化的人体到转身的动势，陶瓶也在讲述变化。', title: '身体的节律',
  },
  {
    id: '04', name: '古罗马艺术', en: 'Ancient Rome', date: '约公元前 500 年 – 公元 476 年',
    artists: '罗马与坎帕尼亚的壁画作坊、肖像雕刻家', features: '建筑幻景、层层遮挡、肖像写实',
    theme: 'fresco', ink: '#853830', paper: '#f7eae2', cover: 'met247017',
    thread: '希腊题材走进宅邸，墙面向想象里的庭院打开。', title: '墙后的风景',
  },
  {
    id: '05', name: '拜占庭艺术', en: 'Byzantine Art', date: '约 330 – 1453 年',
    artists: '君士坦丁堡等地的镶嵌师、圣像画师', features: '镶嵌色块、正面凝视、金色背景',
    theme: 'tessera', ink: '#67427b', paper: '#f6eed9', cover: 'met469960',
    thread: '东罗马的石与玻璃，把脚下的地面和头顶的穹隆点亮。', title: '碎片里的光',
  },
  {
    id: '06', name: '罗曼式艺术', en: 'Romanesque', date: '约 1000 – 1200 年',
    artists: '教堂营造工匠、石雕师与抄经员', features: '半圆拱、厚重石构、依形布像',
    theme: 'arcade', ink: '#70503a', paper: '#f3eee4', cover: 'met472181',
    thread: '在同时代的西欧，行走的脚步把石柱上的故事串在一起。', title: '石拱下的回声',
  },
  {
    id: '07', name: '哥特式艺术', en: 'Gothic Art', date: '约 1140 – 1500 年',
    artists: '彩窗工匠、沙特尔等地的建筑与雕刻作坊', features: '尖拱、垂直节奏、彩色透光',
    theme: 'glass', ink: '#234d84', paper: '#edf0f8', cover: 'met466580',
    thread: '石肋把视线引向高处，墙上的故事开始透光。', title: '染成蓝色的光',
  },
  {
    id: '08', name: '文艺复兴', en: 'Renaissance', date: '约 1400 – 1600 年',
    artists: '达·芬奇、米开朗基罗、拉斐尔', features: '线性透视、均衡构图、体积塑造',
    theme: 'measure', ink: '#365b57', paper: '#f4f0e5', cover: 'athens',
    thread: '祭坛仍在，画中的建筑开始回应你的站位。', title: '为目光丈量世界',
  },
  {
    id: '09', name: '样式主义', en: 'Mannerism', date: '约 1520 – 1600 年',
    artists: '帕尔米贾尼诺、蓬托尔莫、布龙齐诺', features: '修长形体、曲折姿态、冷暖错置',
    theme: 'serpentine', ink: '#63507a', paper: '#f1eaf2', cover: 'met435802',
    thread: '比例成为可以故意偏离的尺度，优雅也可以令人不安。', title: '优雅的不平衡',
  },
  {
    id: '10', name: '巴洛克艺术', en: 'Baroque', date: '约 1600 – 1750 年',
    artists: '卡拉瓦乔、阿尔泰米西娅·真蒂莱斯基、贝尼尼', features: '戏剧性明暗、斜线动势、瞬间叙事',
    theme: 'nocturne', ink: '#803333', paper: '#f6eadf', cover: 'met437986',
    thread: '舞台般的侧光，把扭转的人体推到观众跟前。', title: '烛光照见的选择',
  },
  {
    id: '11', name: '洛可可艺术', en: 'Rococo', date: '约 1715 – 1780 年',
    artists: '华托、布歇、弗拉戈纳尔', features: '非对称曲线、轻快笔触、柔和亮色',
    theme: 'rocaille', ink: '#8c4960', paper: '#faedf0', cover: 'swing',
    thread: '宫廷的华丽转入私室，一封信也能成为戏剧。', title: '信封里的秘密',
  },
  {
    id: '12', name: '新古典主义', en: 'Neoclassicism', date: '约 1750 – 1830 年',
    artists: '雅克-路易·大卫、安杰莉卡·考夫曼、卡诺瓦', features: '明确轮廓、浅景深排列、古典典故',
    theme: 'portico', ink: '#384c62', paper: '#f0eee7', cover: 'met436105',
    thread: '目光从私语转向公共德性，手势变得如誓言般明确。', title: '被选择的瞬间',
  },
  {
    id: '13', name: '浪漫主义', en: 'Romanticism', date: '约 1790 – 1850 年',
    artists: '弗里德里希、德拉克洛瓦、透纳', features: '崇高感、戏剧性风景、主观情绪',
    theme: 'mist', ink: '#36585f', paper: '#edf1eb', cover: 'met438417',
    thread: '与推崇理性的同代人并行，有人把判断交给月夜和风暴。', title: '月亮有多远',
  },
  {
    id: '14', name: '现实主义', en: 'Realism', date: '约 1840 – 1880 年',
    artists: '库尔贝、米勒、罗莎·博纳尔', features: '当代生活、劳动场景、实体重量',
    theme: 'field', ink: '#635431', paper: '#f4eee2', cover: 'met435702',
    thread: '视线落回眼前，市集和乡间的人也占据巨幅画布。', title: '谁配站在画中央',
  },
  {
    id: '15', name: '印象主义', en: 'Impressionism', date: '约 1860 – 1890 年代',
    artists: '莫奈、莫里索、德加、卡耶博特', features: '碎笔触、彩色阴影、现代生活',
    theme: 'daylight', ink: '#3a536e', paper: '#ebf0f4', cover: 'aic81545',
    thread: '同样的日常，在光线变化的一刻显出新的颜色。', title: '光停留的一瞬',
  },
  {
    id: '16', name: '后印象主义', en: 'Post-Impressionism', date: '约 1886 – 1905 年',
    artists: '塞尚、梵高、修拉、高更', features: '结构重组、表现性色彩、笔触秩序',
    theme: 'rhythm', ink: '#294d82', paper: '#f7f0d5', cover: 'met436535',
    thread: '色点、线条和体积各自走远，现代艺术分出许多条路。', title: '把世界重新画一遍',
  },
]

export const periodById = Object.fromEntries(periods.map(p => [p.id, p]))
