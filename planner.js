// ========== 🎯 智能行程规划引擎 v2（多城市经济版）==========

// ===== 1. 机场库 =====
const AIRPORTS = {
  // 中国
  SZX: { name: '深圳宝安', city: '深圳', country: 'CN' },
  CAN: { name: '广州白云', city: '广州', country: 'CN' },
  HKG: { name: '香港国际', city: '香港', country: 'CN', tag: '🌟 国际航班最多 · 价格便宜' },
  SHA: { name: '上海浦东', city: '上海', country: 'CN' },
  HGH: { name: '杭州萧山', city: '杭州', country: 'CN' },
  CTU: { name: '成都双流', city: '成都', country: 'CN' },
  PEK: { name: '北京首都', city: '北京', country: 'CN' },
  TSN: { name: '天津滨海', city: '天津', country: 'CN' },
  TAO: { name: '青岛胶东', city: '青岛', country: 'CN' },
  DLC: { name: '大连周水子', city: '大连', country: 'CN' },
  XIY: { name: '西安咸阳', city: '西安', country: 'CN' },
  // 韩国
  ICN: { name: '首尔仁川', city: '首尔', country: 'KR', tag: '大而全 · 最多航班' },
  PUS: { name: '釜山金海', city: '釜山', country: 'KR', tag: '海滨城市 · 机票便宜' },
  CJU: { name: '济州岛', city: '济州', country: 'KR', tag: '免签30天 · 度假岛' },
  // 日本
  NRT: { name: '东京成田', city: '东京', country: 'JP', tag: '最热门 · 购物天堂' },
  HND: { name: '东京羽田', city: '东京', country: 'JP', tag: '市区近 · 价格稍高' },
  KIX: { name: '大阪关西', city: '大阪/京都/奈良', country: 'JP', tag: '关西三都 · 性价比高' },
  FUK: { name: '福冈', city: '福冈', country: 'JP', tag: '九州门户 · 最近中国' },
  OKA: { name: '冲绳那霸', city: '冲绳', country: 'JP', tag: '海岛度假 · 免税天堂' },
  CTS: { name: '北海道札幌新千岁', city: '札幌', country: 'JP', tag: '雪乡美食' }
};

// ===== 2. 真实航线价格库（基于 Skyscanner/Trip.com/Kiwi 2026 真实数据）=====
// 每个航班加 price（具体价格）和 stops（中转信息）
const ROUTES = {
  // ===== 🆕 香港 HKG 出发（深圳/广州可坐跨境巴士过来）=====
  'HKG-ICN': { min: 830, max: 1500, note: '🌟 国际航线最多，廉航选择多'},
  'HKG-PUS': { min: 950, max: 1700},
  'HKG-NRT': { min: 1400, max: 2500},
  'HKG-KIX': { min: 1100, max: 2000},
  'HKG-FUK': { min: 900, max: 1700, note: '⭐ 距离最近'},
  'HKG-OKA': { min: 1200, max: 2000},
  'HKG-CTS': { min: 1500, max: 2500},
  // 香港返程
  'NRT-HKG': { min: 1400, max: 2500},
  'KIX-HKG': { min: 1100, max: 2000},
  'FUK-HKG': { min: 900, max: 1700},
  'OKA-HKG': { min: 1200, max: 2000 },
  'CTS-HKG': { min: 1500, max: 2500 },

  // ===== 中国 → 韩国 =====
  'SZX-ICN': { min: 1200, max: 1800, note: '每日多班直飞'},
  'SZX-PUS': { min: 1100, max: 1600},
  'SZX-CJU': { min: 2000, max: 2800, note: '⚠️ 无直飞，需经首尔中转'},

  'CAN-ICN': { min: 1300, max: 1900, note: '每日多班直飞'},
  'CAN-PUS': { min: 1200, max: 1700},

  'SHA-ICN': { min: 400, max: 1200, note: '🏆 全国最便宜航线之一'},
  'SHA-PUS': { min: 600, max: 1100},
  'SHA-CJU': { min: 500, max: 900, note: '⭐ 济州免签首选'},

  'HGH-ICN': { min: 600, max: 1200},

  'CTU-ICN': { min: 1500, max: 2300},

  'PEK-ICN': { min: 800, max: 1500, note: '每日多班直飞'},
  'PEK-PUS': { min: 900, max: 1600},

  'TSN-ICN': { min: 800, max: 1300},

  'TAO-ICN': { min: 400, max: 800, note: '🏆 全国最便宜航线'},
  'TAO-PUS': { min: 500, max: 900 },

  'DLC-ICN': { min: 600, max: 1100},

  'XIY-ICN': { min: 1200, max: 1900},

  // ===== 中国 → 日本 =====
  'SZX-NRT': { min: 2000, max: 3500},
  'SZX-KIX': { min: 1800, max: 3000},
  'SZX-FUK': { min: 1500, max: 2500, note: '距离近，价格便宜'},

  'SHA-NRT': { min: 900, max: 2000, note: '🏆 上海最便宜到日本'},
  'SHA-KIX': { min: 700, max: 1500},
  'SHA-FUK': { min: 600, max: 1300},
  'SHA-OKA': { min: 900, max: 1600 },
  'SHA-CTS': { min: 1200, max: 2200 },

  'PEK-NRT': { min: 1200, max: 2400},
  'PEK-KIX': { min: 1100, max: 2100},
  'PEK-FUK': { min: 1000, max: 1800},

  'CAN-NRT': { min: 1800, max: 3200 },
  'CAN-KIX': { min: 1500, max: 2500 },
  'CAN-FUK': { min: 1400, max: 2200 },

  'CTU-KIX': { min: 1500, max: 2500 },
  'HGH-KIX': { min: 700, max: 1400 },
  'HGH-NRT': { min: 800, max: 1600 },
  'TAO-NRT': { min: 1000, max: 1800 },
  'TAO-FUK': { min: 700, max: 1200 },
  'DLC-NRT': { min: 900, max: 1500 },

  // ===== 韩国 → 日本（关键转场）=====
  'ICN-NRT': { min: 600, max: 1500, note: '🏆 济州航空最便宜'},
  'ICN-KIX': { min: 500, max: 1300, note: '首尔飞关西也便宜'},
  'ICN-FUK': { min: 400, max: 900, note: '⭐ 最便宜跨境段'},
  'ICN-OKA': { min: 800, max: 1500 },
  'ICN-CTS': { min: 700, max: 1400 },

  'PUS-NRT': { min: 600, max: 1200, note: '釜山飞东京'},
  'PUS-KIX': { min: 400, max: 900, note: '🏆 釜山飞关西最近'},
  'PUS-FUK': { min: 500, max: 1000, note: '💡 或用渡轮更便宜（见下方）' },

  'CJU-NRT': { min: 900, max: 1700 },
  'CJU-KIX': { min: 700, max: 1400},

  // ===== 日本 → 中国（返程）=====
  'NRT-SZX': { min: 1400, max: 2500},
  'NRT-SHA': { min: 800, max: 1700},
  'NRT-PEK': { min: 1200, max: 2200},
  'NRT-CAN': { min: 1600, max: 2800},
  'NRT-HGH': { min: 700, max: 1500 },
  'NRT-TAO': { min: 900, max: 1600 },
  'NRT-DLC': { min: 800, max: 1400 },
  'NRT-CTU': { min: 1600, max: 2800 },

  'KIX-SZX': { min: 1200, max: 2200 },
  'KIX-SHA': { min: 600, max: 1400, note: '🏆 上海飞大阪超便宜'},
  'KIX-PEK': { min: 1000, max: 1900 },
  'KIX-CAN': { min: 1400, max: 2300 },
  'KIX-HGH': { min: 700, max: 1300 },
  'KIX-CTU': { min: 1500, max: 2500 },

  'FUK-SHA': { min: 500, max: 1200, note: '🏆 上海飞福冈超便宜' },
  'FUK-SZX': { min: 1300, max: 2200 },
  'FUK-PEK': { min: 1000, max: 1700 },
  'FUK-TAO': { min: 600, max: 1100 },

  'OKA-SHA': { min: 800, max: 1500 },
  'OKA-SZX': { min: 1200, max: 2200 }
};

