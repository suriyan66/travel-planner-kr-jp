// 11 天完整行程数据
const ITINERARY = [
  {
    day: 1, date: '2026-09-26 周六', title: '出发日 · 各自飞首尔',
    color: 'from-blue-500 to-cyan-500', tag: { text: '🛫 国际航班', cls: 'bg-blue-100 text-blue-700' },
    dual: true,
    a: [
      { t: '10:30', d: '家→深圳宝安机场（地铁11号线）' },
      { t: '11:30', d: '值机+安检+出境' },
      { t: '13:14', d: '<strong>ZH633 起飞</strong>' },
      { t: '17:49', d: '抵达仁川 T1，办 Suica + eSIM' },
      { t: '19:00', d: '在 T1 餐厅吃晚餐 + 等 B' }
    ],
    b: [
      { t: '15:30', d: '家→首都机场 T2（机场快线）' },
      { t: '16:30', d: '值机+安检+出境' },
      { t: '18:30', d: '<strong>KE852 起飞</strong>' },
      { t: '21:40', d: '抵达仁川 T2 → T1 找 A' },
      { t: '22:30', d: '<strong>两人汇合 ✅</strong>' }
    ],
    note: '🚇 22:30-23:30 一起去市区：机场快线 AREX → 首尔站 → 4号线 → 明洞站（约70分钟，¥35）<br/>🏨 23:50 入住明洞酒店休息',
    budget: '人均 ¥1,500-2,000（含机票）'
  },
  {
    day: 2, date: '2026-09-27 周日', title: '首尔古韵 · 景福宫+北村',
    color: 'from-pink-500 to-rose-500', tag: { text: '🇰🇷 首尔', cls: 'bg-pink-100 text-pink-700' },
    items: [
      { t: '09:00', d: '明洞酒店出发，地铁3号线→景福宫站' },
      { t: '09:30-12:00', d: '<strong>景福宫 + 守门将换岗仪式</strong>（10:00/14:00 两场）<br/><span class="text-xs text-gray-500">🎫 ₩3,000，穿韩服免门票（韩服租 ₩15,000/4h）</span>' },
      { t: '12:00-13:00', d: '午餐：<strong>土俗村参鸡汤</strong>（米其林推荐，人均 ₩20,000）' },
      { t: '13:30-15:30', d: '<strong>北村韩屋村</strong>（八景拍照，免费）' },
      { t: '15:30-17:00', d: '<strong>三清洞</strong> 文艺街道下午茶' },
      { t: '17:30-19:30', d: '晚餐：<strong>明洞炸鸡</strong> + 街边小吃' },
      { t: '20:00-22:00', d: '<strong>N首尔塔</strong>夜景（缆车 ₩11,000，俯瞰首尔）' },
      { t: '22:30', d: '回酒店休息' }
    ],
    budget: '人均 ¥350-450'
  },
  {
    day: 3, date: '2026-09-28 周一', title: '首尔潮流 · 弘大+汉江',
    color: 'from-pink-500 to-rose-500', tag: { text: '🇰🇷 首尔', cls: 'bg-pink-100 text-pink-700' },
    items: [
      { t: '09:30', d: '明洞→<strong>梨花女大</strong>（地铁2号线，30分钟）' },
      { t: '10:00-11:30', d: '<strong>梨花女子大学</strong>建筑+拍照（免费）' },
      { t: '12:00-13:00', d: '午餐：弘大入口的<strong>烤五花肉</strong>（人均 ₩25,000）' },
      { t: '13:30-16:30', d: '<strong>弘大商圈</strong>（涂鸦墙+购物+街头表演）' },
      { t: '17:00-18:30', d: '<strong>汉江公园</strong>（盘浦大桥彩虹喷泉 19:30 第一场）' },
      { t: '19:00-21:00', d: '晚餐：汉江边<strong>炸鸡+啤酒</strong>（韩式CHIMAEK文化）' },
      { t: '21:30-22:30', d: '汉江夜景散步' },
      { t: '23:00', d: '回酒店' }
    ],
    budget: '人均 ¥350-450'
  },
  {
    day: 4, date: '2026-09-29 周二', title: '釜山一日游（KTX 高铁往返）',
    color: 'from-orange-500 to-red-500', tag: { text: '🚄 跨城', cls: 'bg-orange-100 text-orange-700' },
    items: [
      { t: '07:00', d: '早起→首尔站' },
      { t: '07:50-10:30', d: '<strong>KTX-001 首尔→釜山</strong>（2h40m，₩59,800/¥330）' },
      { t: '11:00-13:00', d: '<strong>甘川洞文化村</strong>（釜山的小圣托里尼）' },
      { t: '13:30-14:30', d: '午餐：<strong>札嘎其市场</strong>海鲜（人均 ₩40,000）' },
      { t: '15:00-17:30', d: '<strong>海云台海滩</strong> + The Bay 101 夜景' },
      { t: '18:00-19:00', d: '晚餐：海云台 <strong>米尔台海鲜锅</strong>' },
      { t: '20:00-22:40', d: '<strong>KTX-152 釜山→首尔</strong>' },
      { t: '23:30', d: '回酒店' }
    ],
    budget: '人均 ¥850（含 KTX 往返 ¥660 + 餐饮门票 ¥190）'
  },
  {
    day: 5, date: '2026-09-30 周三', title: '首尔购物日 · 明洞+东大门',
    color: 'from-pink-500 to-rose-500', tag: { text: '🇰🇷 首尔', cls: 'bg-pink-100 text-pink-700' },
    items: [
      { t: '10:00-12:30', d: '<strong>明洞商圈</strong>（化妆品扫货：悦诗风吟/伊蒂之屋/雪花秀，记得拿退税单）' },
      { t: '12:30-13:30', d: '午餐：<strong>明洞饺子</strong>（kalguksu 刀削面，人均 ₩12,000）' },
      { t: '14:00-16:30', d: '<strong>东大门设计广场（DDP）</strong>+ 东大门购物中心' },
      { t: '17:00-19:00', d: '<strong>广藏市场</strong>（韩国最大传统市场，绿豆煎饼必尝）' },
      { t: '19:30-21:00', d: '晚餐：<strong>韩式炭火烤肉</strong>（人均 ₩50,000）' },
      { t: '21:30', d: '收拾行李，准备转日本' }
    ],
    budget: '人均 ¥500-700（含购物 ¥200）'
  },
  {
    day: 6, date: '2026-10-01 周四', title: '韩日转场 · 首尔飞东京',
    color: 'from-purple-500 to-indigo-500', tag: { text: '✈️ 国际转场', cls: 'bg-purple-100 text-purple-700' },
    items: [
      { t: '05:00', d: '早起退房 → 仁川机场（机场快线 1h）' },
      { t: '06:30', d: '仁川 T1 值机（廉航需提前2小时）' },
      { t: '08:10', d: '<strong>7C1101 济州航空 起飞</strong>' },
      { t: '10:40', d: '抵达东京成田机场 T3' },
      { t: '11:30', d: '入境+取行李，办 Suica（¥2,000，含¥500押金）' },
      { t: '12:30-13:50', d: '<strong>京成 Skyliner</strong> 成田→日暮里（41分钟，¥2,520）' },
      { t: '14:30', d: '入住浅草 APA Hotel' },
      { t: '15:00-17:00', d: '<strong>浅草寺 + 雷门 + 仲见世商店街</strong>' },
      { t: '17:30-19:00', d: '晚餐：<strong>浅草今半</strong>寿喜烧（人均 ¥6,000 JPY）' },
      { t: '19:30-21:00', d: '<strong>晴空塔</strong>夜景（远观免费 / 上塔 ¥3,400）' },
      { t: '21:30', d: '回酒店休息' }
    ],
    budget: '人均 ¥800-1,000（含机票+机场快线）'
  },
  {
    day: 7, date: '2026-10-02 周五', title: '东京潮流 · 涉谷+原宿+明治神宫',
    color: 'from-purple-500 to-indigo-500', tag: { text: '🇯🇵 东京', cls: 'bg-purple-100 text-purple-700' },
    items: [
      { t: '09:00', d: '浅草站→<strong>明治神宫前站</strong>（地铁银座线→千代田线，约30分钟）' },
      { t: '09:30-11:30', d: '<strong>明治神宫</strong>（祈福+森林漫步，免费）' },
      { t: '11:30-13:30', d: '<strong>原宿竹下通</strong>（少女街+网红甜品+扫货）' },
      { t: '13:30-14:30', d: '午餐：原宿 <strong>一兰拉面</strong>（人均 ¥1,500 JPY）' },
      { t: '14:30-17:00', d: '<strong>涉谷十字路口</strong> + Shibuya Sky 观景台（¥2,500）' },
      { t: '17:30-19:30', d: '<strong>表参道</strong>购物 + 拍照' },
      { t: '20:00-21:30', d: '晚餐：涉谷 <strong>うなぎ鳗鱼饭</strong>（人均 ¥4,500）' },
      { t: '22:00', d: '回酒店' }
    ],
    budget: '人均 ¥600-800'
  },
  {
    day: 8, date: '2026-10-03 周六', title: '富士山一日游（河口湖+忍野八海）',
    color: 'from-cyan-500 to-blue-500', tag: { text: '🗻 跨城', cls: 'bg-cyan-100 text-cyan-700' },
    items: [
      { t: '07:00', d: '酒店出发→新宿站（地铁银座线→丸之内线）' },
      { t: '08:00', d: '<strong>新宿站 八重洲口</strong>取 Klook 一日游集合' },
      { t: '08:30-10:30', d: '高速大巴 → 河口湖（含车览富士山）' },
      { t: '10:30-12:00', d: '<strong>河口湖+富士山倒影</strong>拍照' },
      { t: '12:00-13:00', d: '午餐：<strong>富士吉田乌冬</strong>' },
      { t: '13:30-15:00', d: '<strong>忍野八海</strong>（富士山涌泉八池，免费）' },
      { t: '15:30-16:30', d: '<strong>御殿场 Outlets</strong>（购物 + 便宜奢侈品）' },
      { t: '17:00-19:00', d: '返回新宿' },
      { t: '19:30-21:00', d: '晚餐：新宿 <strong>思い出横丁居酒屋</strong>（人均 ¥3,000）' },
      { t: '22:00', d: '回浅草酒店' }
    ],
    budget: '人均 ¥900-1,100（一日游 ¥600 + 午晚餐购物 ¥400）'
  },
  {
    day: 9, date: '2026-10-04 周日', title: '迪士尼 OR 银座台场（二选一）',
    color: 'from-purple-500 to-indigo-500', tag: { text: '🎢 主题日', cls: 'bg-purple-100 text-purple-700' },
    items: [
      { t: '选项A 迪士尼', d: '<strong>东京迪士尼乐园 / 海洋</strong>（门票 ¥9,400 提前 2 月抢）<br/>08:00 出发→09:00 到园→营业到 21:00' },
      { t: '选项B 银座台场', d: '<strong>10:00-13:00 银座购物</strong>（GU/UNIQLO/无印良品旗舰店）<br/><strong>14:00-17:00 台场</strong>（高达像+台场海滨公园）<br/><strong>18:00-21:00 彩虹大桥夜景</strong>' },
      { t: '推荐', d: '⭐ 国庆+黄金周迪士尼人爆满，建议<strong>选 B 银座台场</strong>更舒适' }
    ],
    budget: 'A方案 ¥1,500 / B方案 ¥800-1,200'
  },
  {
    day: 10, date: '2026-10-05 周一', title: '上野秋叶原 · 退税购物日',
    color: 'from-purple-500 to-indigo-500', tag: { text: '🛍️ 购物', cls: 'bg-purple-100 text-purple-700' },
    items: [
      { t: '09:30-12:00', d: '<strong>上野公园</strong>+ 上野动物园（¥600）+ 阿美横丁逛街' },
      { t: '12:00-13:30', d: '午餐：<strong>うさぎや</strong>铜锣烧 + 阿美横丁海鲜' },
      { t: '14:00-17:00', d: '<strong>秋叶原</strong>（动漫+电器+扭蛋一条街）' },
      { t: '17:30-20:00', d: '<strong>药妆+电器集中扫货</strong>（友都八喜/Bic Camera 退税）' },
      { t: '20:00-21:30', d: '晚餐：秋叶原 <strong>女仆咖啡</strong> 或 <strong>烧鸟居酒屋</strong>' },
      { t: '22:00', d: '回酒店收拾行李 + 整理退税单' }
    ],
    budget: '人均 ¥1,500（含购物预留 ¥1,000）'
  },
  {
    day: 11, date: '2026-10-06 周二', title: '返程日 · 各自回家',
    color: 'from-gray-500 to-gray-700', tag: { text: '🛬 返程', cls: 'bg-gray-100 text-gray-700' },
    dual: true,
    a: [
      { t: '08:00-10:00', d: '酒店退房 + 早餐' },
      { t: '10:00-12:00', d: '浅草最后逛逛 + 买伴手礼' },
      { t: '13:00', d: '京成 Skyliner → 成田机场' },
      { t: '14:30', d: '机场退税办理 + 值机' },
      { t: '19:00', d: '<strong>ZH634 起飞</strong>' },
      { t: '23:30', d: '抵达深圳，回家' }
    ],
    b: [
      { t: '08:00-10:00', d: '酒店退房 + 早餐' },
      { t: '10:30', d: '京成 Skyliner → 成田机场' },
      { t: '12:00', d: '机场退税办理 + 值机' },
      { t: '15:45', d: '<strong>IJ001 起飞</strong>' },
      { t: '18:15', d: '抵达北京，回家' }
    ],
    budget: '人均 ¥300-500（含早餐+伴手礼）'
  }
];

