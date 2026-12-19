---
name: "Graphtea’s Art Journey"
description: "跟随 Graphtea 走进云上画廊，在画册般的页面里细看作品、对照时代、动手描摹。"
colors:
  violet: "#53477e"
  ink: "#312d50"
  gold: "#ac8043"
  bronze: "#88602f"
  paper: "#fdfbf7"
  white: "#fffefa"
  sheet: "#fff"
  tint: "#f2eff6"
  hairline: "#dfd7c9"
  body: "#464252"
  ink-light: "#665f72"
  focus: "#8d65ae"
typography:
  display:
    fontFamily: "Journey, \"Songti SC\", STSong, SimSun, serif"
    fontSize: "clamp(3.9rem, 5.14vw, 6.6rem)"
    fontWeight: 600
    lineHeight: 1.23
    letterSpacing: "0.08em"
  signature:
    fontFamily: "Pinyon, Garamond, Georgia, serif"
    fontSize: "2.7em"
    fontWeight: 400
    lineHeight: 1.14
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Journey, \"Songti SC\", STSong, SimSun, serif"
    fontSize: "clamp(2.6rem, 4.1vw, 4.8rem)"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "0.065em"
  title:
    fontFamily: "Journey, \"Songti SC\", STSong, SimSun, serif"
    fontSize: "clamp(1.6rem, 2.25vw, 2.4rem)"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0.065em"
  translation:
    fontFamily: "Garamond, Georgia, serif"
    fontSize: "0.72em"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.012em"
  imprint:
    fontFamily: "Cinzel, serif"
    fontSize: "0.69rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0.225em"
  body:
    fontFamily: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.8
  caption:
    fontFamily: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, sans-serif"
    fontSize: "0.97rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.065em"
  nav:
    fontFamily: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, sans-serif"
    fontSize: "0.97rem"
    fontWeight: 500
    lineHeight: 1.8
    letterSpacing: "0.07em"
  option:
    fontFamily: "\"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  field: "3px"
  action: "4px"
  dialog: "6px"
  search: "8px"
  circle: "50%"
spacing:
  icon: "9px"
  control: "12px"
  action: "16px"
  row: "22px"
  edge: "clamp(22px, 6.5vw, 130px)"
  chapter: "clamp(64px, 6.6vw, 110px)"
components:
  button-filled:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.sheet}"
    rounded: "{rounded.action}"
    typography: "{typography.label}"
    padding: "11px 25px"
  button-filled-hover:
    backgroundColor: "{colors.ink}"
  button-outlined:
    textColor: "{colors.violet}"
    rounded: "{rounded.action}"
    typography: "{typography.label}"
    padding: "11px 25px"
  button-outlined-hover:
    backgroundColor: "{colors.tint}"
  button-plain:
    textColor: "{colors.violet}"
  button-plain-hover:
    textColor: "{colors.bronze}"
  button-icon:
    textColor: "{colors.ink}"
    rounded: "{rounded.circle}"
    width: "42px"
    height: "42px"
  navigation:
    textColor: "{colors.ink}"
    typography: "{typography.nav}"
  navigation-current:
    textColor: "{colors.violet}"
  search-field:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.action}"
    padding: "5px 15px"
  lab-choice:
    textColor: "{colors.violet}"
    typography: "{typography.option}"
    padding: "8px 14px"
  lab-choice-selected:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.sheet}"
  art-spot:
    width: "33px"
    height: "33px"
    rounded: "{rounded.circle}"
    textColor: "{colors.sheet}"
  art-spot-hover:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
  notebook:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.body}"
    typography: "{typography.body}"
    padding: "clamp(22px, 3vw, 44px)"
  notebook-field:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.field}"
    padding: "14px"
  guide-note:
    textColor: "{colors.violet}"
    padding: "6px 0"
---

# Design System: Graphtea’s Art Journey

## Overview

**Creative North Star: "云上画廊的巡礼画册"**