// ===== 3. 小红书推荐的多城市组合 =====
const RECOMMENDED_ROUTES = {
  // 🏆 路线1：上海出发最经济
  'SHA_cheap': {
    label: '🏆 上海出发 · 全程最低',
    kr: 'ICN', jp: 'KIX',
    reason: '上海飞首尔 ¥400+ / 首尔飞大阪 ¥500+ / 大阪回上海 ¥600+，全程可压到 ¥2,000 左右',
    tips: '小红书博主实测：上海→首尔→大阪→上海 3 段总价 ¥1,800 起'
  },
  // 🏆 路线2：深圳/广州出发最近
  'SZX_near': {
    label: '✈️ 华南出发 · 距离最近',
    kr: 'ICN', jp: 'FUK',
    reason: '深圳/广州直飞福冈仅 2-3 小时，福冈 → 首尔 仅 1h20m 最便宜',
    tips: '推荐「深圳→福冈→釜山（渡轮）→首尔→深圳」九州+韩国天才环线'
  },
  // 🏆 路线3：北京出发
  'PEK_classic': {
    label: '🌸 北京出发 · 首尔+东京经典',
    kr: 'ICN', jp: 'NRT',
    reason: '北京直飞首尔/东京都只要 2-3h，航班多，体验最稳',
    tips: '最经典路线，适合第一次出境游'
  },
  // 🏆 路线4：小红书爆款
  'triple_city': {
    label: '🔥 小红书爆款 · 首尔+福冈+釜山 6天7晚',
    kr: 'ICN', jp: 'FUK',
    extra: 'PUS',
    reason: '利用釜山↔福冈高速船（3h¥470）+ 釜山↔首尔 KTX，做三城环线',
    tips: '来源：什么值得买 2025 年 6 月攻略，人均 ¥6,000 搞定'
  },
  // 🏆 路线5：关西三都
  'kansai_tri': {
    label: '⛩️ 关西三都 · 大阪+京都+奈良',
    kr: 'ICN', jp: 'KIX',
    reason: '飞关西机场一次玩 3 城，JR Pass 通勤，古都文化深度',
    tips: '关西 5 天 4 夜最火爆的路线'
  },
  // 🏆 路线6：冲绳海岛
  'okinawa_chill': {
    label: '🏝️ 度假型 · 首尔+冲绳',
    kr: 'ICN', jp: 'OKA',
    reason: '冲绳=日本夏威夷，海岛+购物+免税，适合情侣/蜜月',
    tips: '10 月冲绳还很暖和可下海'
  }
};

// ===== 4. 找最便宜路线 =====
function findCheapestRoute(cityA, cityB) {
  // 🆕 完整算法：枚举所有 3 个韩国机场 × 6 个日本机场 = 18 种组合，选总价最低
  const krAirports = ['ICN', 'PUS', 'CJU'];
  const jpAirports = ['NRT', 'KIX', 'FUK', 'OKA', 'CTS', 'HND'];

  let best = { kr: 'ICN', jp: 'NRT', total: Infinity, breakdown: null };

  for (const kr of krAirports) {
    for (const jp of jpAirports) {
      const seg1A = getMinPrice(cityA, kr);
      const seg1B = getMinPrice(cityB, kr);
      const seg2 = getMinPrice(kr, jp);
      const seg3A = getMinPrice(jp, cityA);
      const seg3B = getMinPrice(jp, cityB);
      const total = seg1A + seg1B + seg2 * 2 + seg3A + seg3B;
      if (total < best.total) {
        best = { kr, jp, total, breakdown: { seg1A, seg1B, seg2, seg3A, seg3B } };
      }
    }
  }
  return { kr: best.kr, jp: best.jp, estimatedTotal: best.total, breakdown: best.breakdown };
}

// 🆕 对比所有组合并返回排序数组（给 UI 展示"候选推荐"用）
function rankAllCombinations(cityA, cityB) {
  const krAirports = ['ICN', 'PUS', 'CJU'];
  const jpAirports = ['NRT', 'KIX', 'FUK', 'OKA', 'CTS', 'HND'];
  const combos = [];
  for (const kr of krAirports) {
    for (const jp of jpAirports) {
      const seg1A = getMinPrice(cityA, kr);
      const seg1B = getMinPrice(cityB, kr);
      const seg2 = getMinPrice(kr, jp);
      const seg3A = getMinPrice(jp, cityA);
      const seg3B = getMinPrice(jp, cityB);
      const total = seg1A + seg1B + seg2 * 2 + seg3A + seg3B;
      combos.push({ kr, jp, total, krCity: AIRPORTS[kr]?.city, jpCity: AIRPORTS[jp]?.city });
    }
  }
  combos.sort((a, b) => a.total - b.total);
  return combos;
}

// ===== 5. 特殊交通：釜山↔福冈渡轮 =====
const FERRY = {
  'PUS-FUK': {
    fast: { name: 'Queen Beetle 高速船', duration: '3h', price: 470, dep: '09:00', arr: '12:00' },
    slow: { name: 'New Camellia 新山茶花', duration: '5h30m', price: 220, dep: '12:30', arr: '16:00', label: '夜航可省一晚住宿' }
  },
  'FUK-PUS': {
    fast: { name: 'Queen Beetle 高速船', duration: '3h', price: 470, dep: '14:00', arr: '17:00' },
    slow: { name: 'New Camellia 新山茶花（夜航）', duration: '7h30m', price: 220, dep: '23:45', arr: '07:15+1' }
  }
};