const FLIGHTS = [
  {
    seg: 1, title: '中国 → 首尔', date: '09-26',
    cards: [
      { side: 'A 深圳', tag: 'bg-blue-600', no: 'ZH633', airline: '深圳航空', desc: '每日运行 · 直飞 · 飞行 3h35m', price: '¥1,200-1,600',
        from: { time: '13:14', code: 'SZX', name: '深圳宝安' }, to: { time: '17:49', code: 'ICN', name: '仁川 T1' },
        info: ['📌 出发日：<strong>2026-09-26（周六）</strong>', '🎒 行李：免费托运 23kg × 1 + 手提 7kg', '🍱 含餐食'],
        backup: ['• 韩亚 OZ372 深圳→仁川 19:06 起飞', '• 大韩 KE368 深圳→仁川 23:55 红眼班（最便宜）']
      },
      { side: 'B 北京', tag: 'bg-pink-600', no: 'KE852', airline: '大韩航空', desc: 'A321neo · 直飞 · 飞行 2h10m', price: '¥900-1,400',
        from: { time: '18:30', code: 'PEK', name: '首都 T2' }, to: { time: '21:40', code: 'ICN', name: '仁川 T2' },
        info: ['📌 出发日：<strong>2026-09-26（周六）</strong>', '🎒 行李：免费托运 23kg × 1 + 手提 10kg', '🍱 含餐食'],
        backup: ['• 国航 CA123 北京→仁川 09:30（早班）', '• 韩亚 OZ334 北京→仁川 13:30']
      }
    ]
  },
  {
    seg: 2, title: '首尔 → 东京', date: '10-01',
    cards: [
      { side: 'A+B 一起买', tag: 'bg-purple-600', no: '7C1101', airline: '济州航空 ⭐推荐', desc: '每日运行 · 直飞 · 飞行 2h30m', price: '单程 ¥600-900',
        from: { time: '08:10', code: 'ICN', name: '仁川 T1' }, to: { time: '10:40', code: 'NRT', name: '成田 T3' },
        info: ['📌 出发日：<strong>2026-10-01（周四）</strong>', '🎒 行李：免费手提 10kg，托运另购 ¥200/件', '⚠️ 廉航不含餐'],
        backup: ['<strong>同航司其他班次：</strong>', '• 7C1173 07:10→09:45', '• 7C1175 09:45→12:15', '<strong>备选廉航：</strong>真航空 LJ201 / 德威 TW296'],
        highlight: '💎 vs 大韩航空 ¥1,939 → 直省 ¥1,000'
      }
    ]
  },
  {
    seg: 3, title: '东京 → 中国', date: '10-06',
    cards: [
      { side: 'A 返深圳', tag: 'bg-blue-600', no: 'ZH634', airline: '深圳航空', desc: '直飞 · 飞行 4h30m', price: '¥1,400-2,000',
        from: { time: '19:00', code: 'NRT', name: '成田' }, to: { time: '23:30', code: 'SZX', name: '深圳' },
        info: ['📌 出发日：<strong>2026-10-06（周二）</strong>', '🍱 含餐食'],
        backup: []
      },
      { side: 'B 返北京', tag: 'bg-pink-600', no: 'IJ001', airline: '春秋航空日本', desc: '廉航直飞 · 飞行 3h30m', price: '¥1,290-1,800',
        from: { time: '15:45', code: 'NRT', name: '成田' }, to: { time: '18:15', code: 'PEK', name: '首都' },
        info: ['📌 出发日：<strong>2026-10-06（周二）</strong>', '⚠️ 廉航不含餐'],
        backup: ['• 国航 CA926 NRT→PEK 18:30→21:50（¥1,500+）']
      }
    ]
  }
];