翻开画册，Graphtea 在日光里捧着书。进入展厅，画作占据最宽的版面，向导退到页旁，留下一句能在画里找到答案的提问。到了工坊，她又成为可以观察和描摹的模特。

蓝紫墨印出题名，古金细线指引去处，象牙纸留给长时间阅读。展厅从各自的作品取色。翻到另一页，读者仍能凭相同的书名、图注、编号和操作位置找到方向。

**Key Characteristics:**

- 中文宋体题名与斜体英译共用基线，正文用清晰的黑体。
- 作品细读时先看完整画面，再按编号对照局部与展签。
- 选中状态有菱形、下划线或填色，键盘焦点另有轮廓。
- 画册的留白随屏宽调整，描摹室把剩余高度交给画纸。

## Colors

### Primary

**蓝紫墨（ink）**落在书名、标题和页眉，**紫罗兰（violet）**标出默认操作和当前位置。**焦点紫（focus）**沿键盘当前控件的外缘出现，在暗色看画器的顶栏换成浅金色。

各时期的墨色与纸色取自[时期资料](src/content/periods.mjs)，其中 `ink` 对应局部 `--theme`，`paper` 对应 `--tint`。印象主义用灰蓝（#3a536e）配雾蓝（#ebf0f4）。展厅标题由 75% 主题色和 25% 深墨（#191724）在 sRGB 中混合。深色序章另用浅色标题与暖金按钮。

**The 展厅取色 Rule.** 让时期配色贯穿展签、实验和造型说明，页眉与页脚保留蓝紫墨书名。

### Secondary

**古金（gold）**画细线、星芒和导航菱形。**铜褐（bronze）**更深，用于浅纸上的英文副题、指向箭头和悬停时的文字链接。

### Neutral

**象牙纸（paper）**承载整页，**淡丁香（tint）**是主题区域的默认浅底。**暖白（white）**铺在手记输入区，**画纸白（sheet）**用于描摹纸张、搜索框和深底按钮文字。**石墨（body）**写正文，**淡墨（ink-light）**写图注与次要信息，**亚麻线（hairline）**分隔相邻条目。

## Typography

- **中文刊名**使用 Journey，缺字时依次回退到宋体系列。封面 Graphtea 用 Pinyon 手写体，字号相对署名行计算。页眉和页脚使用 Garamond 书名与拉开字距的 Cinzel 大写小字。
- **展厅大标题、章节标题、作品名**在桌面依次收小。中文标题用半粗字重（600）。章节英译用 Garamond 斜体，大小跟随中文标题。窄屏可换行，极窄时优先保留中文。
- **正文与控件**优先使用苹方和微软雅黑。常规行高为 1.8，作品细读段落放宽至 2，桌面展签栏最宽 38em。图注比正文小一级。进度、刻度和缩放值使用等宽数字。

**The 先读画名 Rule.** 作品名和造型名在前，作者、时代或日期在下方。比较两幅造型时让同类信息逐行对齐。

## Layout

常规页面居中排版，内容宽度上限为 1360px。页边距随视口伸缩，章节间用大段留白，条目内部用短间距。页眉较宽（上限 1580px），桌面端分为书名、居中导航和工具三栏。

| 场景 | 宽屏 | 收窄后 |
| --- | --- | --- |
| 封面 | 题名在亮处，向导和书在另一侧 | 平板（701–940px）在文字下铺一层渐隐的暖白。手机（≤700px）上图下文，保留脸与双角 |
| 导航 | 当前空间下方有金线和菱形 | 折叠为菜单（≤900px），菱形移到条目右端。页边距在小屏（≤620px）改为 5.3vw，章节间距改为 54px |
| 展厅与实验 | 大图在左，展签或参数在右。细读画面随滚动停在章节导航下方 | 单列（≤850px）解除画面吸附，局部说明紧随图下。作品选择条仍可横向滚动 |
| 衣橱 | 竖幅图版（2∶3）配同页说明。比较时两幅共用行高 | 单幅改为上下排列（≤760px）。并置时保留双列，色样收成短色条 |
| 描摹室 | 视口上方是文件与工具，下方显示状态，中间画布占满余高 | 先收工具文字（≤960px），再压缩上下栏（≤720px），底部为安全区留白 |