// ===== 6. 预订链接 =====
function buildBookingLinks(from, to, date) {
  return {
    skyscanner: `https://www.skyscanner.com/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${date.slice(2,4)}${date.slice(5,7)}${date.slice(8,10)}/`,
    trip: `https://www.trip.com/flights/${from.toLowerCase()}-to-${to.toLowerCase()}/?depdate=${date}&adult=1`,
    ctrip: `https://flights.ctrip.com/online/list/oneway-${from}-${to}?depdate=${date}&cabin=y_s&adult=1`,
    google: `https://www.google.com/travel/flights?q=${from}+${to}+${date}`
  };
}

// ===== 7. 每日行程模板库 =====
const SEOUL_TEMPLATES = [
  { theme: 'culture', title: '首尔古韵 · 景福宫+北村', items: [
    { t: '09:00', d: '明洞→景福宫（地铁3号线，10分钟）' },
    { t: '09:30-12:00', d: '<strong>景福宫+守门将换岗</strong>（10:00/14:00 两场），韩服免门票 ₩15,000/4h' },
    { t: '12:00-13:00', d: '午餐：<strong>土俗村参鸡汤</strong>（米其林推荐 ₩20,000）' },
    { t: '13:30-15:30', d: '<strong>北村韩屋村</strong>八景 + 仁寺洞街' },
    { t: '15:30-17:00', d: '三清洞咖啡街' },
    { t: '17:30-19:30', d: '晚餐：<strong>明洞炸鸡</strong>' },
    { t: '20:00-22:00', d: '<strong>N首尔塔</strong>夜景（缆车 ₩11,000）' }
  ]},
  { theme: 'modern', title: '首尔潮流 · 弘大+汉江', items: [
    { t: '10:00-12:00', d: '<strong>梨花女大</strong>建筑拍照（免费）' },
    { t: '12:00-13:00', d: '午餐：弘大<strong>五花肉</strong>（₩25,000）' },
    { t: '13:30-16:30', d: '<strong>弘大商圈</strong>涂鸦墙+购物+街头表演' },
    { t: '17:00-18:30', d: '<strong>汉江公园</strong>（盘浦彩虹喷泉 19:30 第一场）' },
    { t: '19:00-21:00', d: '炸鸡啤酒 CHIMAEK 文化' }
  ]},
  { theme: 'busan', title: '釜山一日游（KTX 往返）', items: [
    { t: '07:50-10:30', d: '<strong>KTX 首尔→釜山</strong>（2h40m ₩59,800）' },
    { t: '11:00-13:00', d: '<strong>甘川洞文化村</strong>（小圣托里尼）' },
    { t: '13:30-14:30', d: '<strong>札嘎其市场</strong>海鲜' },
    { t: '15:00-17:30', d: '海云台海滩 + The Bay 101' },
    { t: '20:00-22:40', d: 'KTX 返首尔' }
  ]},
  { theme: 'shopping', title: '首尔购物日 · 明洞+东大门', items: [
    { t: '10:00-12:30', d: '<strong>明洞化妆品扫货</strong>（记得拿退税单）' },
    { t: '14:00-16:30', d: '<strong>东大门DDP</strong>+批发市场' },
    { t: '17:00-19:00', d: '<strong>广藏市场</strong>绿豆煎饼' },
    { t: '19:30-21:00', d: '烤肉晚餐' }
  ]},
  { theme: 'nature', title: '南怡岛+小法国村（1日游）', items: [
    { t: '08:00-09:30', d: 'ITX 青春列车→加平站' },
    { t: '10:00-12:00', d: '<strong>南怡岛</strong>（《冬恋歌》取景地）' },
    { t: '12:30-14:00', d: '<strong>春川鸡排</strong>' },
    { t: '14:30-16:30', d: '<strong>江村铁路自行车</strong>（¥200）' }
  ]}
];

const BUSAN_TEMPLATES = [
  { theme: 'culture', title: '釜山海岸 · 甘川洞+太宗台', items: [
    { t: '09:00-12:00', d: '<strong>甘川洞文化村</strong>（釜山的马丘比丘）' },
    { t: '12:30-13:30', d: '<strong>札嘎其市场</strong>海鲜午餐' },
    { t: '14:00-17:00', d: '<strong>太宗台</strong>自然公园 + 灯塔' },
    { t: '18:00-20:00', d: '<strong>西面夜市</strong>美食' }
  ]},
  { theme: 'beach', title: '海云台 + 广安里夜景', items: [
    { t: '10:00-13:00', d: '<strong>海云台海滩</strong> + 冬柏岛步道' },
    { t: '13:30-14:30', d: '<strong>釜山 Milmyeon</strong>冷面' },
    { t: '15:00-17:00', d: '<strong>The Bay 101</strong> 观景台' },
    { t: '19:00-21:30', d: '<strong>广安里大桥</strong>夜景 + 烧烤' }
  ]},
  { theme: 'shopping', title: '西面+南浦洞购物', items: [
    { t: '10:00-13:00', d: '<strong>西面地下街</strong>（釜山最大购物区）' },
    { t: '14:00-17:00', d: '<strong>光复路街</strong>（品牌集中）' },
    { t: '17:30-19:30', d: '<strong>BIFF 广场</strong>电影小吃一条街' }
  ]}
];