const HOTELS = {
  seoul: [
    { tier: 'top', tierLabel: '⭐ 强烈推荐', tierCls: 'border-yellow-400 from-yellow-100 to-yellow-50 text-yellow-700',
      name: '九树帕那斯首尔明洞 II', nameEn: 'Nine Tree by Parnas Seoul Myeongdong II',
      rating: '⭐ 4.5/5 · Tripadvisor (1191评价)', ratingCls: 'bg-green-100 text-green-700',
      info: ['📍 明洞圣堂步行 7 分钟', '🚇 明洞站 步行 3 分钟', '🛏️ 双床房'],
      total: '¥2,400', perPerson: '人均 ¥1,200 / ¥600/晚', priceCls: 'text-pink-600' },
    { tier: 'mid', tierLabel: '💼 商务首选', tierCls: 'border-blue-400 from-blue-100 to-blue-50 text-blue-700',
      name: '九树帕那斯首尔明洞 I', nameEn: 'Nine Tree by Parnas Seoul Myeongdong I',
      rating: '商务酒店', ratingCls: 'bg-blue-100 text-blue-700',
      info: ['📍 明洞中心地段', '🚇 多线交汇', '🛏️ 双床房 / 大床房'],
      total: '¥2,800', perPerson: '人均 ¥1,400 / ¥700/晚', priceCls: 'text-blue-600' },
    { tier: 'low', tierLabel: '💰 经济选择', tierCls: 'border-green-400 from-green-100 to-green-50 text-green-700',
      name: 'K-Guesthouse 弘大', nameEn: 'K-Guesthouse Hongdae Premier',
      rating: '青年旅舍', ratingCls: 'bg-green-100 text-green-700',
      info: ['📍 弘大商圈中心', '🚇 弘大入口站', '🛏️ 双床房 / 上下铺'],
      total: '¥1,200', perPerson: '人均 ¥600 / ¥300/晚', priceCls: 'text-green-600' }
  ],
  tokyo: [
    { tier: 'top', tierLabel: '⭐ 强烈推荐', tierCls: 'border-yellow-400 from-yellow-100 to-yellow-50 text-yellow-700',
      name: 'APA Hotel 浅草站前', nameEn: 'APA Hotel Asakusa Ekimae',
      rating: '连锁性价比', ratingCls: 'bg-yellow-100 text-yellow-700',
      info: ['📍 浅草站旁，浅草寺步行可达', '🚇 都营浅草线（直达成田）', '🛏️ 双床房 / 双人房'],
      total: '¥3,360', perPerson: '人均 ¥1,680 / ¥672/晚', priceCls: 'text-pink-600' },
    { tier: 'mid', tierLabel: '📍 位置优越', tierCls: 'border-blue-400 from-blue-100 to-blue-50 text-blue-700',
      name: 'APA Hotel 浅草藏前', nameEn: 'APA Hotel Asakusa Kuramae',
      rating: '距晴空塔近', ratingCls: 'bg-blue-100 text-blue-700',
      info: ['📍 距晴空塔 5 分钟车程', '🚇 雷门步行可达', '🛏️ 双床房'],
      total: '¥3,200', perPerson: '人均 ¥1,600 / ¥640/晚', priceCls: 'text-blue-600' },
    { tier: 'low', tierLabel: '💰 经济选择', tierCls: 'border-green-400 from-green-100 to-green-50 text-green-700',
      name: 'APA Hotel 上野站前', nameEn: 'APA Hotel Ueno Ekimae',
      rating: '含早+免费WiFi', ratingCls: 'bg-green-100 text-green-700',
      info: ['📍 松坂屋上野店步行 7 分钟', '🚇 上野站直达机场', '🛏️ 双床房'],
      total: '¥3,000', perPerson: '人均 ¥1,500 / ¥600/晚', priceCls: 'text-green-600' }
  ]
};

