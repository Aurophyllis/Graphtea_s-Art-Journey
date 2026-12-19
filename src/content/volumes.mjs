// The public room numbers are permanent. A volume is a reading route, not an era.
export const volumes = [
  {
    id:1, numeral:'I', label:'第一卷', name:'西方艺术史', first:1, last:16,
    start:'从岩壁到麦田', words:'西方艺术 欧洲 古代 中世纪 古典',
    intro:'从岩壁上的轮廓出发，沿西方艺术史的线索走到后印象主义。年代取教学近似值，各地传统常常并行。',
  },
  {
    id:2, numeral:'II', label:'第二卷', name:'现代艺术', first:17, last:22,
    start:'让颜色离开物体', words:'现代主义 现代艺术 欧洲 美国 二十世纪',
    intro:'沿着梵高的笔触与塞尚的桌沿，走进画室、印刷厂、照相机和两座建筑。六个切面聚焦欧美现代艺术，时间会有交叠。',
  },
  {
    id:3, numeral:'III', label:'第三卷', name:'亚洲艺术', first:23, last:29,
    start:'从手卷到花布', words:'东方 东方艺术 亚洲 东亚 南亚 东南亚',
    intro:'把时间拨回宋代，从中国的山水与瓷器，走到朝鲜半岛、日本、南亚与爪哇。沿材料换站，留意各地不同的观看习惯。',
  },
  {
    id:4, numeral:'IV', label:'第四卷', name:'世界诸地', first:30, last:36,
    start:'在手心与海上', words:'世界艺术 非洲 美洲 大洋洲 西亚 太平洋',
    intro:'翻开伊朗的书页，掂一掂西非的砝码，循着纤维、陶土和木纹去往中非、美洲与大洋洲。每一站只讲一处地方的几件作品。',
  },
]
export const belongs=(v,id)=>Number(id)>=v.first && Number(id)<=v.last
export const volumeFor=id=>volumes.find(v=>belongs(v,id))
export const volumePath=(area,v)=>area+(v.id===1?'':'-v'+v.id)+'.html'
export const volumeName=v=>v.label+' · '+v.name
export const volumeRooms=(v,rooms)=>rooms.filter(p=>belongs(v,p.id))