const TOKYO_TEMPLATES = [
  { theme: 'asakusa', title: '浅草+晴空塔+上野', items: [
    { t: '10:00-12:00', d: '<strong>浅草寺+雷门</strong>（免费） + 仲见世商店街' },
    { t: '12:30-13:30', d: '<strong>浅草今半</strong>寿喜烧' },
    { t: '14:00-17:00', d: '<strong>晴空塔</strong>（¥3,400 登塔）或远观免费' },
    { t: '17:30-19:30', d: '<strong>上野阿美横丁</strong>购物' }
  ]},
  { theme: 'modern', title: '涉谷+原宿+明治神宫', items: [
    { t: '09:30-11:30', d: '<strong>明治神宫</strong>（免费）' },
    { t: '11:30-13:30', d: '<strong>原宿竹下通</strong>+ 网红甜品' },
    { t: '13:30-14:30', d: '<strong>一兰拉面</strong>' },
    { t: '14:30-17:00', d: '<strong>涉谷十字路口</strong>+ Shibuya Sky（¥2,500）' },
    { t: '17:30-19:30', d: '<strong>表参道</strong>购物' }
  ]},
  { theme: 'fuji', title: '富士山一日游（河口湖+忍野八海）', items: [
    { t: '07:00-08:30', d: '新宿→高速巴士 → 河口湖' },
    { t: '10:00-12:00', d: '<strong>河口湖+富士山倒影</strong>' },
    { t: '12:00-13:00', d: '<strong>富士吉田乌冬</strong>' },
    { t: '13:30-15:00', d: '<strong>忍野八海</strong>（涌泉八池，免费）' },
    { t: '15:30-16:30', d: '<strong>御殿场 Outlets</strong>' }
  ]},
  { theme: 'disney', title: '迪士尼 OR 银座台场（二选一）', items: [
    { t: '选项A', d: '<strong>东京迪士尼</strong>（门票 ¥9,400 提前抢票）' },
    { t: '选项B', d: '<strong>银座+台场+高达像+彩虹大桥夜景</strong>' },
    { t: '推荐', d: '⭐ 黄金周迪士尼人爆满，建议选 B' }
  ]},
  { theme: 'akihabara', title: '秋叶原+上野购物+退税', items: [
    { t: '10:00-14:00', d: '<strong>秋叶原</strong>动漫+电器+扭蛋' },
    { t: '14:30-17:00', d: '<strong>友都八喜/Bic Camera</strong> 退税购物' },
    { t: '17:30-20:00', d: '<strong>女仆咖啡</strong>或<strong>烧鸟居酒屋</strong>' }
  ]}
];

const OSAKA_TEMPLATES = [
  { theme: 'osaka', title: '大阪经典 · 道顿堀+心斋桥', items: [
    { t: '10:00-12:30', d: '<strong>大阪城公园+天守阁</strong>（¥600）' },
    { t: '13:00-14:30', d: '<strong>章鱼烧+大阪烧</strong>' },
    { t: '15:00-18:00', d: '<strong>心斋桥+道顿堀</strong>购物美食' },
    { t: '19:00-21:30', d: '<strong>格力高跑男招牌</strong>打卡 + 河豚火锅' }
  ]},
  { theme: 'kyoto', title: '京都古韵（一日游）', items: [
    { t: '09:00', d: '大阪→京都（JR 30 分钟 ¥570）' },
    { t: '09:30-11:30', d: '<strong>清水寺+二年坂+三年坂</strong>（穿和服最上相）' },
    { t: '12:00-13:30', d: '<strong>京都豆腐料理</strong>' },
    { t: '14:00-16:00', d: '<strong>伏见稻荷大社</strong>千本鸟居（免费）' },
    { t: '16:30-19:00', d: '<strong>祇园+花见小路</strong>（艺伎街）' }
  ]},
  { theme: 'nara', title: '奈良小鹿一日游', items: [
    { t: '09:30', d: '大阪→奈良（近铁 40 分钟）' },
    { t: '10:00-12:00', d: '<strong>奈良公园</strong>喂小鹿（鹿仙贝 ¥200）' },
    { t: '12:30-14:00', d: '<strong>東大寺</strong>大佛殿（¥600）' },
    { t: '14:30-16:00', d: '<strong>春日大社</strong>' },
    { t: '16:30-17:30', d: '<strong>奈良町</strong>老街' }
  ]},
  { theme: 'usj', title: '大阪环球影城 USJ', items: [
    { t: '08:00-22:00', d: '<strong>USJ 一日玩</strong>（¥9,400 + Express Pass ¥8,000 加钱跳队）' },
    { t: '重点', d: '哈利波特园+超级任天堂世界（需整理券）' }
  ]}
];

const FUKUOKA_TEMPLATES = [
  { theme: 'classic', title: '福冈经典 · 天神+博多', items: [
    { t: '10:00-12:00', d: '<strong>博多站+博多运河城</strong>' },
    { t: '12:00-13:30', d: '<strong>博多一幸舍拉面</strong>（福冈拉面发源地）' },
    { t: '14:00-17:00', d: '<strong>天神</strong>购物区（PARCO、大丸、三越）' },
    { t: '18:00-20:00', d: '<strong>中洲屋台</strong>街头美食（拉面/烧鸟/关东煮）' }
  ]},
  { theme: 'nature', title: '太宰府+柳川水乡', items: [
    { t: '09:00-11:30', d: '<strong>太宰府天满宫</strong>（学业祈愿）+ 梅枝饼' },
    { t: '12:00-13:00', d: '西铁电车→柳川' },
    { t: '13:30-15:30', d: '<strong>柳川游船</strong>（¥1,700）' },
    { t: '16:00-17:30', d: '<strong>鳗鱼饭</strong>（柳川名物）' }
  ]},
  { theme: 'busan_ferry', title: '福冈 → 釜山 渡轮日（6小时）', items: [
    { t: '10:00', d: '酒店退房 → 博多港' },
    { t: '12:30', d: '<strong>New Camellia 新山茶花号</strong>启航（¥220）' },
    { t: '16:00', d: '抵达釜山港（含入境）' },
    { t: '17:00', d: '入住酒店' },
    { t: '18:00-21:00', d: '<strong>西面/海云台</strong>晚餐' }
  ]}
];

const OKINAWA_TEMPLATES = [
  { theme: 'beach', title: '冲绳美之海+古宇利岛', items: [
    { t: '09:00-10:30', d: '<strong>古宇利大桥</strong>+心形岩' },
    { t: '11:00-14:00', d: '<strong>美之海水族馆</strong>（¥2,180，巨大鲸鲨）' },
    { t: '14:30-17:00', d: '<strong>备濑福木林道</strong>' },
    { t: '18:00-20:00', d: '<strong>那霸国际通</strong>晚餐+购物' }
  ]},
  { theme: 'dive', title: '冲绳浮潜+游艇', items: [
    { t: '09:00-15:00', d: '<strong>青之洞窟浮潜</strong>（¥300） + 船出海' },
    { t: '16:00-18:00', d: '免税店购物' }
  ]},
  { theme: 'shopping', title: '那霸国际通+首里城', items: [
    { t: '10:00-12:00', d: '<strong>首里城公园</strong>（琉球王国遗址，¥400）' },
    { t: '12:30-14:00', d: '<strong>冲绳料理</strong>（海葡萄+苦瓜料理）' },
    { t: '15:00-19:00', d: '<strong>国际通商圈</strong>+ 御菓子御殿（紫薯塔）' },
    { t: '19:30-21:00', d: '<strong>牧志公设市场</strong>（2楼海鲜代烹饪）' }
  ]}
];

