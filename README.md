# 🛫 AI 韩日智能规划工具

一个交互式的韩国+日本双人旅游规划工具。

## ✨ 功能

- 🎯 **自定义日期/天数组合** — 拖滑块分配韩日天数，窗口内自动找最便宜日
- ✈️ **多机场选择** — 3 韩国机场 × 6 日本机场 = 18 种组合智能对比
- 🧭 **正反向路线** — 先韩后日 vs 先日后韩自动对比选便宜
- 💰 **多平台比价** — Skyscanner / Google Flights / Kiwi / Kayak / 携程 / 飞猪 / 去哪儿 / 同程 / 美团
- ✈️ **航司官网直链** — 大韩 / 韩亚 / 济州 / ANA / JAL / 乐桃 / 春秋 / 国航等
- 🔥 **LCC 秒杀入口** — 济州/乐桃/ZIPAIR/香港快运特价日历
- 📱 **小程序二维码** — 微信扫码打开各家 OTA 小程序
- 🏨 **酒店推荐** — 分档位（经济/商务/舒适）
- 📅 **11 天行程模板** — 首尔/釜山/济州 + 东京/大阪/福冈/冲绳/札幌
- 🗺️ **地图可视化** — 每个城市的 POI 分布
- 📄 **PDF 导出** — 一键生成打印版
- 📱 **二维码分享** — URL 带所有参数
- 💱 **实时汇率换算器**
- 📅 **iCal 日历导出** — 导入手机日历
- 🎒 **交互式打包清单** — localStorage 持久化

## 🛠️ 技术栈

纯静态页面，无需后端：
- HTML + Vanilla JavaScript
- Tailwind CSS（本地化）
- Chart.js（数据可视化）
- html2pdf.js（PDF 导出）
- qrcode.js（二维码）

## 🚀 部署

EdgeOne Pages 部署配置：
- **Build Command**：留空
- **Output Directory**：`.`
- **Framework**：Static Site

## 📦 项目结构

```
.
├── index.html         # 主页
├── styles.css         # 样式
├── tailwind.js        # Tailwind 本地化
├── data.js            # 景点/酒店/POI 数据
├── planner.js         # 行程生成引擎 + AI 路线推荐
├── app.js             # UI 渲染 + 交互
├── tools.js           # 汇率/日历/打包清单
├── features.js        # PDF/二维码/回到顶部
├── config.js          # API 配置（可选）
└── api/
    └── prices.js      # Serverless Function（Kiwi Tequila 预留）
```

## 📄 License

MIT · 仅供学习参考，所有机票价格仅为历史区间估算，实际请以各平台为准。
