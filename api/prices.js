// ==================== 🔧 Vercel Serverless Function ====================
// 路径：/api/prices?from=SZX&to=ICN&date=2026-09-26
// 部署后自动可访问：https://你的域名.vercel.app/api/prices?from=SZX&to=ICN&date=2026-09-26
//
// ⭐ 2026-04 更新：Amadeus Self-Service 将于 2026-07-17 停用
//    已切换到 Kiwi Tequila API（免费、无信用卡要求、全球 800+ 航司）
//
// 启用真实 Kiwi Tequila API：
//   1. 注册 https://tequila.kiwi.com
//   2. My Applications → Add application → 选 Kiwi.com Affiliate Program → Search 产品
//   3. 运行：vercel env add KIWI_API_KEY production
//   4. 重新部署：vercel --prod --yes
//
// 没配 Key 时返回 501（前端降级跳 Skyscanner）

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const { from, to, date } = req.query;
  if (!from || !to || !date) {
    return res.status(400).json({ error: 'Missing from/to/date (IATA codes + YYYY-MM-DD)' });
  }

  const KIWI_KEY = process.env.KIWI_API_KEY;

  // 未配置 Key → 返回 501，前端降级到跳转官网
  if (!KIWI_KEY) {
    return res.status(501).json({
      error: 'API not configured',
      message: '管理员未配置 KIWI_API_KEY 环境变量',
      hint: '注册 https://tequila.kiwi.com 免费获取 Key（无需信用卡），然后 vercel env add KIWI_API_KEY production',
      fallback: {
        skyscanner: `https://www.skyscanner.net/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${date.replace(/-/g,'').slice(2)}/`,
        trip: `https://www.trip.com/flights/showfarefirst?dcity=${from}&acity=${to}&ddate=${date}`,
        kiwi: `https://www.kiwi.com/en/search/results/${from}/${to}/${date}`
      }
    });
  }

  try {
    // Kiwi Tequila 的日期格式是 DD/MM/YYYY
    const [y, m, d] = date.split('-');
    const kiwiDate = `${d}/${m}/${y}`;

    const url = `https://api.tequila.kiwi.com/v2/search?fly_from=${from}&fly_to=${to}&date_from=${kiwiDate}&date_to=${kiwiDate}&adults=1&curr=CNY&limit=5&sort=price`;

    const r = await fetch(url, {
      headers: {
        'apikey': KIWI_KEY,
        'accept': 'application/json'
      }
    });

    if (!r.ok) {
      const txt = await r.text();
      return res.status(502).json({
        error: 'Kiwi Tequila API error',
        status: r.status,
        detail: txt.slice(0, 300)
      });
    }

    const data = await r.json();

    if (!data.data || !data.data.length) {
      return res.status(200).json({
        price: null,
        message: '暂无匹配航班',
        from, to, date,
        search_id: data.search_id
      });
    }

    // 取最便宜的
    const cheapest = data.data[0];
    const firstRoute = cheapest.route?.[0] || {};

    return res.status(200).json({
      price: Math.round(cheapest.price),
      currency: 'CNY',
      flight: firstRoute.airline ? `${firstRoute.airline}${firstRoute.flight_no || ''}` : null,
      dep: firstRoute.local_departure,
      arr: firstRoute.local_arrival,
      duration: cheapest.duration?.total ? `${Math.floor(cheapest.duration.total / 3600)}h${Math.round((cheapest.duration.total % 3600) / 60)}m` : null,
      stops: (cheapest.route || []).length - 1,
      booking_url: cheapest.deep_link,
      count: data.data.length,
      updated: new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }),
      source: 'Kiwi.com Tequila API'
    });
  } catch (err) {
    return res.status(500).json({ error: err.message, stack: err.stack?.slice(0, 200) });
  }
}