const BUDGET_BREAKDOWN = [
  { name: '🛂 签证（韩+日）', a: 460, b: 460 },
  { name: '🛡️ 旅行保险', a: 180, b: 180 },
  { name: '✈️ 国际机票（3段）', a: 4000, b: 3500 },
  { name: '📱 eSIM（10GB）', a: 130, b: 130 },
  { name: '🚇 机场往返+市内交通', a: 800, b: 800 },
  { name: '🏨 酒店（首尔4晚+东京5晚）', a: 2880, b: 2880 },
  { name: '🍱 餐饮（11天）', a: 2500, b: 2500 },
  { name: '🎫 门票+景点+一日游', a: 1500, b: 1500 },
  { name: '🛍️ 购物预留', a: 3000, b: 3000 }
];

const CHECKLIST = {
  now: ['打开 Skyscanner 设置 3 段价格提醒', '检查护照有效期 ≥ 2027 年 4 月', '与朋友确认日期+预算', '加入 Klook / KKday 关注大促'],
  may: ['递签韩国（5月初通过 KVAC）', '韩签出签后 5 月下递签日本', '关注航司促销（大韩/韩亚/国航）'],
  june: ['🎯 抢机票（6月初是黄金窗口）', '订首尔+东京酒店（选可取消）', '富士山一日游 Klook 预约', '迪士尼如要去现在抢门票'],
  august: ['购买美亚境外保险（¥180/人）', '换部分韩元日元现金', '下载必备 APP（Naver Map / Papago / 乗換案内）', '激活 Airalo eSIM 备用'],
  before: ['打印所有预订单 + 邮件备份', '在线值机', 'Visit Japan Web 在线申报', '行李分装 + 转换插头']
};