## Elevation & Depth

正文、目录与展签平铺在纸面上。作品细读区用浅色衬纸划出画面边界，展厅开篇的图版、衣橱肖像和描摹纸张各有柔和投影。衣橱用近、远两层阴影贴住纸边，描摹室用单层较宽的阴影将白纸从灰桌面托起。

搜索对话框以半透明暗幕压低背景。沉浸看画时深色底铺满视口，画面居中，工具分列上下。

**The 纸边 Rule.** 先用留白、色面和细线分段。投影交代纸张、画框或浮层与背景的距离。

## Shapes

画作和图版以直边为主。精选展厅缩图的内框向内退 7px，编号书签下缘剪出燕尾。部分展厅序章用拱形、椭圆或双线画框呼应作品。圆形用于局部编号、色样与独立图标键。

文字输入区与缩图用小圆角（3px），实心、描边按钮与搜索栏稍大（4px），描摹对话框和搜索对话框分别为 6px、8px。实验选项共边直角，靠填色区别当前选择。

## Components

### 导航与展厅索引

全站导航用金线标出悬停项，菱形留给当前页。展厅内的章节导航吸附在顶端，主题色底线标出当前章节。精选展厅把名称、年代排在图下，悬停时缩图在框内缓慢放大。窄屏露出下一幅的一部分，提示可以继续横滑。

### 操作与输入

实心按钮用于进入或导出，描边按钮用于并置比较等同页切换，两者默认最小高度为 48px。前者悬停转深墨，后者铺浅底。文字操作悬停时加下划线，箭头向前移 3px。独立图标键默认是 42px 的圆形点击区。禁用按钮降低不透明度。

搜索图标与输入文字共用一道边框，聚焦时整栏出现主题色轮廓。手记把问题放在输入框之前，输入区可纵向拉伸。普通键盘焦点有 3px 外框，外移 4px。可滚动区域中的焦点框向内收，避免被截去。

### 作品细读

画中编号和展签条目使用同一顺序。编号为半透明深底白字圆点（33px），外圈与圆点留出间隙，悬停或聚焦时改为白底深字。选取细节后画面推近，说明展开，保留返回全图的操作。向导的观察收在可展开的细线栏内。

### 实验与描摹

实验选项用相邻的描边按钮，当前项填主题色。滑杆上方同一行放名称和读数。描摹工具保持相同的选中配色，画笔光标以圆圈表示笔尖范围，移动画布时换成手形。底图与笔迹分层，隐藏底图后可单独检查线稿。

展厅主作的金色实线与白色虚线各引导一次观察。画室沿用同一组线，印在参考图层，导出时只取黑色笔迹。局部练习的缩略图和画纸共用取景范围。对临时，参考图与白纸保持等大，同步缩放。依图像和视口比例选择左右或上下排布，给横长花带留出完整的起笔空间。

### 动效与反馈

文字和按钮换色较快（180ms），箭头移动稍慢（400ms），细读推近用 550ms。方向性过渡先快后慢。开启减少动态效果时，星光只运行一次，动画和过渡时长压到 0.01ms，滚动立即到位。

## Do's and Don'ts

### Do

- **Do** 让图中编号、局部标题和展开的说明指向同一处笔触或形状。
- **Do** 在平板宽度复查封面文字与书脊的相对位置，在手机上复查向导的脸和双角。
- **Do** 让并置图版的名称、年代、色样与观察项逐行对应。
- **Do** 分别检查悬停、键盘聚焦和已选中状态，保留可见的焦点轮廓。

### Don't

- **Don't** 把封面和目录的裁切方式沿用到作品细读、全屏看画或描摹底图。
- **Don't** 用浅古金排浅色纸面上的小字，英文副题和文字链接可使用更深的铜褐。
- **Don't** 把讲解、实验示意与馆藏图像合成一张无法还原的图。
