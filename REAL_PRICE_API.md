# 🔄 启用真实机票价格 API（2026 最新版）

> ⚠️ **2026-04 重要变更**：Amadeus Self-Service API 将于 **2026-07-17 停用**，本项目已切换到 **Kiwi Tequila API**（免费、无信用卡要求、数据更全）。

---

## 🎯 为什么选 Kiwi Tequila？

| 对比项 | Amadeus（已停用） | ✅ Kiwi Tequila |
|--------|-----------------|----------------|
| 2026 是否可用 | ❌ 7 月停用 | ✅ 正常运营 |
| 免费额度 | 2000/月（测试环境） | ✅ 无限制（注册联盟即可） |
| 需信用卡 | ❌ 不需要 | ❌ 不需要 |
| 数据覆盖 | 欧美为主 | ✅ 全球 800+ 航司 |
| 国内可访问 | ✅ 可以 | ✅ 可以 |
| 注册难度 | 中 | 🟢 简单 |
| 联盟返佣 | ❌ 无 | ✅ 有（用户订票你能分成） |

---

## 📋 5 分钟启用步骤

### 1. 注册 Kiwi Tequila

1. 打开 **https://tequila.kiwi.com**
2. 右上角 **Sign up**（填邮箱+密码）
3. 查收邮件并点激活链接
4. 登录

### 2. 创建 Application 拿 API Key

1. 访问 **https://tequila.kiwi.com/portal/my-applications**
2. 点 **+ Add application**
3. 选 **Kiwi.com Affiliate Program**（联盟计划）
   - 不用真的导流，只是拿 Key 也行
   - 如果将来有用户通过你的链接订票，你还能拿返佣 💰
4. **Product type** 选 **Search**（搜索 API）
5. 填应用名（随便，如 `travel-planner`）
6. 点 Create
7. 创建成功后进入 **Detail** 页面 → **复制 API Key**

### 3. 添加到 Vercel 环境变量

在终端运行：

```bash
cd /Users/sheayan/CodeBuddy/20260424160424
vercel env add KIWI_API_KEY production
# 粘贴你的 Key 后回车
# Environment 选：Production
```

或 Dashboard 手动添加：
1. https://vercel.com/dashboard → 选你的项目
2. Settings → Environment Variables
3. Add：`KIWI_API_KEY` = 你的 Key，Environment = Production

### 4. 重新部署

```bash
vercel --prod --yes
```

### 5. 测试

打开线上页面 → 任意航班卡片点 **🔄 查实时价** → 看到绿色「✅ 真实：¥XXXX · 航班号」就成功了！

---

## 🔍 手动验证 API

在浏览器直接访问：
```
https://20260424160424.vercel.app/api/prices?from=SZX&to=ICN&date=2026-09-26
```

| 返回内容 | 含义 |
|---------|------|
| `{"error":"API not configured",...}` | ⚠️ Key 未配置 |
| `{"price":1280,"flight":"KE368",...}` | ✅ 成功！ |
| `{"price":null,"message":"暂无匹配航班"}` | 📭 该日期无航班 |
| `{"error":"Kiwi Tequila API error"}` | ❌ Key 无效或额度用尽 |

---

## 🌐 其他可选方案

### Travelpayouts / Aviasales（完全无额度限制）

- 注册：https://www.travelpayouts.com/
- 特点：**真正完全免费**（纯联盟合作）
- 缺点：需要注册联盟账号，用户订票时必须带你的联盟 ID
- 文档：https://support.travelpayouts.com/hc/en-us/articles/30565016140434

如果要切换到 Travelpayouts，告诉我，我帮你改 `/api/prices.js`。

### FlightsAPI.io（基于 Google Flights 数据）

- 注册：https://www.flightsapi.io/
- 特点：数据直接来自 Google Flights，质量最高
- 缺点：**免费额度不透明**，付费起步 $49/月
- 建议：先免费注册试用，不够再切换

---

## ⚠️ 注意事项

1. **API Key 不能放前端**！只能放 Vercel 环境变量
2. **浏览器缓存**：前端自动缓存 30 分钟（`config.js` 可改）
3. **日期格式**：前端传 `2026-09-26`，后端自动转 Kiwi 的 `DD/MM/YYYY`
4. **IATA 代码**：`SZX`=深圳、`HKG`=香港、`ICN`=首尔仁川、`NRT`=东京成田、`KIX`=大阪关西

---

## 💡 没 API Key 也能用

当前默认行为：点 **🔄 查实时价** → **自动跳转 Skyscanner 真实页面**（当日价格 100% 准确），只是多点一次。

对个人用户而言，**参考价 + 一键跳官网**其实已经够用。Kiwi Tequila API 主要适合：
- 你要做**自动化价格监控**
- 你想在页面上直接显示数字（不跳转）
- 你做 B 端产品想让用户看实时数据