// 🆕 地图 POI 数据（首尔/东京主要景点）
const MAPS = {
  seoul: {
    center: '37.5665,126.9780',
    zoom: 12,
    title: '🇰🇷 首尔 4 天行程地图',
    subtitle: '8 个核心景点分布',
    // Google Maps 路线URL（可直接打开导航）
    routeUrl: 'https://www.google.com/maps/dir/景福宫/北村韩屋村/明洞/N首尔塔/弘大/东大门设计广场/梨花女子大学/汉江公园盘浦',
    // 地图嵌入URL（使用OpenStreetMap，无需Key，公益免费）
    embedUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=126.9,37.5,127.08,37.62&layer=mapnik&marker=37.5665,126.9780',
    pois: [
      { n: 1, name: '景福宫', en: 'Gyeongbokgung', day: 'Day 2', lat: 37.5796, lng: 126.9770, tag: '🏛️ 古宫' },
      { n: 2, name: '北村韩屋村', en: 'Bukchon Hanok', day: 'Day 2', lat: 37.5826, lng: 126.9831, tag: '📸 拍照' },
      { n: 3, name: '明洞', en: 'Myeongdong', day: 'Day 2/5', lat: 37.5636, lng: 126.9826, tag: '🛍️ 购物' },
      { n: 4, name: 'N首尔塔', en: 'N Seoul Tower', day: 'Day 2', lat: 37.5512, lng: 126.9882, tag: '🌃 夜景' },
      { n: 5, name: '弘大商圈', en: 'Hongdae', day: 'Day 3', lat: 37.5563, lng: 126.9240, tag: '🎸 潮流' },
      { n: 6, name: '梨花女子大学', en: 'Ewha Womans Univ', day: 'Day 3', lat: 37.5624, lng: 126.9466, tag: '🏫 校园' },
      { n: 7, name: '盘浦大桥彩虹喷泉', en: 'Banpo Bridge', day: 'Day 3', lat: 37.5109, lng: 126.9963, tag: '🌈 喷泉' },
      { n: 8, name: '东大门DDP', en: 'Dongdaemun DDP', day: 'Day 5', lat: 37.5665, lng: 127.0092, tag: '🛍️ 购物' }
    ]
  },
  tokyo: {
    center: '35.6762,139.6503',
    zoom: 11,
    title: '🇯🇵 东京 5 天行程地图',
    subtitle: '10 个核心景点分布',
    routeUrl: 'https://www.google.com/maps/dir/浅草寺/东京晴空塔/明治神宫/涩谷十字路口/原宿竹下通/台场/银座/上野公园/秋叶原',
    embedUrl: 'https://www.openstreetmap.org/export/embed.html?bbox=139.55,35.62,139.85,35.75&layer=mapnik&marker=35.6762,139.6503',
    pois: [
      { n: 1, name: '浅草寺·雷门', en: 'Asakusa Sensoji', day: 'Day 6', lat: 35.7148, lng: 139.7967, tag: '🏯 古寺' },
      { n: 2, name: '东京晴空塔', en: 'Tokyo Skytree', day: 'Day 6', lat: 35.7101, lng: 139.8107, tag: '🌃 夜景' },
      { n: 3, name: '明治神宫', en: 'Meiji Shrine', day: 'Day 7', lat: 35.6764, lng: 139.6993, tag: '⛩️ 神社' },
      { n: 4, name: '涩谷十字路口', en: 'Shibuya Crossing', day: 'Day 7', lat: 35.6595, lng: 139.7004, tag: '🚶 地标' },
      { n: 5, name: '原宿竹下通', en: 'Takeshita Street', day: 'Day 7', lat: 35.6713, lng: 139.7039, tag: '👗 少女' },
      { n: 6, name: '新宿站（富士山出发点）', en: 'Shinjuku', day: 'Day 8', lat: 35.6896, lng: 139.7006, tag: '🚌 枢纽' },
      { n: 7, name: '银座', en: 'Ginza', day: 'Day 9', lat: 35.6717, lng: 139.7650, tag: '💎 高端' },
      { n: 8, name: '台场', en: 'Odaiba', day: 'Day 9', lat: 35.6254, lng: 139.7754, tag: '🤖 高达' },
      { n: 9, name: '上野公园', en: 'Ueno Park', day: 'Day 10', lat: 35.7147, lng: 139.7740, tag: '🌳 公园' },
      { n: 10, name: '秋叶原', en: 'Akihabara', day: 'Day 10', lat: 35.7022, lng: 139.7745, tag: '🎮 动漫' }
    ]
  }
};