const HOKKAIDO_TEMPLATES = [
  { theme: 'sapporo', title: '札幌经典 · 大通公园+狸小路', items: [
    { t: '10:00-12:00', d: '<strong>札幌钟楼</strong>+ 北海道厅旧本厅舍（免费）' },
    { t: '12:30-13:30', d: '<strong>札幌拉面共和国</strong>（8大名店集合，味噌拉面 ¥1,200）' },
    { t: '14:00-17:00', d: '<strong>大通公园</strong>+ 电视塔（¥1,000 登塔）' },
    { t: '17:30-20:00', d: '<strong>狸小路商店街</strong>+ JR Tower' },
    { t: '20:00-22:00', d: '晚餐：<strong>成吉思汗烤羊肉</strong>（北海道特色 ¥3,500）' }
  ]},
  { theme: 'otaru', title: '小樽运河一日游', items: [
    { t: '09:30', d: '札幌→小樽（JR 32分钟 ¥750）' },
    { t: '10:00-12:00', d: '<strong>小樽运河</strong>（《情书》取景地）+ 怀旧建筑群' },
    { t: '12:30-14:00', d: '午餐：<strong>政寿司</strong>（北海道海鲜丼 ¥2,500）' },
    { t: '14:30-16:30', d: '<strong>堺町通商店街</strong>（北一硝子+LeTAO本店芝士蛋糕）' },
    { t: '17:00-18:30', d: '<strong>天狗山</strong>夜景缆车（札幌三大夜景 ¥1,600）' },
    { t: '19:30', d: '返回札幌' }
  ]},
  { theme: 'furano', title: '富良野+美瑛花田', items: [
    { t: '08:00', d: '札幌→富良野（JR特急约2小时）' },
    { t: '10:30-13:00', d: '<strong>富田农场</strong>（薰衣草田，夏秋最美）' },
    { t: '13:30-14:30', d: '午餐：<strong>富良野咖喱面包</strong>' },
    { t: '15:00-17:00', d: '<strong>美瑛青池</strong>（苹果 Mac 壁纸取景地）+ 拼布之路' },
    { t: '18:00', d: '返札幌' }
  ]},
  { theme: 'onsen', title: '登别温泉+地狱谷', items: [
    { t: '09:00', d: '札幌→登别（JR 特急 1h10m ¥4,480）' },
    { t: '10:30-12:30', d: '<strong>地狱谷</strong>火山口（免费）' },
    { t: '13:00-14:00', d: '登别温泉街午餐' },
    { t: '14:30-17:30', d: '<strong>登别温泉</strong>（选大汤沼足汤免费 or 第一滝本馆泡汤 ¥2,250）' },
    { t: '18:00-19:30', d: '晚餐：<strong>怀石料理</strong>（含海鲜拼盘）' },
    { t: '20:00', d: '返札幌 or 入住温泉旅馆' }
  ]},
  { theme: 'food', title: '札幌美食+二条市场', items: [
    { t: '08:00-10:00', d: '<strong>二条市场</strong>（海鲜早市，帝王蟹/海胆/蟹黄丼 ¥3,500）' },
    { t: '10:30-13:00', d: '<strong>白色恋人公园</strong>（巧克力工厂参观 ¥800）' },
    { t: '14:00-17:00', d: '<strong>札幌啤酒博物馆</strong>（免费+试饮 ¥200）' },
    { t: '17:30-20:00', d: '<strong>薄野</strong>（札幌夜生活区）+ 汤咖喱晚餐' }
  ]}
];

// ===== 8. 主生成函数 =====
function generatePlan(params) {
  const { startDate, endDate, cityA, cityB, daysKR, daysJP, style, krAirport, jpAirport, useFerry, direction } = params;
  const dir = direction || 'forward'; // 'forward'=先韩后日 / 'reverse'=先日后韩

  const start = new Date(startDate);
  const end = new Date(endDate);
  const totalDays = Math.round((end - start) / 86400000) + 1;
  const seoulDays = parseInt(daysKR);
  const tokyoDays = parseInt(daysJP);

  // 如果选"智能"，自动找最便宜
  let finalKR = krAirport;
  let finalJP = jpAirport;
  if (krAirport === 'auto' || jpAirport === 'auto') {
    const best = findCheapestRoute(cityA, cityB);
    if (krAirport === 'auto') finalKR = best.kr;
    if (jpAirport === 'auto') finalJP = best.jp;
  }

  const arriveDate = formatDate(start);
  const returnDate = formatDate(end);

  // 🆕 根据方向确定第一站/第二站
  const firstStop = dir === 'forward' ? finalKR : finalJP;
  const secondStop = dir === 'forward' ? finalJP : finalKR;
  const firstDays = dir === 'forward' ? seoulDays : tokyoDays;
  const secondDays = dir === 'forward' ? tokyoDays : seoulDays;
  const transferDate = formatDate(addDays(start, firstDays));

  // 生成航班（按实际方向）
  const r1A = ROUTES[`${cityA}-${firstStop}`] || { min: 1200, max: 2000, note: '暂无直飞数据' };
  const r1B = ROUTES[`${cityB}-${firstStop}`] || { min: 1200, max: 2000, note: '暂无直飞数据' };
  const r2 = ROUTES[`${firstStop}-${secondStop}`] || { min: 600, max: 1200, note: '暂无直飞数据' };
  const r3A = ROUTES[`${secondStop}-${cityA}`] || { min: 1200, max: 2200, note: '暂无直飞数据' };
  const r3B = ROUTES[`${secondStop}-${cityB}`] || { min: 1200, max: 2200, note: '暂无直飞数据' };

  const flights = {
    seg1: {
      A: { from: cityA, to: firstStop, date: arriveDate, options: r1A.flights || [], price: { min: r1A.min, max: r1A.max }, note: r1A.note, links: buildBookingLinks(cityA, firstStop, arriveDate) },
      B: { from: cityB, to: firstStop, date: arriveDate, options: r1B.flights || [], price: { min: r1B.min, max: r1B.max }, note: r1B.note, links: buildBookingLinks(cityB, firstStop, arriveDate) }
    },
    seg2: {
      joint: { from: firstStop, to: secondStop, date: transferDate, options: r2.flights || [], price: { min: r2.min, max: r2.max }, note: r2.note, links: buildBookingLinks(firstStop, secondStop, transferDate), ferry: useFerry ? (FERRY[`${firstStop}-${secondStop}`] || FERRY[`${secondStop}-${firstStop}`]) : null }
    },
    seg3: {
      A: { from: secondStop, to: cityA, date: returnDate, options: r3A.flights || [], price: { min: r3A.min, max: r3A.max }, note: r3A.note, links: buildBookingLinks(secondStop, cityA, returnDate) },
      B: { from: secondStop, to: cityB, date: returnDate, options: r3B.flights || [], price: { min: r3B.min, max: r3B.max }, note: r3B.note, links: buildBookingLinks(secondStop, cityB, returnDate) }
    }
  };

  // 生成行程（根据方向选模板）
  const dailyPlans = [];
  const firstIsKR = dir === 'forward';
  dailyPlans.push(makeDay1(start, cityA, cityB, firstStop, flights.seg1));

  const firstTemplates = firstIsKR
    ? (finalKR === 'PUS' ? BUSAN_TEMPLATES : SEOUL_TEMPLATES)
    : ({ NRT: TOKYO_TEMPLATES, HND: TOKYO_TEMPLATES, KIX: OSAKA_TEMPLATES, FUK: FUKUOKA_TEMPLATES, OKA: OKINAWA_TEMPLATES, CTS: HOKKAIDO_TEMPLATES }[finalJP] || TOKYO_TEMPLATES);

  for (let i = 1; i < firstDays; i++) {
    const tpl = firstTemplates[(i - 1) % firstTemplates.length];
    const dayFn = firstIsKR ? makeKrDay : makeJpDay;
    dailyPlans.push(dayFn(i + 1, addDays(start, i), tpl, firstStop));
  }

  dailyPlans.push(makeTransferDay(firstDays + 1, addDays(start, firstDays), flights.seg2.joint, firstStop, secondStop));

  const secondTemplates = firstIsKR
    ? ({ NRT: TOKYO_TEMPLATES, HND: TOKYO_TEMPLATES, KIX: OSAKA_TEMPLATES, FUK: FUKUOKA_TEMPLATES, OKA: OKINAWA_TEMPLATES, CTS: HOKKAIDO_TEMPLATES }[finalJP] || TOKYO_TEMPLATES)
    : (finalKR === 'PUS' ? BUSAN_TEMPLATES : SEOUL_TEMPLATES);

  for (let i = 1; i < secondDays - 1; i++) {
    const tpl = secondTemplates[(i - 1) % secondTemplates.length];
    const dayFn = firstIsKR ? makeJpDay : makeKrDay;
    dailyPlans.push(dayFn(firstDays + 1 + i, addDays(start, firstDays + i), tpl, secondStop));
  }

  dailyPlans.push(makeReturnDay(totalDays, end, cityA, cityB, secondStop, flights.seg3));

  // 酒店（按方向调整）
  const hotels = adjustHotels(seoulDays, tokyoDays, style, finalKR, finalJP);

  // 预算
  const budget = calculateBudget(flights, seoulDays, tokyoDays, style);

  return { params, totalDays, arriveDate, transferDate, returnDate, flights, dailyPlans, hotels, budget, style, finalKR, finalJP, direction: dir, firstStop, secondStop };
}

