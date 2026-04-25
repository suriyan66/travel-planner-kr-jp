// ==================== 🔧 配置文件 ====================
// 用于控制是否启用真实机票价格 API
//
// ⭐ 2026-04 更新：Amadeus Self-Service 将于 2026-07-17 停用
//    已切换到 Kiwi Tequila API（免费、无信用卡要求）
//
// 👉 注册：https://tequila.kiwi.com
// 👉 流程：Sign up → My Applications → Add application
//          → Kiwi.com Affiliate Program → Search 产品 → 复制 API Key
// 👉 启用：vercel env add KIWI_API_KEY production
//          vercel --prod --yes
//
// 不填也可以正常用：将显示 "参考价" + 「🔗 查实时价」按钮（跳转官网看真价）

const API_CONFIG = {
  // 是否启用真实 API（后端检测环境变量是否存在）
  enabled: false,

  // 数据源
  provider: 'kiwi-tequila',

  // 后端 API 路由（Vercel Serverless Function）
  endpoint: '/api/prices',

  // 缓存：同一请求 30 分钟内不重复调
  cacheMinutes: 30,

  // 失败时的降级：显示参考价 + 官网深链
  fallback: 'reference'
};

// 🆕 前端调用真实价格（用户点"🔄 查实时价"按钮时触发）
async function fetchRealPrice(from, to, date) {
  const cacheKey = `price_${from}_${to}_${date}`;
  const cached = sessionStorage.getItem(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      const ageMin = (Date.now() - parsed.ts) / 60000;
      if (ageMin < API_CONFIG.cacheMinutes) return parsed.data;
    } catch (e) {}
  }

  try {
    const res = await fetch(`${API_CONFIG.endpoint}?from=${from}&to=${to}&date=${date}`);
    if (!res.ok) throw new Error('API 请求失败 ' + res.status);
    const data = await res.json();
    sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data }));
    return data;
  } catch (err) {
    console.warn('真实价格 API 调用失败，使用参考价：', err.message);
    return null;
  }
}

// 🆕 给航班卡片加"查实时价"按钮
function attachRealPriceButton(cardEl, from, to, date) {
  if (!cardEl) return;
  const btn = document.createElement('button');
  btn.className = 'bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs font-bold px-3 py-1 rounded-full hover:shadow-lg transition-all ml-2';
  btn.innerHTML = '🔄 查实时价';
  btn.onclick = async () => {
    btn.disabled = true;
    btn.innerHTML = '<span class="inline-block animate-spin">⏳</span> 查询中...';
    const data = await fetchRealPrice(from, to, date);
    if (data && data.price) {
      btn.className = 'bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full ml-2';
      btn.innerHTML = `✅ 实时：¥${data.price} · ${data.updated || '刚刚'}`;
      btn.disabled = true;
    } else {
      btn.className = 'bg-yellow-100 text-yellow-700 text-xs font-bold px-3 py-1 rounded-full ml-2 cursor-pointer';
      btn.innerHTML = '⚠️ 未配置 API · 点官网看实时价 →';
      btn.onclick = () => window.open(`https://www.skyscanner.net/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${date.replace(/-/g,'').slice(2)}/`, '_blank');
      btn.disabled = false;
    }
  };
  cardEl.appendChild(btn);
}
