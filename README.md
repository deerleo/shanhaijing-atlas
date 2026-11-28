# 山海经异兽图鉴 · shanhaijing-atlas

**可探索的《山海经》上古图谱**：把五藏山经与海经所载异兽神祇、奇木异石，整理成一张可浏览、可巡游、可检索的互动图鉴。纯静态、零构建、数据内置，开箱即用。

![山海经异兽图鉴总览](docs/screenshot-overview.png)

## 特性

- **图鉴主视图**：240 条异兽 / 神祇 / 草木 / 金石条目，每条目配程序生成的拓片风鎏金图腾（SVG 自绘，按条目特征生形：九尾、人面、四翼、目在背……），支持「瑞 / 吉 / 凶 / 平」属性 × 类别 × 篇目三维筛选
- **山川序列巡游**：按原文山序浏览——「南山经之首曰鹊山。其首曰招摇之山……又东三百里曰堂庭之山」，南山经、西山经为完整序列（共 16 组 241 山），每山展开其异兽、草木、金石，还原古人按山川巡行的读法
- **详情考据**：点开任一条目，呈现原文引文、白话译文、出处篇目与所在山川、效验征兆（食之善走、佩之不惑、见则大旱……），同出之物一键跳转
- **全文检索**：名称、拼音、别名、原文、译文均可查，如「九尾」「食之善走」「精卫」
- **零依赖**：原生 HTML / CSS / JS + SVG 自绘，无框架无打包，`python3 -m http.server` 即开即跑；离线可用
- **响应式**：桌面与手机均可把玩

![山川序列](docs/screenshot-mountains.png)

![详情卡](docs/screenshot-detail.png)

## 在线体验

- **GitHub Pages**：<https://deerleo.github.io/shanhaijing-atlas/>
- 华夏文脉系列总览：[milulab.com](https://milulab.com)

## 本地运行

任选其一：

```bash
# Python
python3 -m http.server 8000
# 或 Node
npx serve .
```

然后访问 `http://localhost:8000`。直接双击 `index.html` 亦可（数据为 fetch 加载，个别浏览器 file:// 协议下需允许本地文件访问）。

## 数据与口径声明

- 条目数据整理自**公开古籍《山海经》**（郭璞注本系统之通行整理本，如毕沅《山海经新校正》、《山海经释义》、《山海经广注》及今人整理本），异兽 201 条（含神祇），另收草木金石 39 条，均逐条标注出处篇目与所在山
- 原文以通行整理本为准；底本个别残损、避讳或生僻字形，从通行写法并酌情于「别名 / 异文」标注，个别难以确考的条目从略不收
- 图腾为程序生成的示意形象（拓片岩画风），非文物复刻
- 数据仅供学习参考，不构成任何学术出版依据；如需引用请核对原典

## 目录结构

```
/index.html          入口
/css/style.css       深黛底 · 鎏金线主题
/js/totems.js        图腾生成器（拓片岩画风 SVG）
/js/app.js           图鉴 / 山川序列 / 详情 / 检索逻辑
/data/beasts.json    异兽草木金石条目（240 条）
/data/mountains.json 山川序列（16 组 241 山）
/docs/               README 截图
```

## 华夏文脉系列

本仓库是「华夏文脉」系列原创应用之一，纯静态、中文文化题材：

| 应用 | 仓库 | 题材 |
|---|---|---|
| 山海经异兽图 | [shanhaijing-atlas](https://github.com/deerleo/shanhaijing-atlas) | 上古异兽图谱（本仓） |
| 二十八宿星图 | [star-mansions-28](https://github.com/deerleo/star-mansions-28) | 传统星官体系 |
| 诗词地图 | [poem-map](https://github.com/deerleo/poem-map) | 唐诗宋词地理 |
| 汉字演变馆 | [hanzi-evolution](https://github.com/deerleo/hanzi-evolution) | 字形流变 |

系列形态参考 [DeanChensj/jiangshan-map](https://github.com/DeanChensj/jiangshan-map)（江山时序）的零依赖纯前端模式，谨致谢意。

## 协议

代码以 [GPL-3.0](LICENSE) 协议开源；《山海经》原文为公有领域古籍。