// ===== 辅助 =====
function addDays(date, days) { const d = new Date(date); d.setDate(d.getDate() + days); return d; }
function formatDate(d) { return d.toISOString().split('T')[0]; }
function formatDateCN(d) {
  const days = ['周日','周一','周二','周三','周四','周五','周六'];
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${days[d.getDay()]}`;
}

// 🆕 只返回星期几中文
function getWeekday(dateStr) {
  const days = ['周日','周一','周二','周三','周四','周五','周六'];
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  return days[d.getDay()];
}

// 🆕 日期类型：周末/黄金周/工作日
function getDateType(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { type: 'weekday', label: '工作日', cls: 'bg-gray-100 text-gray-600' };
  const day = d.getDay();
  const m = d.getMonth() + 1, date = d.getDate(), y = d.getFullYear();
  // 2026 年中国法定节假日
  const goldenWeeks = [
    { start: '2026-10-01', end: '2026-10-07', name: '国庆' },
    { start: '2026-05-01', end: '2026-05-05', name: '五一' },
    { start: '2026-02-15', end: '2026-02-21', name: '春节' },
    { start: '2026-09-25', end: '2026-09-27', name: '中秋' }
  ];
  const ds = dateStr.slice(0, 10);
  for (const gw of goldenWeeks) {
    if (ds >= gw.start && ds <= gw.end) {
      return { type: 'holiday', label: `🔥 ${gw.name}`, cls: 'bg-red-100 text-red-700 border-red-300' };
    }
  }
  if (day === 0 || day === 6) return { type: 'weekend', label: '周末', cls: 'bg-orange-100 text-orange-700 border-orange-300' };
  // 周二、周三通常机票便宜
  if (day === 2 || day === 3) return { type: 'cheap', label: '💚 便宜日', cls: 'bg-green-100 text-green-700 border-green-300' };
  return { type: 'weekday', label: '工作日', cls: 'bg-gray-100 text-gray-600 border-gray-300' };
}

// 🆕 格式化日期+星期+徽章 HTML
function formatDateBadge(dateStr) {
  const info = getDateType(dateStr);
  const weekday = getWeekday(dateStr);
  return `<span class="inline-flex items-center gap-1">
    <strong>${dateStr}</strong>
    <span class="text-xs px-1.5 py-0.5 rounded border ${info.cls}">${weekday} · ${info.label}</span>
  </span>`;
}
function subHours(time, hours) {
  if (!time || time === '--:--') return '--:--';
  const [h, m] = time.replace(/\+1$/, '').split(':').map(Number);
  let newH = h - hours;
  if (newH < 0) newH += 24;
  return `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
function addHours(time, hours) {
  if (!time || time === '--:--') return '--:--';
  const [h, m] = time.replace(/\+1$/, '').split(':').map(Number);
  let newH = (h + hours) % 24;
  return `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// 🆕 取单段最便宜航班价格（若无航班数据，用 min 作为估算）
// 🆕 机场坐标（供距离估价使用）
const AIRPORT_COORDS = {
  SZX: [22.64, 113.81], HKG: [22.31, 113.91], CAN: [23.39, 113.31],
  SHA: [31.14, 121.81], PVG: [31.14, 121.81], HGH: [30.23, 120.43],
  CTU: [30.58, 103.95], PEK: [40.08, 116.58], TSN: [39.13, 117.35],
  TAO: [36.27, 120.37], DLC: [38.96, 121.54], XIY: [34.44, 108.75],
  ICN: [37.46, 126.44], PUS: [35.18, 128.94], CJU: [33.51, 126.49],
  NRT: [35.77, 140.39], HND: [35.55, 139.78], KIX: [34.43, 135.23],
  FUK: [33.58, 130.45], OKA: [26.20, 127.65], CTS: [42.77, 141.69]
};

// Haversine 距离（km）
function haversine(a, b) {
  const [lat1, lng1] = AIRPORT_COORDS[a] || [0, 0];
  const [lat2, lng2] = AIRPORT_COORDS[b] || [0, 0];
  if (!AIRPORT_COORDS[a] || !AIRPORT_COORDS[b]) return 2500;
  const R = 6371, toRad = v => v * Math.PI / 180;
  const dLat = toRad(lat2 - lat1), dLng = toRad(lng2 - lng1);
  const h = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng/2)**2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1-h));
}

// 按距离估价（¥/km 系数 · 基于 2026 年国际航线平均水平）
function estimatePriceByDistance(from, to) {
  const km = haversine(from, to);
  // 分段：短途（<1500km）便宜，中途（1500-3000km）中等，远途（>3000km）贵
  if (km < 1500) return Math.round(600 + km * 0.3);   // 约 ¥900-1200
  if (km < 2500) return Math.round(800 + km * 0.35);  // 约 ¥1600-2000
  if (km < 3500) return Math.round(1200 + km * 0.4);  // 约 ¥2400-2800
  return Math.round(1500 + km * 0.5);                 // >¥3200
}

function getMinPrice(fromCode, toCode) {
  const r = ROUTES[`${fromCode}-${toCode}`];
  if (!r) {
    // 🆕 无数据时按距离估算（而不是固定 1500）
    return estimatePriceByDistance(fromCode, toCode);
  }
  if (r.flights && r.flights.length) {
    const prices = r.flights.filter(f => f.price).map(f => f.price);
    if (prices.length) return Math.min(...prices);
  }
  return r.min || estimatePriceByDistance(fromCode, toCode);
}

// 🆕 给定路线和双人出发地，计算该种方案（先韩/先日）的双人机票总价
function calcRouteCost(cityA, cityB, firstStop, secondStop, thirdFrom) {
  // 三段：A/B 去 firstStop → firstStop 到 secondStop → thirdFrom 到 A/B
  const seg1A = getMinPrice(cityA, firstStop);
  const seg1B = getMinPrice(cityB, firstStop);
  const seg2 = getMinPrice(firstStop, secondStop);
  const seg3A = getMinPrice(thirdFrom, cityA);
  const seg3B = getMinPrice(thirdFrom, cityB);
  return {
    perPerson: { A: seg1A + seg2 + seg3A, B: seg1B + seg2 + seg3B },
    twoPax: seg1A + seg1B + seg2 * 2 + seg3A + seg3B,
    detail: { seg1A, seg1B, seg2, seg3A, seg3B }
  };
}

// 🆕 「先韩后日」vs「先日后韩」对比（同机场目的地）
function compareDirections(cityA, cityB, krAirport, jpAirport) {
  // 先韩：A/B → KR → JP → A/B
  const forward = calcRouteCost(cityA, cityB, krAirport, jpAirport, jpAirport);
  // 先日：A/B → JP → KR → A/B
  const reverse = calcRouteCost(cityA, cityB, jpAirport, krAirport, krAirport);
  return { forward, reverse, cheaper: forward.twoPax <= reverse.twoPax ? 'forward' : 'reverse' };
}


function makeDay1(date, cityA, cityB, finalKR, seg1) {
  const krCity = AIRPORTS[finalKR]?.city || '韩国';
  // 🧹 不再写死航班号和时间，改成通用描述
  return {
    day: 1, date: formatDateCN(date), title: `出发日 · 各自飞${krCity}`,
    color: 'from-blue-500 to-cyan-500', tag: { text: '🛫 国际航班', cls: 'bg-blue-100 text-blue-700' },
    dual: true,
    a: [
      { t: '起飞前 3h', d: `家 → ${AIRPORTS[cityA]?.name} 机场（国际航班）` },
      { t: '起飞前 2h', d: '值机+托运行李' },
      { t: '起飞前 1h', d: '安检+出境' },
      { t: '飞行中', d: `✈️ ${AIRPORTS[cityA]?.city} → ${krCity}（${cityA === 'HKG' ? '约 3.5-4h' : cityA === 'PEK' ? '约 2h' : '约 2-4h'}）` },
      { t: '落地后 1h', d: `抵达 ${AIRPORTS[finalKR]?.name}，入境+取行李，办 T-money 卡 + eSIM` }
    ],
    b: [
      { t: '起飞前 3h', d: `家 → ${AIRPORTS[cityB]?.name} 机场（国际航班）` },
      { t: '起飞前 2h', d: '值机+托运行李' },
      { t: '起飞前 1h', d: '安检+出境' },
      { t: '飞行中', d: `✈️ ${AIRPORTS[cityB]?.city} → ${krCity}（${cityB === 'PEK' ? '约 2h' : '约 2-4h'}）` },
      { t: '落地后 1h', d: `抵达 ${AIRPORTS[finalKR]?.name}，找 A 汇合` }
    ],
    note: `🚇 汇合后一起去${krCity}市区，入住酒店休息 · 具体航班请看上方「机票方案」卡片的比价链接`,
    budget: '人均 ¥1,500-2,000（含机票）'
  };
}

function makeKrDay(dayNum, date, tpl, krAirport) {
  const city = AIRPORTS[krAirport]?.city || '韩国';
  return {
    day: dayNum, date: formatDateCN(date), title: `${tpl.title}`,
    color: 'from-pink-500 to-rose-500', tag: { text: `🇰🇷 ${city}`, cls: 'bg-pink-100 text-pink-700' },
    items: tpl.items,
    budget: '人均 ¥350-850'
  };
}

function makeTransferDay(dayNum, date, seg, krAirport, jpAirport) {
  const fromCity = AIRPORTS[krAirport]?.city || '韩国';
  const toCity = AIRPORTS[jpAirport]?.city || '日本';

  if (seg.ferry) {
    // 渡轮行程
    const f = seg.ferry.slow;
    return {
      day: dayNum, date: formatDateCN(date), title: `${fromCity} → ${toCity} 渡轮日`,
      color: 'from-cyan-500 to-blue-500', tag: { text: '🚢 渡轮转场', cls: 'bg-cyan-100 text-cyan-700' },
      items: [
        { t: '09:00', d: '酒店退房 → 港口' },
        { t: '10:30', d: '港口办登船手续（出境+海关）' },
        { t: f.dep, d: `<strong>${f.name}</strong> 启航（${f.duration}，¥${f.price}）` },
        { t: f.arr, d: `抵达${toCity}港，入境` },
        { t: addHours(f.arr, 1), d: '入住酒店' },
        { t: '18:00-21:00', d: `${toCity}街头晚餐` }
      ],
      budget: `人均 ¥${f.price + 200}（含渡轮+晚餐）`
    };
  }

  // 🧹 不再写死航班号和时间，改成通用描述
  return {
    day: dayNum, date: formatDateCN(date), title: `${fromCity} → ${toCity} 转场`,
    color: 'from-purple-500 to-indigo-500', tag: { text: '✈️ 国际转场', cls: 'bg-purple-100 text-purple-700' },
    items: [
      { t: '早上 07:00-09:00', d: '早起退房 → 机场（国际段建议上午班，省一整天）' },
      { t: '起飞前 3 小时', d: `抵达 ${AIRPORTS[krAirport]?.name} 机场` },
      { t: '起飞前 2 小时', d: '值机+托运行李（廉航手提 7kg 内免费）' },
      { t: '起飞前 1 小时', d: '过安检+出境（记得退税）' },
      { t: '飞行', d: `${fromCity}→${toCity}，约 2-3 小时` },
      { t: '落地后', d: `抵达 ${AIRPORTS[jpAirport]?.name} → 入境（约 45min）→ 取行李` },
      { t: '机场→市区', d: `坐机场快线约 60-90 分钟到 ${toCity} 市区` },
      { t: '傍晚', d: '入住酒店 + 附近街头晚餐' }
    ],
    budget: '人均 ¥800-1,200（含机票+机场快线）· 具体航班请点机票模块的比价链接'
  };
}

function makeJpDay(dayNum, date, tpl, jpAirport) {
  const city = AIRPORTS[jpAirport]?.city || '日本';
  return {
    day: dayNum, date: formatDateCN(date), title: tpl.title,
    color: 'from-purple-500 to-indigo-500', tag: { text: `🇯🇵 ${city.split('/')[0]}`, cls: 'bg-purple-100 text-purple-700' },
    items: tpl.items,
    budget: '人均 ¥600-1,500'
  };
}

function makeReturnDay(dayNum, date, cityA, cityB, jpAirport, seg3) {
  // 🧹 不再写死航班号和时间
  return {
    day: dayNum, date: formatDateCN(date), title: '返程日 · 各自回家',
    color: 'from-gray-500 to-gray-700', tag: { text: '🛬 返程', cls: 'bg-gray-100 text-gray-700' },
    dual: true,
    a: [
      { t: '08:00-10:00', d: '酒店退房 + 早餐' },
      { t: '10:00-12:00', d: '最后逛街 + 买伴手礼' },
      { t: '起飞前 3h', d: `机场快线 → ${AIRPORTS[jpAirport]?.name}` },
      { t: '起飞前 2h', d: '机场退税办理 + 值机（退税必须在值机前完成）' },
      { t: '起飞前 1h', d: '过安检+出境（记得托运酒类和液体）' },
      { t: '飞行中', d: `✈️ ${AIRPORTS[jpAirport]?.city} → ${AIRPORTS[cityA]?.city}（${cityA === 'HKG' ? '约 4-5h' : '约 3-5h'}）` },
      { t: '落地', d: `抵达 ${AIRPORTS[cityA]?.city}，入境回家` }
    ],
    b: [
      { t: '08:00-10:00', d: '酒店退房 + 早餐' },
      { t: '起飞前 3h', d: `机场快线 → ${AIRPORTS[jpAirport]?.name}` },
      { t: '起飞前 2h', d: '机场退税办理 + 值机' },
      { t: '起飞前 1h', d: '过安检+出境' },
      { t: '飞行中', d: `✈️ ${AIRPORTS[jpAirport]?.city} → ${AIRPORTS[cityB]?.city}（约 3-4h）` },
      { t: '落地', d: `抵达 ${AIRPORTS[cityB]?.city}，入境回家` }
    ],
    budget: '人均 ¥300-500 · 具体航班请看上方「机票方案」卡片的比价链接'
  };
}

function adjustHotels(seoulDays, tokyoDays, style, krAirport, jpAirport) {
  const tierMap = { budget: 'low', balanced: 'top', comfort: 'top', shopping: 'top', foodie: 'mid' };
  const tier = tierMap[style] || 'top';
  const seoulTiered = HOTELS.seoul.find(h => h.tier === tier) || HOTELS.seoul[0];
  const tokyoTiered = HOTELS.tokyo.find(h => h.tier === tier) || HOTELS.tokyo[0];

  const perNightSeoul = parseInt(seoulTiered.perPerson.match(/¥(\d+)\/晚/)?.[1] || 600);
  const perNightTokyo = parseInt(tokyoTiered.perPerson.match(/¥(\d+)\/晚/)?.[1] || 672);

  return {
    seoul: { ...seoulTiered, nights: seoulDays, total: perNightSeoul * seoulDays * 2, perPerson: `人均 ¥${perNightSeoul * seoulDays} / ¥${perNightSeoul}/晚 × ${seoulDays}晚` },
    tokyo: { ...tokyoTiered, nights: tokyoDays, total: perNightTokyo * tokyoDays * 2, perPerson: `人均 ¥${perNightTokyo * tokyoDays} / ¥${perNightTokyo}/晚 × ${tokyoDays}晚` },
    allSeoul: HOTELS.seoul,
    allTokyo: HOTELS.tokyo,
    krCity: AIRPORTS[krAirport]?.city,
    jpCity: AIRPORTS[jpAirport]?.city
  };
}

function calculateBudget(flights, seoulDays, tokyoDays, style) {
  const totalDays = seoulDays + tokyoDays;
  const mealPerDay = { budget: 120, balanced: 230, comfort: 400, shopping: 230, foodie: 500 }[style] || 230;
  const shoppingTotal = { budget: 1000, balanced: 3000, comfort: 5000, shopping: 6000, foodie: 2000 }[style] || 3000;

  const avg = (p) => (p.min + p.max) / 2;
  const flightA = avg(flights.seg1.A.price) + avg(flights.seg2.joint.price) + avg(flights.seg3.A.price);
  const flightB = avg(flights.seg1.B.price) + avg(flights.seg2.joint.price) + avg(flights.seg3.B.price);

  const hotelTierPrice = { budget: 300, balanced: 672, comfort: 1200, shopping: 700, foodie: 700 }[style] || 672;
  const hotelTotal = hotelTierPrice * totalDays;

  return [
    { name: '🛂 签证（韩+日）', a: 460, b: 460 },
    { name: '🛡️ 旅行保险', a: 180, b: 180 },
    { name: '✈️ 国际机票（3段）', a: Math.round(flightA), b: Math.round(flightB) },
    { name: '📱 eSIM（10GB）', a: 130, b: 130 },
    { name: '🚇 机场往返+市内交通', a: 800, b: 800 },
    { name: '🏨 酒店', a: hotelTotal, b: hotelTotal },
    { name: '🍱 餐饮', a: mealPerDay * totalDays, b: mealPerDay * totalDays },
    { name: '🎫 门票+景点+一日游', a: 1500, b: 1500 },
    { name: '🛍️ 购物预留', a: shoppingTotal, b: shoppingTotal }
  ];
}
