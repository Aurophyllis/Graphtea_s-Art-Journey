# 维护博物馆

## 在线参观与发布

[博物馆入口](https://aurophyllis.github.io/Graphtea_s-Art-Journey/)位于 GitHub Pages 项目子目录。源码保存在 `main`，线上发布使用 `gh-pages` 分支根目录。两者分别更新，单独推送 `main` 不会改变在线展厅。

1. 从准备发布的源码提交做一次干净检出，执行 `npm test`。测试会生成并检查 `dist/`。
2. 取出最新 `gh-pages` 到独立的工作目录。用本次 `dist/` 中的文件替换上一版网站，保留分支的 `.git` 和根目录的空文件 `.nojekyll`。检查 `index.html`、`en/` 与 `assets/` 直接位于发布根目录，移除已下架的旧资源。避免把源文件、原始参考资料或本地缓存加入发布分支。
3. 检查差异并提交，提交说明中记录对应的源码版本。正常推送到 `gh-pages` 后，在[发布记录](https://github.com/Aurophyllis/Graphtea_s-Art-Journey/actions)里确认部署成功。需要回退时，在发布分支用 `git revert` 还原有问题的发布提交。
4. 匿名打开入口，检查[第二卷](https://aurophyllis.github.io/Graphtea_s-Art-Journey/gallery-v2.html)、[跨卷年代对照](https://aurophyllis.github.io/Graphtea_s-Art-Journey/timeline-v3.html#parallel-time)、[作品并看](https://aurophyllis.github.io/Graphtea_s-Art-Journey/compare.html?left=aic20684&right=met55433)、画作细节和[纹样画纸](https://aurophyllis.github.io/Graphtea_s-Art-Journey/trace.html#detail-palmettes)。图像、脚本、字体与页内跳转都应沿用项目子路径。在线版与本机版的浏览器存储各自独立。

5. 检查[英文入口](https://aurophyllis.github.io/Graphtea_s-Art-Journey/en/)和[英文画室](https://aurophyllis.github.io/Graphtea_s-Art-Journey/en/trace.html?from=room&lines=1#art-aic81545)。确认两种语言能相互跳转，主图、缩略图、辅助线和字体都从同一份 `assets/` 加载。选择语言后，回到不带查询或片段的根入口检查是否记住选择。

## 在本机预览

克隆后进入项目根目录，使用 Node.js 20 或更高版本运行 `npm start`。Windows 也可双击 [启动博物馆.cmd](../启动博物馆.cmd)。默认地址是 [127.0.0.1:4174](http://127.0.0.1:4174/)。启动时会先构建页面。重复启动时，脚本检查同一地址下的馆徽，尽可能沿用已有的博物馆服务。若端口被其他程序占用，请看终端实际打印的地址。

- `npm run build` 将页面、字体、图像、脚本和来源记录写到 `dist/`。没有外部数据库、网络字体或运行时 npm 依赖。请修改源文件，勿在 `dist/` 手改。
- `npm run dev` 监听已导入的脚本模块。修改 JSON、CSS、浏览器端 JavaScript 或图像后，重新运行 `npm run build` 并刷新浏览器。
- 本机服务仅监听回环地址。发布静态版时应整体复制 `dist/` 的内容，保持相对路径。替换或移除文件后，建议从干净检出重新构建，避免旧文件留在输出目录。
- 馆内浏览与画画均可断网使用。已打开网页后也请保持本机服务运行，馆外的机构记录和延伸阅读需要访问相应网站。

## 中英双语

[中文入口](http://127.0.0.1:4174/index.html)与[英文入口](http://127.0.0.1:4174/en/)共用一套内容、图像和交互代码。两种语言的正文都在构建时生成，关闭脚本后仍能读展厅、跟随链接切换语言。中文的旧路径继续有效。英文路径在同名文件前加 `en/`，页内链接与查询参数沿用原来的编号。外部机构网页和史料引用保留来源语言。

1. 在 [src/content](../src/content/) 修改中文正文、题目或展品时，同步维护 [src/en](../src/en/) 的 UTF-8 词表。键为完整中文字符串，值为英文。标点和空格要一致。单厅内容放在对应编号的 JSON 文件中，如 [第 15 厅](../src/en/15.json)。跨厅复用的文字只需定义一次。若同一句话在不同语境需要不同译法，可将有歧义的原句写得更具体。
2. 共同的分卷与机构名称见 [museum.json](../src/en/museum.json)，分期见 [atlas.json](../src/en/atlas.json)，并看问题见 [pairs.json](../src/en/pairs.json)。[locale.mjs](../src/locale.mjs) 核对缺译、空译和重复键，按语言转换正文。保留原始的归属和年代限定词。对人名、作品标题及音译，优先参照 [馆藏原题](../src/content/collections.json)。
3. 页面模板和浏览器内生成的按钮、状态、读屏提示用 `say(中文, 英文)` 提供两种文字。需要图像路径时留意英语版相对目录。浏览器新建的图像使用 `assetBase`，模板中的静态路径由构建脚本统一调整。馆内搜索与画室选图都会索引两种语言。索引中的另一种语言供检索，搜索结果显示所在页面的语言。
4. [language.js](../assets/language.js) 只在使用切换链接或 `?lang=en`、`?lang=zh` 时写入 `graphtea.language.v1`。裸入口 `/` 读取偏好，明确分享的 `index.html`、`en/` 和各展厅路径按地址显示。切换前通过 `language.onSwitch` 暂存界面选项，在相同标签页读取一次。页内操作的状态与参观者持久记录分开，手记不翻译，线稿不另建副本。
5. 重新运行 `npm test` 检查 87 对静态页、两份搜索目录、标记坐标、题目与画纸编号。`npm run test:languages` 还会在浏览器里切换语言、跨语言搜索、导出手记与恢复线稿。`npm run test:ui` 会走完两种语言的全部展厅。检查长标题、选择器、窄屏换行时可用 `node tests/languages.mjs --shots`。

## 内容与页面

| 内容 | 主文件 | 维护提示 |
| --- | --- | --- |
| 分卷 | [volumes.mjs](../src/content/volumes.mjs) | 使用连续的两位展厅编号。第一卷保留 `gallery.html` 和 `timeline.html`，后续卷在文件名中加 `-v2`、`-v3` 等。全馆目录为 `gallery-all.html`。 |
| 展厅顺序与时间关系 | [periods.mjs](../src/content/periods.mjs) · [route.mjs](../src/content/route.mjs) | 区间可重叠。`segments` 为同一厅保留不连续的年代，`parallels` 按展品断代切出跨卷时段。改动时一并检查时间窗、分段与过渡文字。 |
| 展厅正文 | [index.mjs](../src/content/index.mjs) · [第 15 厅示例](../src/content/15.mjs) | 每件作品有独立编号、背景、分析、三个观察点和替代文字。主展品编号对应 `cover`。 |
| 作品并看 | [dialogues.mjs](../src/content/dialogues.mjs) · [compare.mjs](../src/compare.mjs) · [compare.js](../assets/compare.js) | 每组用两个馆内编号、主题、问题和观察提示组成。各厅取第一组相关问题。深链接用 `?left=编号&right=编号`，可以从画室返回同一对作品。 |
| 观察辅助线 | [diagrams.mjs](../src/content/diagrams.mjs) · [第 8 厅透视示例](../src/content/08.mjs) | 实线和虚线是导览示意。一般辅助线以整张预览图为坐标系，透视线以百分比为坐标系。 |
| 向导 | [looks.mjs](../src/content/looks.mjs) · [第一卷](illustration-prompts.md) · [第二至四卷](continuations-prompts.md) | 第一卷的旅行造型在 `looks.mjs`。各续卷使用 [design.mjs](../src/content/design.mjs) 生成本厅 `look`、`guide` 及起笔提示。插画与真实馆藏分开登记。 |
| 互动实验 | [experiments.mjs](../src/content/experiments.mjs) · [lab.mjs](../src/lab.mjs) · [lab.js](../assets/lab.js) | 参数与教程放在内容层。续卷分别在 [modern-labs](../src/content/modern-labs.mjs)、[asia-labs](../src/content/asia-labs.mjs)、[world-labs](../src/content/world-labs.mjs) 设定。展厅按卷载入，工坊复用同一组绘制函数。 |
| 描摹与对临 | [drawing.mjs](../src/drawing.mjs) · [tracing.mjs](../src/content/tracing.mjs) · [exercises.mjs](../src/content/exercises.mjs) | 题材、选图、来源、取景和提示放在内容层。画室、手册及展厅共用同一份底图清单。 |
| 检索和页面生成 | [build.mjs](../scripts/build.mjs) · [layout.mjs](../src/layout.mjs) | `indexRows()` 生成馆内索引。站点只使用相对链接，正文可随静态页面一起查看。 |

跨卷是读者选择的路线。第 22 厅之后从战后美国回到宋代中国，第 29 厅之后从爪哇到伊朗。两个卷界均不表示时间先后或传承。从年代对照进入并看时，以展品或其主体的年代为准，避免把建筑落成年、拍照年、册页正背两面以及后加边饰混作同一时间。第 20 和 22 厅的 `visits` 指向四件馆外作品，不计入馆内图版或练习总量。

新增作品时，先核对馆藏号、作品与图像各自的来源、明确可用的图像许可，再编写展签。写清不确定的定年或归属。区分原件、复原、临本、后世的建筑记录和教学示意。用一处可以在图上点出的细节支持一个判断。每个展厅末尾列有进一步核对资料的入口。

### 第五卷与「花与初见」

[专题数据](../src/fifth/data.mjs)合并七组主题的[选题和参考](../src/fifth/atlas.mjs)、[前半卷](../src/fifth/chapters.mjs)与[后半卷](../src/fifth/chapters-late.mjs)的双语展签。37–66 采用作品或事件纪年，允许并行与跨时代对读。专题单独生成页面，保留原有 01–36 的路由和存储键。

- [图版登记](../src/fifth/plates.json)保存 13 张馆藏图像的永久链接、图版地址与许可。新增导览插画分卷首和七组主题，参见[造型说明](../src/fifth/looks.mjs)和[绘制记录](volume-v-art.md)。
- [实验配置](../src/fifth/workshop.mjs)对应[教学图形和手势](../assets/fifth-work.js)。[线距与铰链](../assets/fifth-special.js)使用各自的几何模型。19 张实验题图由 `node scripts/study-prints.mjs` 从本馆实验的矢量元素导出，需要已安装的浏览器测试依赖。修改实验后可运行此命令，再重新构建。
- [五份花卉档案](../src/fifth/flowers.mjs)与[特展交互](../assets/flowers.js)维护揭签、标点与前后阅读。花笺与[个人审美记录](../assets/aesthetics.js)均能打印及导出文字。

## 图像、来源与替换

[展品记录](../src/content/collections.json) 对应 `assets/art/` 下的 89 件展品及遗址图像。[补充图版](../src/content/studies.json) 对应 `assets/study/` 下的 26 件记录。两份清单共含 94 件 CC0 图像、17 件标为公有领域的图像、1 件 CC BY 4.0 图像、1 件 CC BY-SA 4.0 图像和 2 件美国国会图书馆标注“未发现已知的发表限制”的建筑照片。网站[图源与参考](http://127.0.0.1:4174/sources.html)按展厅列明原名、编号、机构和图像文件链接。

1. 用 `url` 检查机构记录，用 `image` 追溯具体版本。大都会记录可对照 [巴黎圣母院西立面数据](https://collectionapi.metmuseum.org/public/collection/v1/objects/268866) 的 `objectID`、`primaryImage`、`isPublicDomain` 等字段和[开放获取计划](https://www.metmuseum.org/hubs/open-access)。芝加哥记录可参考 [《麦垛》数据](https://api.artic.edu/api/v1/artworks/81545)。克利夫兰记录可参考[毛利宝盒](https://www.clevelandart.org/art/1961.405)，美国国会图书馆记录可参考[古根海姆博物馆外景](https://www.loc.gov/pictures/item/2011631167/)。图像来自共享资源时，另核对对应的文件页。
2. 记录原文件的 SHA-256 到 `sourceHash`。此值对应转换前文件的字节。用 PowerShell 的 `Get-FileHash -Algorithm SHA256` 可复核。请保留 `credit`、`rights`、馆藏号及作者信息。遗址照片还要核对摄影者和改动说明。
3. 将同一画面输出为 `编号.webp` 和 `编号-sm.webp`。保留原始方向和完整边缘。`width`、`height` 记录大图实际像素。现有展品用 FFmpeg 的 libwebp 编码，一般长边上限 2200 与 700 像素，质量参数 89 与 84。手卷 `met39915` 和长裙 `cma163082` 的大图保留更长的画面，长边上限 3600 像素。补充图版上限 2100 与 640 像素，质量参数 90 与 84。采用等比缩小并将宽高取为偶数。
4. 查看作品细读里的三个观察点，坐标以整图左上角为原点，单位为百分比。检查辅助线、实验取样、对比图、封面、缩略图、画纸和题目。若内容、边界或比例改变，请为练习使用新键，以免旧线稿落在错误位置。
5. [图源生成脚本](../scripts/credits.mjs) 从两份清单和插画制作记录生成每张 WebP 旁的 `.webp.json`，小图和大图共享来源。仓库保留规范记录，构建时重建这些说明文件。更新向导图时，同步维护制作记录中的文件标题与实际英文指令。原始设定和参考海报仅供项目方本地使用。
6. [Lascaux 012b.jpg](https://commons.wikimedia.org/wiki/File:Lascaux_012b.jpg) 是由 Tetraktys 上传的衍生版本，源自 [JoJan 的照片](https://commons.wikimedia.org/wiki/File:Lascaux_012.jpg)。随作品保留 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 的署名、链接与本站缩放、转码、裁切展示的说明。
7. 马蒂斯《有天竺葵的静物》采用 [Francesco Bini 于 2016 年拍摄的图版](https://commons.wikimedia.org/wiki/File:Henri_matisse,_il_geranio,_1906.jpg)。保留作者、文件页、[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) 和改动说明。调整过的图版、实验中的变色版本仍用同一许可。两个建筑摄影条目保留美国国会图书馆的原始权利提示，避免把它改写成 CC0。

### 图版与画纸的区别

画室的 239 张纸来自 209 幅原图和 30 个额外取景。补充图版可选整图或某一局部。`crop` 的四个数字依次是左、上、宽、高，占原图的百分比。装饰书页若需要转正，`turn:true` 会在取景后顺时针转 90 度。底图选择器、展厅推荐和画室沿用同一取景。馆藏信息页保留整页方向。

参考图、SVG 辅助线和线稿画布分层显示。`C` 切换对临，`G` 开关主作辅助线，`V` 切换参考图层。对临和叠图共用同一张纸，平移、缩放和分栏只改变显示位置。导出时仅将线稿画布写入 PNG。`assets/vendor/` 收录 [perfect-freehand 1.2.3](https://github.com/steveruizok/perfect-freehand) 的浏览器封装和 [MIT 文本](../assets/vendor/perfect-freehand-LICENSE.txt)。原包的 CommonJS 代码在局部作用域中返回 `Freehand`。项目中的单色画笔读取 Pointer Events `pressure`，关闭速度模拟。鼠标和单指采取等宽线条。

### 本机数据

[感受和花笺](../assets/keepsake.js)使用 `graphtea.moments.v1` 和 `graphtea.flower.v1.` 加作品键。访客主动点击「记下此刻」才会追加带日期的记录。删除一条记录会保留展厅草稿。第五卷收藏用 `topic-` 加专题编号，图版与导览插画的独立画纸用 `fifth-` 加图像键。浏览器与站点各自存储，不上传手记。


`localStorage` 的 `graphtea.museum.v1` 保存完成状态、收藏、文字、题目和实验记录。[sketchbook.js](../assets/sketchbook.js) 把每张纸的笔迹保存在 IndexedDB 的 `graphtea.sketches.1` 数据库中。第一卷原有 111 个练习键保持原序，静态测试用已发布的键清单摘要校验。仅当明确迁移了旧草稿时才应变更已有键。使用稳定的练习键，笔画按每 32 笔一组局部更新。每张底图只有一份可续画草稿。整件作品和额外取景各有独立键。导出的 PNG 用于保存或分享成图，不能恢复为分笔画草稿。

切换访问地址、端口、浏览器或用户配置后，原有记录会留在原来的存储空间。清除站点数据可能永久丢失记录。若另一窗口已改动同一张纸，保存会提示冲突。请先导出本页的线稿，再刷新读取已保存的版本。

## 字体维护

日常启动直接使用仓库中的 WOFF2 文件。中文标题采用 Noto Serif SC 的 400–700 字重子集。加入新标题、图名或生僻字后，可把 [Google Fonts 原字体](https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf) 存到 `.local/source/Noto.ttf`，在项目根目录执行

```sh
npm install --prefix .local --ignore-scripts --no-audit --no-save subset-font@2.10.0
npm run font
npm run build
```

也可使用 `npm run font -- "字体文件路径"`。本版使用的字体文件 SHA-256 是 `050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9`。上游文件可能更新，脚本会打印实际摘要。EB Garamond、Cinzel 与 Pinyon Script 来自 Fontsource 对应包的拉丁字集。替换时一并保留 [OFL 许可](../assets/fonts/)。

## 验收

`npm test` 无需安装依赖。它重新构建 174 页，逐项检查分期关系、展品、题材、练习取景、图源和站内链接。要在本机 Chrome 或 Edge 中检查交互，请先 `npm ci`。自动检查使用独立浏览器上下文和临时地址。

| 命令 | 检查范围 |
| --- | --- |
| `npm run test:ui` | 导航与搜索、36 厅、作品放大、实验、衣橱、手册、画室与响应式布局 |
| `npm run test:languages` | 中英切换、原文笔记、跨语言搜索、练习恢复、双语静态阅读与底图提示 |
| `npm run test:fifth` | 双语逐站操作 30 个实验，核对折角交接、造型对照、花笺、标点、手记和导出 |
| `npm run test:volumes` | 四卷分流、旧记录、六个时段、26 组并看、换画与返回、分卷筛选、触摸及鼠标拖动 |
| `npm run test:trace` | 数位笔模拟、鼠标与触摸、画纸取景、对临、独立草稿、存储受阻、双窗口冲突、导出 PNG |
| `npm run test:access` | axe-core 扫描桌面和移动布局下的页面及弹窗，范围为 WCAG 2.0 / 2.1 A 与 AA 自动化规则 |
| `node tests/visit.mjs --shots` 与 `node tests/volumes.mjs --shots` | 留存参观流程的截图到本地 `test-results/` |
| `node tests/trace.mjs --shots` 与 `node tests/subjects.mjs --shots` | 留存画室截图和各补充练习的实际取景，便于逐张复看 |

自动扫描不能覆盖所有人工判断。接入实体数位板时，请比较轻压、重压和抬笔的线宽，观察压力读数是否随实际力度变化。检查长笔画、橡皮和压感驱动，再用窄屏确认按钮、手势与上下分栏。
