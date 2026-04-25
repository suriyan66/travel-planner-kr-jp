// ========== 全局状态 ==========
let CURRENT_PLAN = null;
let DATE_MODE = 'flex'; // 'flex'=浮动窗口 / 'fixed'=固定日期

// ========== 初始化日期选择器默认值 ==========
function initDateInputs() {
  // 🆕 优先从 URL 参数读取（用于分享）
  const url = new URLSearchParams(window.location.search);
  const startDate = url.get('start') || '2026-09-26';
  const endDate = url.get('end') || '2026-10-06';

  document.getElementById('startDate').value = startDate;
  document.getElementById('endDate').value = endDate;

  if (url.get('cityA')) document.getElementById('cityA').value = url.get('cityA');
  if (url.get('cityB')) document.getElementById('cityB').value = url.get('cityB');
  if (url.get('kr')) document.getElementById('krAirport').value = url.get('kr');
  if (url.get('jp')) document.getElementById('jpAirport').value = url.get('jp');
  if (url.get('dir')) {
    const dirSel = document.getElementById('direction');
    if (dirSel) dirSel.value = url.get('dir');
  }
  if (url.get('style')) document.getElementById('style').value = url.get('style');
  if (url.get('mode')) {
    DATE_MODE = url.get('mode');
    document.querySelectorAll('input[name="dateMode"]').forEach(r => r.checked = (r.value === DATE_MODE));
  }

  // 计算默认总天数
  if (url.get('total')) {
    document.getElementById('totalDaysInput').value = url.get('total');
  } else {
    const s = new Date(startDate);
    const e = new Date(endDate);
    const total = Math.round((e - s) / 86400000) + 1;
    document.getElementById('totalDaysInput').value = total;
  }

  // 韩日比例
  if (url.get('krNights')) {
    document.getElementById('krNightsSlider').value = url.get('krNights');
  }
  if (url.get('ferry') === '1') document.getElementById('useFerry').checked = true;

  applyDateMode();
  syncFromSlider();
}

// 🆕 切换日期模式（浮动窗口 / 固定日期）
function applyDateMode() {
  const mode = document.querySelector('input[name="dateMode"]:checked')?.value || 'flex';
  DATE_MODE = mode;
  document.querySelectorAll('.dateMode-flex').forEach(el => el.classList.toggle('hidden', mode !== 'flex'));
  document.querySelectorAll('.dateMode-fixed').forEach(el => el.classList.toggle('hidden', mode !== 'fixed'));
  // 浮动模式下：禁用总天数输入（因为窗口决定了上下限）→ 改为提示
  const hint = document.getElementById('totalDaysHint');
  if (hint) {
    if (mode === 'flex') {
      hint.innerHTML = `🎯 <strong class="text-green-600">浮动窗口</strong>：<span id="totalDaysVal">${document.getElementById('totalDaysInput').value}</span>天`;
    } else {
      hint.innerHTML = `📌 <strong class="text-purple-600">固定</strong>：<span id="totalDaysVal">${document.getElementById('totalDaysInput').value}</span>天`;
    }
  }
}

// 🆕 滑块联动：拖滑块 → 自动更新韩日天数 + 总天数
function syncFromSlider() {
  const slider = document.getElementById('krNightsSlider');
  const total = parseInt(document.getElementById('totalDaysInput').value) || 11;
  const kr = parseInt(slider.value);
  const jp = total - kr;

  // 限制日本不少于 2 晚
  const finalJP = Math.max(2, jp);
  const finalKR = total - finalJP;

  document.getElementById('krNightsLabel').textContent = finalKR;
  document.getElementById('jpNightsLabel').textContent = finalJP;
  document.getElementById('daysKR').value = finalKR;
  document.getElementById('daysJP').value = finalJP;
}

// 🆕 自动同步逻辑（重写）
function setupAutoSync() {
  const startDate = document.getElementById('startDate');
  const endDate = document.getElementById('endDate');
  const slider = document.getElementById('krNightsSlider');
  const totalInput = document.getElementById('totalDaysInput');

  // 滑块拖动 → 同步标签
  slider.addEventListener('input', syncFromSlider);

  // 总天数变化 → 重新算最大滑块值
  totalInput.addEventListener('input', () => {
    const total = parseInt(totalInput.value) || 11;
    slider.max = Math.max(2, total - 2);
    if (parseInt(slider.value) > parseInt(slider.max)) slider.value = slider.max;
    if (parseInt(slider.value) < 2) slider.value = 2;
    syncFromSlider();

    // 固定模式：自动更新返程日
    if (DATE_MODE === 'fixed') {
      const start = new Date(startDate.value);
      if (!isNaN(start.getTime())) {
        const newEnd = new Date(start);
        newEnd.setDate(newEnd.getDate() + total - 1);
        endDate.value = newEnd.toISOString().split('T')[0];
      }
    }
    applyDateMode();
  });

  // 日期模式切换
  document.querySelectorAll('input[name="dateMode"]').forEach(r => {
    r.addEventListener('change', applyDateMode);
  });

  // 改出发日 → 固定模式时自动调返程日
  startDate.addEventListener('change', () => {
    if (DATE_MODE !== 'fixed') return;
    const start = new Date(startDate.value);
    const total = parseInt(totalInput.value) || 11;
    if (!isNaN(start.getTime())) {
      const newEnd = new Date(start);
      newEnd.setDate(newEnd.getDate() + total - 1);
      endDate.value = newEnd.toISOString().split('T')[0];
    }
  });

  // 改返程日 → 固定模式时自动改总天数
  endDate.addEventListener('change', () => {
    if (DATE_MODE !== 'fixed') return;
    const start = new Date(startDate.value);
    const end = new Date(endDate.value);
    if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end > start) {
      const newTotal = Math.round((end - start) / 86400000) + 1;
      totalInput.value = newTotal;
      slider.max = Math.max(2, newTotal - 2);
      syncFromSlider();
      applyDateMode();
    }
  });

  syncFromSlider();
  applyDateMode();
}

function updateTotalHint() {
  applyDateMode();
}

// ========== 渲染函数 ==========
// 🆕 识别景点名 → 自动注入 Klook/KKday 搜索链接
function injectTicketLinks(text) {
  // 关键景点 → Klook 深链
  const ATTRACTIONS = {
    '美之海水族馆': 'https://www.klook.com/zh-CN/search/result/?keyword=美之海水族馆',
    '晴空塔': 'https://www.klook.com/zh-CN/search/result/?keyword=东京晴空塔',
    'N首尔塔': 'https://www.klook.com/zh-CN/search/result/?keyword=N首尔塔',
    '景福宫': 'https://www.klook.com/zh-CN/search/result/?keyword=景福宫韩服',
    '东京迪士尼': 'https://www.klook.com/zh-CN/search/result/?keyword=东京迪士尼',
    '迪士尼': 'https://www.klook.com/zh-CN/search/result/?keyword=东京迪士尼',
    '富士山': 'https://www.klook.com/zh-CN/search/result/?keyword=富士山一日游',
    '河口湖': 'https://www.klook.com/zh-CN/search/result/?keyword=河口湖一日游',
    'USJ': 'https://www.klook.com/zh-CN/search/result/?keyword=大阪环球影城',
    '环球影城': 'https://www.klook.com/zh-CN/search/result/?keyword=大阪环球影城',
    '白色恋人': 'https://www.klook.com/zh-CN/search/result/?keyword=白色恋人公园',
    '青之洞窟': 'https://www.klook.com/zh-CN/search/result/?keyword=冲绳青之洞窟',
    'Shibuya Sky': 'https://www.klook.com/zh-CN/search/result/?keyword=Shibuya+Sky',
    '伏见稻荷': 'https://www.klook.com/zh-CN/search/result/?keyword=伏见稻荷',
    '清水寺': 'https://www.klook.com/zh-CN/search/result/?keyword=京都清水寺',
    '甘川洞文化村': 'https://www.klook.com/zh-CN/search/result/?keyword=甘川洞',
    '南怡岛': 'https://www.klook.com/zh-CN/search/result/?keyword=南怡岛',
    '江村铁路': 'https://www.klook.com/zh-CN/search/result/?keyword=江村铁路自行车',
    '柳川': 'https://www.klook.com/zh-CN/search/result/?keyword=柳川游船',
    'New Camellia': 'https://www.klook.com/zh-CN/activity/92564',
    'Queen Beetle': 'https://www.kkday.com/zh-my/product/147657',
    'KTX': 'https://www.klook.com/zh-CN/search/result/?keyword=韩国KTX',
    'Suica': 'https://www.klook.com/zh-CN/search/result/?keyword=Suica'
  };
  let result = text;
  for (const [name, url] of Object.entries(ATTRACTIONS)) {
    // 避免重复替换已经是链接的部分
    const regex = new RegExp(`(?<!href="[^"]*)(${name})(?![^<]*<\\/a>)`, 'g');
    if (result.includes(name) && !result.includes(`href="${url}"`)) {
      result = result.replace(name, `<a href="${url}" target="_blank" class="ticket-link">${name}🎟️</a>`);
      break; // 每条只替换一个避免复杂嵌套
    }
  }
  return result;
}

function renderTimeline(items, color) {
  return items.map(i => `
    <li class="timeline-item">
      <div class="timeline-dot-sm" style="background:${color || '#667eea'}"></div>
      <div class="timeline-time">${i.t}</div>
      <div class="text-sm">${injectTicketLinks(i.d)}</div>
    </li>`).join('');
}

function renderMapSection(city, key) {
  const waypoints = city.pois.map(p => encodeURIComponent(p.name)).join('/');
  const gmapsUrl = `https://www.google.com/maps/dir/${waypoints}`;
  return `
    <div class="bg-white rounded-3xl shadow-xl overflow-hidden">
      <div class="bg-gradient-to-r from-indigo-500 to-purple-600 text-white p-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 class="text-2xl font-bold">${city.title}</h3>
          <p class="text-sm opacity-90">${city.subtitle}</p>
        </div>
        <a href="${gmapsUrl}" target="_blank" class="bg-white text-indigo-600 px-4 py-2 rounded-full text-sm font-bold hover:bg-yellow-300 transition flex items-center gap-2">
          🗺️ Google Maps 打开全部路线
        </a>
      </div>
      <div class="grid md:grid-cols-2 gap-0">
        <div class="map-card rounded-none shadow-none">
          <iframe src="${city.embedUrl}" width="100%" height="500" loading="lazy"></iframe>
          <div class="bg-gray-50 p-3 text-xs text-gray-500 text-center">📍 OpenStreetMap · 点击景点跳转 Google Maps</div>
        </div>
        <div class="p-5">
          <div class="flex items-center justify-between mb-3">
            <h4 class="font-bold">📍 景点清单</h4>
            <span class="text-xs text-gray-500">共 ${city.pois.length} 处</span>
          </div>
          <div class="poi-list space-y-1">
            ${city.pois.map(p => `
              <a href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}" target="_blank" class="poi-item">
                <div class="poi-badge">${p.n}</div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-baseline gap-2">
                    <span class="font-bold">${p.name}</span>
                    <span class="text-xs text-gray-500">${p.tag}</span>
                  </div>
                  <div class="text-xs text-gray-500">${p.en} · ${p.day}</div>
                </div>
                <div class="text-gray-400 text-sm">→</div>
              </a>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
}

// 🆕 渲染单张航班卡（含价格 + 中转 + 时间轴展开）
function renderFlightOption(opt, links, segIdx, sideKey, fromCode, toCode) {
  const labelBadge = opt.label ? `<span class="bg-yellow-400 text-gray-900 px-2 py-0.5 rounded text-xs font-bold ml-1">${opt.label}</span>` : '';
  const isTransfer = opt.stops === 'transfer';
  const transferBadge = isTransfer
    ? `<span class="bg-orange-100 text-orange-700 px-2 py-0.5 rounded text-xs font-bold ml-1">🔄 中转 ${opt.stopName || opt.stopAt}</span>`
    : `<span class="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold ml-1">✈️ 直飞</span>`;

  const optId = `opt-${segIdx}-${sideKey}-${opt.no.replace(/[^A-Za-z0-9]/g,'')}`;
  const priceDisplay = opt.price
    ? `<div class="text-2xl font-black text-pink-600">¥${opt.price}</div>`
    : `<div class="text-base font-bold text-gray-500">价格查询中</div>`;

  return `
    <div class="bg-white rounded-xl border border-gray-200 mb-2 overflow-hidden">
      <div class="p-4 flex items-center justify-between gap-3 flex-wrap">
        <div class="flex-1 min-w-0">
          <div class="flex items-center flex-wrap gap-1 mb-1">
            <span class="font-bold text-base">${opt.no}</span>
            <span class="text-sm text-gray-600">· ${opt.airline}</span>
            ${transferBadge}
            ${labelBadge}
          </div>
          <div class="text-xs text-gray-500 mt-1">⏱️ 总时长 ${opt.duration}${isTransfer && opt.stopTime ? ` · 含中转 ${opt.stopTime}` : ''}</div>
          <div class="flex items-center gap-3 mt-2">
            <div class="text-center">
              <div class="text-xl font-bold">${opt.dep}</div>
              <div class="text-xs text-gray-500">${fromCode}</div>
            </div>
            <div class="flex-1 relative h-6 min-w-16">
              <div class="absolute top-1/2 left-0 right-0 border-t-2 border-dashed border-gray-300"></div>
              ${isTransfer ? `<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full text-xs font-bold whitespace-nowrap">↓ ${opt.stopAt}</div>` : `<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-1">✈️</div>`}
            </div>
            <div class="text-center">
              <div class="text-xl font-bold">${opt.arr}</div>
              <div class="text-xs text-gray-500">${toCode}</div>
            </div>
          </div>
        </div>
        <div class="text-right">
          ${priceDisplay}
          <div class="text-xs text-gray-500 mb-2">人均含税</div>
          <button onclick="toggleTimeline('${optId}')" class="bg-purple-500 hover:bg-purple-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            🕐 选这班 · 看时间轴
          </button>
        </div>
      </div>

      <!-- 🆕 选定该航班后展开的详细时间轴 -->
      <div id="${optId}" class="hidden border-t border-gray-200 p-4 bg-gradient-to-br from-purple-50 to-pink-50">
        ${renderFlightTimeline(opt, fromCode, toCode)}

        <div class="mt-3 text-xs font-bold text-gray-700">📎 选这班？立即比价 / 预订：</div>
        <div class="flex flex-wrap gap-2 mt-2">
          <a href="${links.skyscanner}" target="_blank" class="book-btn book-btn-sky">🛫 Skyscanner</a>
          <a href="${links.trip}" target="_blank" class="book-btn book-btn-trip">✈️ Trip.com</a>
          <a href="${links.ctrip}" target="_blank" class="book-btn book-btn-ctrip">🏢 携程</a>
          <a href="${links.google}" target="_blank" class="book-btn book-btn-google">🔍 Google</a>
        </div>
      </div>
    </div>`;
}

// 🆕 渲染单个航班的精确时间轴
function renderFlightTimeline(opt, fromCode, toCode) {
  const fromAP = AIRPORTS[fromCode] || { name: fromCode, city: fromCode };
  const toAP = AIRPORTS[toCode] || { name: toCode, city: toCode };
  const isTransfer = opt.stops === 'transfer';
  const dep = opt.dep;
  const arr = opt.arr;

  // 推荐到机场时间
  const arrAirportTime = subHours(dep, 3);
  const checkInTime = subHours(dep, 2);
  const securityTime = subHours(dep, 1, 30);

  // 香港特殊：从深圳过关
  const fromHongKong = fromCode === 'HKG';
  const hkPrefix = fromHongKong ? `
    <div class="timeline-item">
      <div class="timeline-dot-sm" style="background:#f43f5e"></div>
      <div class="timeline-time">${subHours(dep, 5)}</div>
      <div class="text-sm">
        🚌 <strong>深圳出发</strong>：深圳湾口岸 / 福田口岸坐<strong>跨境直通巴士</strong>到香港机场
        <div class="text-xs text-gray-500 mt-0.5">车程约 50-90 分钟，¥120-180/人，建议提前 30 分钟到口岸</div>
      </div>
    </div>` : '';

  return `
    <div class="text-xs font-bold text-purple-700 mb-2">🕐 全程时间轴（含到机场+候机+飞行${isTransfer ? '+中转' : ''}）</div>
    <ul class="space-y-0">
      ${hkPrefix}
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#3b82f6"></div>
        <div class="timeline-time">${arrAirportTime}</div>
        <div class="text-sm">
          🏠 <strong>家→${fromAP.name} 机场</strong>
          <div class="text-xs text-gray-500 mt-0.5">国际航班建议提前 3 小时到机场</div>
        </div>
      </div>
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#3b82f6"></div>
        <div class="timeline-time">${checkInTime}</div>
        <div class="text-sm">📋 值机 + 托运行李（廉航 ≤ 7kg 手提）</div>
      </div>
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#3b82f6"></div>
        <div class="timeline-time">${securityTime}</div>
        <div class="text-sm">🛂 安检 + 出境（出境章+指纹）</div>
      </div>
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#10b981"></div>
        <div class="timeline-time">${dep}</div>
        <div class="text-sm">
          🛫 <strong>${opt.no} 起飞</strong>（${fromAP.name}）
        </div>
      </div>
      ${isTransfer ? `
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#f97316"></div>
        <div class="timeline-time">中转</div>
        <div class="text-sm">
          🔄 <strong>${opt.stopName || opt.stopAt + ' 中转'}</strong>
          <div class="text-xs text-gray-500 mt-0.5">中转停留 ${opt.stopTime}，需重新过安检</div>
        </div>
      </div>` : ''}
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#10b981"></div>
        <div class="timeline-time">${arr}</div>
        <div class="text-sm">
          🛬 <strong>抵达 ${toAP.name}</strong>${arr.includes('+1') ? '<span class="text-orange-600 font-bold">（次日）</span>' : ''}
        </div>
      </div>
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#8b5cf6"></div>
        <div class="timeline-time">${addHours(arr.replace('+1',''), 1)}</div>
        <div class="text-sm">
          🛂 入境 + 取行李 + 兑换交通卡（约 60 分钟）
        </div>
      </div>
      <div class="timeline-item">
        <div class="timeline-dot-sm" style="background:#8b5cf6"></div>
        <div class="timeline-time">${addHours(arr.replace('+1',''), 2)}</div>
        <div class="text-sm">
          🚇 机场快线进 <strong>${toAP.city}</strong> 市区（约 60-90 分钟）
        </div>
      </div>
    </ul>`;
}

// 减小时（支持小数小时）
function subHours(time, hours, minus = 0) {
  if (!time || time === '--:--') return '--:--';
  const cleaned = time.replace(/\+1$/, '');
  const [h, m] = cleaned.split(':').map(Number);
  let totalMin = h * 60 + m - hours * 60 - minus;
  while (totalMin < 0) totalMin += 24 * 60;
  return `${String(Math.floor(totalMin / 60) % 24).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
}
function addHours(time, hours) {
  if (!time || time === '--:--') return '--:--';
  const cleaned = time.replace(/\+1$/, '');
  const [h, m] = cleaned.split(':').map(Number);
  let totalMin = h * 60 + m + hours * 60;
  return `${String(Math.floor(totalMin / 60) % 24).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
}

// 🆕 切换展开/收起
function toggleTimeline(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle('hidden');
  if (!el.classList.contains('hidden')) {
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function renderFlightCard(seg, sideKey, title, segIdx) {
  const side = seg[sideKey];
  if (!side) return '';

  const sideColor = sideKey === 'A' ? 'bg-blue-600' : sideKey === 'B' ? 'bg-pink-600' : 'bg-purple-600';
  const fromAP = AIRPORTS[side.from] || { name: side.from, city: side.from };
  const toAP = AIRPORTS[side.to] || { name: side.to, city: side.to };
  const noteTag = side.note ? `<span class="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded ml-2">${side.note}</span>` : '';

  const sources = buildAllBookingLinks(side.from, side.to, side.date, fromAP.city, toAP.city);

  // 渡轮
  const ferryHtml = side.ferry ? `
    <div class="mt-3 p-3 bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-xl">
      <div class="font-bold text-cyan-700 text-sm mb-2">🚢 渡轮方案（替代飞机）</div>
      <div class="space-y-2 text-xs">
        <div class="flex justify-between items-center">
          <div><strong>${side.ferry.fast.name}</strong> · ${side.ferry.fast.duration}</div>
          <div class="font-bold text-cyan-600">¥${side.ferry.fast.price}</div>
        </div>
        <div class="flex justify-between items-center">
          <div><strong>${side.ferry.slow.name}</strong> · ${side.ferry.slow.duration} ${side.ferry.slow.label ? '<span class="bg-yellow-400 text-gray-900 px-1 rounded">'+side.ferry.slow.label+'</span>' : ''}</div>
          <div class="font-bold text-cyan-600">¥${side.ferry.slow.price}</div>
        </div>
      </div>
      <div class="mt-2 flex gap-2">
        <a href="https://www.camellia-line.co.jp/" target="_blank" class="book-btn book-btn-trip text-xs">Camellia 官网</a>
        <a href="https://www.klook.com/zh-CN/activity/92564" target="_blank" class="book-btn book-btn-sky text-xs">Klook 订票</a>
      </div>
    </div>` : '';

  const cardId = `fc-${segIdx}-${sideKey}`;

  return `
    <div class="flight-card rounded-2xl p-5 card-hover">
      <div class="flex items-start justify-between mb-3 flex-wrap gap-3">
        <div class="flex-1 min-w-0">
          <span class="text-xs ${sideColor} text-white px-2 py-1 rounded">${title}</span>
          <h4 class="text-xl font-bold mt-2 flex items-center gap-2 flex-wrap">${fromAP.city} <span class="text-gray-400">→</span> ${toAP.city}${noteTag}</h4>
          <p class="text-xs text-gray-500 mt-1 flex items-center gap-1 flex-wrap">📅 ${formatDateBadge(side.date)}</p>
        </div>
        <div class="text-right">
          <div class="text-xs text-gray-500">历史价格区间</div>
          <div class="text-3xl font-black text-pink-600">¥${side.price.min.toLocaleString()}-${side.price.max.toLocaleString()}</div>
          <div class="text-xs text-gray-500">参考 · 实时价点下方</div>
        </div>
      </div>

      <div class="space-y-3">

        <!-- 档 1：国际聚合比价 -->
        <details open class="border-2 border-purple-200 rounded-xl bg-purple-50">
          <summary class="cursor-pointer p-3 font-bold text-purple-700 text-sm flex items-center gap-1 flex-wrap">
            🌐 国际聚合比价 <span class="text-xs font-normal text-gray-500">（4 家）</span>
            <span class="text-xs font-normal text-gray-500 ml-auto">👉 推荐先用这些</span>
          </summary>
          <div class="px-3 pb-3 grid grid-cols-2 md:grid-cols-4 gap-2">
            ${sources.international.map(s => `<a href="${s.url}" target="_blank" class="flex items-center justify-center gap-1 bg-white hover:bg-purple-100 border border-purple-200 text-purple-700 px-3 py-2 rounded-lg text-xs font-bold transition-all"><span>${s.icon}</span><span>${s.name}</span></a>`).join('')}
          </div>
        </details>

        <!-- 档 2：国内 OTA（H5 + 小程序） -->
        <details open class="border-2 border-orange-200 rounded-xl bg-orange-50">
          <summary class="cursor-pointer p-3 font-bold text-orange-700 text-sm flex items-center gap-1 flex-wrap">
            🏦 国内 OTA <span class="text-xs font-normal text-gray-500">（${sources.domestic.length} 家 · 支付宝/微信付款）</span>
          </summary>
          <div class="px-3 pb-3">
            <div class="mb-2 p-2 bg-white/70 border border-orange-300 rounded-lg text-xs text-gray-700">
              💡 点开 APP/小程序后，手动搜：<strong class="text-orange-700">${fromAP.city}(${side.from}) → ${toAP.city}(${side.to}) · ${side.date} · 单程</strong>
              <button onclick="copyToClipboard('${fromAP.city}(${side.from}) → ${toAP.city}(${side.to})  ${side.date}  单程')" class="ml-1 bg-orange-500 hover:bg-orange-600 text-white px-2 py-0.5 rounded text-xs">📋 复制</button>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-3 gap-2">
              ${sources.domestic.map(s => renderOtaButton(s, cardId, { fromCity: fromAP.city, toCity: toAP.city, fromCode: side.from, toCode: side.to, date: side.date })).join('')}
            </div>
            <div class="mt-2 text-xs text-gray-500">
              💡 <strong>手机点击</strong>：优先唤起已安装 APP；<strong>电脑点击</strong>：在下方弹出二维码用微信扫码
            </div>
          </div>
        </details>

        <!-- 档 3：航司官网 -->
        ${sources.airlines.length ? `
        <details open class="border-2 border-green-200 rounded-xl bg-green-50">
          <summary class="cursor-pointer p-3 font-bold text-green-700 text-sm flex items-center gap-1 flex-wrap">
            ✈️ 航司官网直订 <span class="text-xs font-normal text-gray-500">（${sources.airlines.length} 家 · 常有会员特价）</span>
            <span class="text-xs font-normal text-gray-500 ml-auto">💎 比价后来这订</span>
          </summary>
          <div class="px-3 pb-3">
            <div class="mb-2 p-2 bg-white/70 border border-green-300 rounded-lg text-xs text-gray-700">
              💡 点击跳到<strong>官网首页</strong>后，手动输入：<br/>
              <strong class="text-green-700">出发 ${fromAP.city} (${side.from}) · 到达 ${toAP.city} (${side.to}) · 日期 ${side.date}</strong>
              <button onclick="copyToClipboard('${fromAP.city}(${side.from}) → ${toAP.city}(${side.to})  ${side.date}  单程')" class="ml-2 bg-green-500 hover:bg-green-600 text-white px-2 py-0.5 rounded text-xs">📋 复制</button>
              <div class="text-gray-500 mt-1">（航司官网的搜索参数各家不通用，直接拼 URL 会 404，所以跳首页最稳）</div>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
              ${sources.airlines.map(s => `<a href="${s.url}" target="_blank" rel="noopener" class="flex items-center justify-center gap-1 bg-white hover:bg-green-100 border border-green-200 text-green-700 px-3 py-2 rounded-lg text-xs font-bold transition-all"><span>${s.icon}</span><span>${s.name}</span></a>`).join('')}
            </div>
          </div>
        </details>` : ''}

        <!-- 档 4：航司特价日历（LCC 秒杀） -->
        ${sources.promotions.length ? `
        <details class="border-2 border-red-200 rounded-xl bg-red-50">
          <summary class="cursor-pointer p-3 font-bold text-red-700 text-sm flex items-center gap-1 flex-wrap">
            🔥 航司特价日历 / LCC 秒杀 <span class="text-xs font-normal text-gray-500">（${sources.promotions.length} 家 · 点开看今日促销）</span>
          </summary>
          <div class="px-3 pb-3 grid grid-cols-2 md:grid-cols-3 gap-2">
            ${sources.promotions.map(s => `<a href="${s.url}" target="_blank" class="flex items-center justify-center gap-1 bg-white hover:bg-red-100 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-xs font-bold transition-all"><span>${s.icon}</span><span>${s.name}</span></a>`).join('')}
          </div>
        </details>` : ''}

      </div>

      ${ferryHtml}

      <div class="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-gray-700 leading-relaxed">
        💡 <strong>省钱 4 步走</strong>：
        <span class="text-purple-600">① 国际聚合比价</span> →
        <span class="text-red-600">② 顺便看看 LCC 秒杀</span> →
        <span class="text-orange-600">③ 国内 OTA 价格</span> →
        <span class="text-green-600">④ 去航司官网下单（最安全）</span>
      </div>
    </div>`;
}

// 🆕 OTA 按钮（带小程序二维码 + APP 唤起）
function renderOtaButton(s, cardId, searchInfo) {
  // 把复杂对象存到 window 里，按钮只传一个 id，避免 URL 里的特殊字符破坏 HTML 属性
  window.__OTA_DATA = window.__OTA_DATA || {};
  const otaId = `ota_${Math.random().toString(36).slice(2, 10)}`;
  window.__OTA_DATA[otaId] = {
    name: s.name, icon: s.icon,
    url: s.url, scheme: s.scheme || '',
    miniprogram: s.miniprogram || '', mpName: s.mpName || '',
    searchInfo: searchInfo || null
  };
  if (s.miniprogram || s.scheme) {
    return `<button onclick="showOtaOptions('${otaId}')"
      class="flex items-center justify-center gap-1 bg-white hover:bg-orange-100 border border-orange-200 text-orange-700 px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer">
      <span>${s.icon}</span><span>${s.name}</span>${s.miniprogram ? '<span class="text-xs bg-green-500 text-white px-1 rounded-full">📱</span>' : ''}
    </button>`;
  }
  return `<a href="${s.url}" target="_blank" rel="noopener" class="flex items-center justify-center gap-1 bg-white hover:bg-orange-100 border border-orange-200 text-orange-700 px-3 py-2 rounded-lg text-xs font-bold transition-all"><span>${s.icon}</span><span>${s.name}</span></a>`;
}

// 🆕 尝试唤起 APP，失败则自动跳 H5
function tryOpenScheme(scheme, fallbackUrl, appName) {
  // iOS 必须用 location.href，Android 可用 iframe；都配合超时兜底
  const startTime = Date.now();
  const timer = setTimeout(() => {
    // 如果 1500ms 后仍在本页（没被唤起），则跳 H5
    if (Date.now() - startTime < 2500 && !document.hidden) {
      window.open(fallbackUrl, '_blank');
    }
  }, 1500);

  // 当页面失焦（说明被 APP 接管）就取消 fallback
  const onHide = () => { clearTimeout(timer); cleanup(); };
  const cleanup = () => {
    document.removeEventListener('visibilitychange', onHide);
    window.removeEventListener('pagehide', onHide);
    window.removeEventListener('blur', onHide);
  };
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', onHide);
  window.addEventListener('blur', onHide);

  try {
    // 优先用 iframe（Android 更稳），iOS 会自动接管
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = scheme;
    document.body.appendChild(iframe);
    setTimeout(() => iframe.remove(), 200);
    // iOS Safari 在 iframe 被删除后必须再来一下 location.href
    setTimeout(() => {
      if (!document.hidden) {
        try { window.location.href = scheme; } catch (e) {}
      }
    }, 100);
  } catch (e) {
    try { window.location.href = scheme; } catch (e2) {}
  }
}

// 🆕 显示 OTA 的多种打开方式（H5 / APP / 小程序）
function showOtaOptions(otaId) {
  const d = (window.__OTA_DATA || {})[otaId];
  if (!d) return;
  const { name, icon, url: h5Url, scheme, miniprogram: mpQr, mpName, searchInfo } = d;

  // 关闭已有弹窗
  document.querySelectorAll('.ota-popover').forEach(el => el.remove());

  // 检测环境
  const ua = navigator.userAgent;
  const isWeChat = /MicroMessenger/i.test(ua);
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(ua);

  // 搜索条件文本（供复制）
  const searchText = searchInfo
    ? `${searchInfo.fromCity}(${searchInfo.fromCode}) → ${searchInfo.toCity}(${searchInfo.toCode})  ${searchInfo.date}  单程`
    : '';

  const popover = document.createElement('div');
  popover.className = 'ota-popover fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4';
  popover.innerHTML = `
    <div class="bg-white rounded-2xl p-5 max-w-sm w-full shadow-2xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
      <div class="flex items-center justify-between mb-4">
        <h3 class="font-bold text-lg">${icon} ${name} · 打开方式</h3>
        <button onclick="this.closest('.ota-popover').remove()" class="text-gray-500 hover:text-gray-800 text-xl">✕</button>
      </div>

      ${searchInfo ? `
      <div class="mb-3 bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs">
        <div class="font-bold text-blue-700 mb-1">📋 搜索条件（打开后粘贴）</div>
        <div class="text-gray-700 break-all">${searchText}</div>
        <button onclick="copyToClipboard('${searchText.replace(/'/g, "\\'")}')" class="mt-2 w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-1.5 rounded text-xs">
          📋 一键复制搜索条件
        </button>
      </div>` : ''}

      ${isWeChat ? `
      <div class="mb-3 bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-xs text-yellow-800">
        ⚠️ 检测到当前在<strong>微信内</strong>，无法直接唤起 APP。<br/>
        请点右上角 <strong>「···」→ 在浏览器打开</strong>，或直接长按下方二维码。
      </div>` : ''}

      <div class="space-y-3">
        ${scheme && !isWeChat ? `
        <button onclick="tryOpenScheme('${scheme.replace(/'/g, "\\'")}', '${h5Url.replace(/'/g, "\\'")}', '${name}')" class="block w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white text-center font-bold py-3 rounded-xl hover:shadow-lg">
          📱 ${isMobile ? '唤起 ' + name + ' APP' : '唤起 APP（仅手机）'}
          <div class="text-xs opacity-75 font-normal mt-0.5">${isMobile ? '未安装会自动打开网页' : '电脑上无法唤起，请用手机'}</div>
        </button>` : ''}

        <a href="${h5Url}" target="_blank" rel="noopener" class="block bg-gradient-to-r from-orange-500 to-red-500 text-white text-center font-bold py-3 rounded-xl hover:shadow-lg">
          🌐 浏览器打开网页版
          <div class="text-xs opacity-75 font-normal mt-0.5">直接在浏览器查价，最稳</div>
        </a>

        ${mpQr ? `
        <div class="bg-gray-50 rounded-xl p-4 text-center">
          <div class="text-sm font-bold text-gray-700 mb-2">📱 微信扫码打开${mpName || '小程序'}</div>
          <div class="flex justify-center"><img src="${mpQr}" alt="${mpName || name}小程序" class="w-48 h-48 rounded-lg border-4 border-white shadow" onerror="this.parentElement.innerHTML='<div class=\\'text-xs text-gray-500 py-4\\'>二维码加载失败，请用浏览器打开网页版</div>'"/></div>
          <div class="text-xs text-gray-500 mt-2">打开微信 → 扫一扫 → 进入小程序${searchText ? '<br/>（进入后粘贴上方搜索条件即可）' : ''}</div>
        </div>` : ''}

        <div class="text-xs text-gray-500 text-center pt-2 border-t border-gray-200">
          💡 推荐<strong>先用浏览器</strong>查询价格，再决定是否 APP 下单
        </div>
      </div>
    </div>
  `;
  popover.onclick = (e) => { if (e.target === popover) popover.remove(); };
  document.body.appendChild(popover);
}

// 🆕 构建所有比价平台深链（2026 实测 URL）
function buildAllBookingLinks(from, to, date, fromCity, toCity) {
  const fromLower = (from || '').toLowerCase();
  const toLower = (to || '').toLowerCase();
  const dateNoSep = (date || '').replace(/-/g, '');
  const dateShort = dateNoSep.slice(2);
  const enFromCity = encodeURIComponent(fromCity);
  const enToCity = encodeURIComponent(toCity);

  // 国际聚合 - 全部实测可用
  const international = [
    { name: 'Skyscanner', icon: '🛫', url: `https://www.skyscanner.com.hk/transport/flights/${fromLower}/${toLower}/${dateShort}/?adults=1&currency=CNY` },
    { name: 'Google Flights', icon: '🔍', url: `https://www.google.com/travel/flights?hl=zh-CN&curr=CNY&q=${encodeURIComponent(`${fromCity} to ${toCity} on ${date}`)}` },
    { name: 'Kiwi.com', icon: '🥝', url: `https://www.kiwi.com/cn/search/results/${from}/${to}/${date}?sortBy=price` },
    { name: 'Kayak', icon: '🏕️', url: `https://www.cn.kayak.com/flights/${from}-${to}/${date}?sort=price_a` }
  ];

  // 公共二维码服务
  const qr = (text) => `https://api.pwmqr.com/qrcode/create/?url=${encodeURIComponent(text)}&size=300`;

  // 国内 OTA - 主打 URL 跳"搜索结果页"（参数对的），失败时回退到首页
  // ⚠️ 原则：国内 OTA 的国际机票搜索参数很敏感，拼错会丢参数直接进首页，所以附带"复制搜索条件"
  const domestic = [
    {
      name: '携程',
      icon: '🏢',
      url: `https://flights.ctrip.com/online/list/oneway-${fromLower}-${toLower}?depdate=${date}&cabin=y_s&adult=1`,
      scheme: `ctrip://wireless/flightIntlListPage?dcity=${from}&acity=${to}&ddate=${date}`,
      miniprogram: qr(`https://m.ctrip.com/webapp/flight/swift/intllist?dcity=${fromLower}&acity=${toLower}&ddate=${date}&class=y`),
      mpName: '携程旅行小程序'
    },
    {
      name: '飞猪',
      icon: '🐼',
      // 飞猪国际机票列表页
      url: `https://sjipiao.fliggy.com/intlFlight/index.htm#/list?depCity=${from}&arrCity=${to}&departDate=${date}&adultCount=1`,
      scheme: `taobao://sjipiao.fliggy.com/intlFlight/index.htm?departCity=${from}&arriveCity=${to}&departDate=${date}`,
      miniprogram: qr(`https://sjipiao.fliggy.com/intlFlight/index.htm#/list?depCity=${from}&arrCity=${to}&departDate=${date}`),
      mpName: '飞猪（支付宝/淘宝）'
    },
    {
      name: '去哪儿',
      icon: '🐫',
      // 去哪儿国际机票：用 IATA 三字码更稳
      url: `https://flight.qunar.com/site/interoneway_flight.htm?fromCity=${enFromCity}&toCity=${enToCity}&fromDate=${date}&fromCode=${from}&toCode=${to}`,
      scheme: `qunaraphone://flight/inter?from=${from}&to=${to}&date=${date}`,
      miniprogram: qr(`https://touch.qunar.com/h5/flight/list?dep=${enFromCity}&arr=${enToCity}&date=${date}`),
      mpName: '去哪儿旅行小程序'
    },
    {
      name: '同程',
      icon: '🚀',
      // 同程国际机票搜索结果
      url: `https://www.ly.com/flights/itinerary/oneway/${fromLower}-${toLower}?date=${date}&type=1`,
      scheme: `ly://flight/inter_list?startCityCode=${from}&endCityCode=${to}&startDate=${date}`,
      miniprogram: qr(`https://m.ly.com/flights/intl-list?dep=${from}&arr=${to}&date=${date}`),
      mpName: '同程旅行小程序'
    },
    {
      name: '美团机票',
      icon: '🟡',
      // 美团机票搜索页
      url: `https://trip.meituan.com/flight`,
      miniprogram: qr(`https://trip.meituan.com/flight`),
      mpName: '美团机票小程序（搜索：${fromCity}→${toCity}）'
    },
    {
      name: '航旅纵横',
      icon: '✈️',
      url: `https://www.umetrip.com/`,
      miniprogram: qr(`https://www.umetrip.com/mskyweb/fs/flightSearch.do?dep=${from}&arr=${to}&date=${date}`),
      mpName: '航旅纵横小程序'
    }
  ];

  const airlines = getAirlineOfficialSites(from, to, date, fromCity, toCity);
  const promotions = getPromotionLinks(from, to);

  return { international, domestic, airlines, promotions };
}

// 🆕 按航线智能推荐航司官网
// ⚠️ 原则：航司官网深链参数 99% 不支持第三方构造，强行拼参数会 404
//         → 直接跳官网订票首页（保证 100% 可打开），用户在官网输入日期
function getAirlineOfficialSites(from, to, date, fromCity, toCity) {
  const sites = [];
  const isToKR = ['ICN','PUS','CJU'].includes(to);
  const isFromKR = ['ICN','PUS','CJU'].includes(from);
  const isToJP = ['NRT','HND','KIX','FUK','OKA','CTS'].includes(to);
  const isFromJP = ['NRT','HND','KIX','FUK','OKA','CTS'].includes(from);
  const isFromCN = ['SZX','CAN','SHA','HGH','CTU','PEK','TSN','TAO','DLC','XIY','HKG'].includes(from);

  // 🇰🇷 韩国航司（全部用中文/官方订票首页，实测可打开）
  if (isToKR || isFromKR) {
    sites.push({ name: '大韩航空', icon: '🇰🇷', url: 'https://www.koreanair.com/cn/zh' });
    sites.push({ name: '韩亚航空', icon: '🇰🇷', url: 'https://flyasiana.com/C/CN/ZH/index' });
    sites.push({ name: '济州航空', icon: '🍊', url: 'https://www.jejuair.net/jejuair/cn/main.do' });
    sites.push({ name: '真航空', icon: '🇰🇷', url: 'https://www.jinair.com/ibe/cn/main' });
    sites.push({ name: '釜山航空', icon: '🇰🇷', url: 'https://www.airbusan.com/content/cn/' });
    sites.push({ name: '易斯达', icon: '🇰🇷', url: 'https://www.eastarjet.com/newstar/PGWIH00001' });
  }
  // 🇯🇵 日本航司
  if (isToJP || isFromJP) {
    sites.push({ name: 'ANA 全日空', icon: '🇯🇵', url: 'https://www.ana.co.jp/zh/cn/' });
    sites.push({ name: 'JAL 日航', icon: '🇯🇵', url: 'https://www.jal.co.jp/cn/zhcn/' });
    sites.push({ name: '乐桃 Peach', icon: '🍑', url: 'https://www.flypeach.com/sc' });
    sites.push({ name: '春秋日本', icon: '🌸', url: 'https://jp.ch.com/' });
    sites.push({ name: 'ZIPAIR', icon: '⚡', url: 'https://www.zipair.net/zh-cn' });
    sites.push({ name: 'Jetstar 日本', icon: '⭐', url: 'https://www.jetstar.com/cn/zh/home' });
  }
  // 🇨🇳 中国航司
  if (isFromCN) {
    if (from === 'HKG' || to === 'HKG') {
      sites.push({ name: '国泰航空', icon: '🐉', url: 'https://www.cathaypacific.com/cx/zh_CN.html' });
      sites.push({ name: '香港快运', icon: '🎟️', url: 'https://www.hkexpress.com/zh-cn/' });
    } else {
      sites.push({ name: '中国国航', icon: '✈️', url: 'https://www.airchina.com.cn/CN/GB/Home' });
      sites.push({ name: '东方航空', icon: '🦅', url: 'https://www.ceair.com/' });
      sites.push({ name: '南方航空', icon: '🌺', url: 'https://www.csair.com/cn/' });
      sites.push({ name: '春秋航空', icon: '🌸', url: 'https://flights.ch.com/' });
      sites.push({ name: '深圳航空', icon: '🌆', url: 'https://www.shenzhenair.com/sz/' });
      sites.push({ name: '厦门航空', icon: '🐦', url: 'https://www.xiamenair.com/zh-cn' });
    }
  }
  return sites.slice(0, 8);
}

// 🆕 航司特价/LCC 秒杀入口
function getPromotionLinks(from, to) {
  const promos = [];
  const isToKR = ['ICN','PUS','CJU'].includes(to);
  const isFromKR = ['ICN','PUS','CJU'].includes(from);
  const isToJP = ['NRT','HND','KIX','FUK','OKA','CTS'].includes(to);
  const isFromJP = ['NRT','HND','KIX','FUK','OKA','CTS'].includes(from);

  if (isToKR || isFromKR) {
    promos.push({ name: '济州航空特价', icon: '🍊', url: 'https://www.jejuair.net/jejuair/cn/event/eventList.do' });
    promos.push({ name: '釜山航空促销', icon: '🇰🇷', url: 'https://www.airbusan.com/content/individual/event/eventList' });
  }
  if (isToJP || isFromJP) {
    promos.push({ name: '乐桃 Sale', icon: '🍑', url: 'https://www.flypeach.com/sc/lp/sale' });
    promos.push({ name: 'ZIPAIR 特价', icon: '⚡', url: 'https://www.zipair.net/zh-cn/campaign' });
    promos.push({ name: '春秋日本秒杀', icon: '🌸', url: 'https://jp.ch.com/campaign/jp/index' });
  }
  if (from === 'HKG' || to === 'HKG') {
    promos.push({ name: '香港快运 Sale', icon: '🎟️', url: 'https://www.hkexpress.com/zh-cn/deals' });
  }
  promos.push({ name: '春秋航空秒杀', icon: '🌸', url: 'https://flights.ch.com/promotion' });
  promos.push({ name: '飞猪特价月', icon: '🐼', url: 'https://market.m.taobao.com/apps/market/trip/flight-saleList.html' });

  return promos.slice(0, 6);
}

// 🆕 对比表行
function renderCompareRow(opt, idx, cheapestPrice, fastestMin, fromCode, toCode) {
  const isCheapest = opt.price && opt.price === cheapestPrice;
  const isFastest = parseDurationToMinutes(opt.duration) === fastestMin;
  const isDirect = opt.stops === 'direct' || !opt.stops;
  const isNight = isNightFlight(opt.dep);

  const badges = [];
  if (isCheapest) badges.push('<span class="bg-pink-500 text-white px-1.5 py-0.5 rounded text-xs font-bold">💰 最便宜</span>');
  if (isFastest && opt.stops !== 'transfer') badges.push('<span class="bg-blue-500 text-white px-1.5 py-0.5 rounded text-xs font-bold">⚡ 最快</span>');
  if (isNight) badges.push('<span class="bg-purple-500 text-white px-1.5 py-0.5 rounded text-xs font-bold">🌙 夜班</span>');

  const typeBadge = isDirect
    ? '<span class="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-xs">✈️ 直飞</span>'
    : `<span class="bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded text-xs">🔄 ${opt.stopAt || '中转'}</span>`;

  const priceCell = opt.price
    ? `<span class="font-black text-base ${isCheapest ? 'text-pink-600' : 'text-gray-700'}">¥${opt.price}</span>`
    : '<span class="text-gray-400 text-xs">查询中</span>';

  const rowCls = isCheapest ? 'bg-pink-50' : (idx % 2 === 0 ? 'bg-white' : 'bg-gray-50');

  return `
    <tr class="cmp-row border-t border-gray-100 ${rowCls}"
        data-price="${opt.price || 999999}"
        data-duration="${parseDurationToMinutes(opt.duration) || 999999}"
        data-dep="${depToMinutes(opt.dep)}">
      <td class="p-2">
        <div class="font-bold">${opt.no}</div>
        <div class="text-xs text-gray-500">${opt.airline}</div>
      </td>
      <td class="p-2">
        <div class="flex items-center gap-1">
          <span class="font-bold">${opt.dep}</span>
          <span class="text-gray-400">→</span>
          <span class="font-bold">${opt.arr}</span>
        </div>
        <div class="text-xs text-gray-500">${fromCode} → ${toCode}</div>
      </td>
      <td class="p-2 text-center text-xs">${opt.duration}</td>
      <td class="p-2 text-center">${typeBadge}</td>
      <td class="p-2 text-right">${priceCell}</td>
      <td class="p-2 text-center">
        <div class="flex flex-wrap gap-1 justify-center">${badges.join('')}</div>
      </td>
    </tr>`;
}

// 解析时长字符串如 "3h35m" → 215 分钟
function parseDurationToMinutes(d) {
  if (!d) return 0;
  const h = (d.match(/(\d+)h/) || [])[1] || 0;
  const m = (d.match(/(\d+)m/) || [])[1] || 0;
  return parseInt(h) * 60 + parseInt(m);
}

// 起飞时间转分钟（用于排序）
function depToMinutes(time) {
  if (!time) return 999999;
  const cleaned = time.replace(/\+\d+$/, '');
  const [h, m] = cleaned.split(':').map(Number);
  return h * 60 + m;
}

// 是否夜班（22:00-06:00 起飞）
function isNightFlight(time) {
  if (!time) return false;
  const cleaned = time.replace(/\+\d+$/, '');
  const h = parseInt(cleaned.split(':')[0]);
  return h >= 22 || h < 6;
}

// 🆕 对比表排序
let sortStates = {};
function sortFlights(tableId, key) {
  const table = document.getElementById(tableId);
  if (!table) return;
  const tbody = table.querySelector('tbody');
  const rows = Array.from(tbody.querySelectorAll('.cmp-row'));

  // 切换升降序
  const stateKey = tableId + '-' + key;
  sortStates[stateKey] = !sortStates[stateKey];
  const asc = sortStates[stateKey];

  rows.sort((a, b) => {
    const aVal = parseFloat(a.dataset[key]) || 0;
    const bVal = parseFloat(b.dataset[key]) || 0;
    return asc ? aVal - bVal : bVal - aVal;
  });

  rows.forEach((r, idx) => {
    // 重新设置斑马纹
    if (!r.classList.contains('bg-pink-50')) {
      r.className = `cmp-row border-t border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`;
    }
    tbody.appendChild(r);
  });

  showToast && showToast(`✅ 已按 ${key === 'price' ? '价格' : key === 'duration' ? '时长' : '起飞时间'} ${asc ? '升序' : '降序'} 排列`);
}

function renderDayCard(d) {
  const dual = d.dual ? `
    <div class="grid md:grid-cols-2 gap-4">
      <div>
        <div class="font-bold text-sm text-blue-600 mb-2">🛫 A 路线</div>
        <ul class="space-y-1">${renderTimeline(d.a, '#3b82f6')}</ul>
      </div>
      <div>
        <div class="font-bold text-sm text-pink-600 mb-2">🛫 B 路线</div>
        <ul class="space-y-1">${renderTimeline(d.b, '#ec4899')}</ul>
      </div>
    </div>` :
    `<ul class="space-y-1">${renderTimeline(d.items)}</ul>`;

  return `
    <div class="bg-white rounded-2xl shadow-lg p-6 mb-5 card-hover">
      <div class="flex items-start gap-4">
        <div class="day-tag bg-gradient-to-br ${d.color}">
          <div class="text-xs">DAY</div>
          <div class="text-2xl">${d.day}</div>
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex flex-wrap items-baseline gap-2 mb-3">
            <h3 class="text-xl font-bold">${d.title}</h3>
            <span class="text-sm text-gray-500">${d.date}</span>
            <span class="${d.tag.cls} px-2 py-0.5 rounded text-xs">${d.tag.text}</span>
          </div>
          ${dual}
          ${d.note ? `<div class="mt-3 bg-purple-50 p-3 rounded-lg text-sm">${d.note}</div>` : ''}
          <div class="mt-3 bg-yellow-50 p-3 rounded text-xs">💰 当日预算：${d.budget}</div>
        </div>
      </div>
    </div>`;
}

function renderHotelCard(h) {
  const cls = h.tierCls.split(' ');
  return `
    <div class="bg-white rounded-2xl shadow-lg overflow-hidden card-hover border-t-4 ${cls[0]}">
      <div class="bg-gradient-to-r ${cls.slice(1,3).join(' ')} p-2 text-center text-xs font-bold ${cls[3]}">${h.tierLabel}</div>
      <div class="p-5">
        <h4 class="font-bold text-lg mb-1">${h.name}</h4>
        <p class="text-xs text-gray-500 mb-3">${h.nameEn}</p>
        <div class="flex items-center gap-2 mb-3">
          <span class="${h.ratingCls} px-2 py-0.5 rounded text-xs font-bold">${h.rating}</span>
        </div>
        <div class="space-y-2 text-sm mb-3">${h.info.map(i => `<div>${i}</div>`).join('')}</div>
        <div class="border-t pt-3 mb-3">
          <div class="flex justify-between items-center">
            <span class="text-xs text-gray-500">${h.nights ? h.nights + '晚总价' : '总价'}</span>
            <span class="text-xl font-bold ${h.priceCls}">¥${h.total || h.totalStr || '?'}</span>
          </div>
          <div class="text-xs text-gray-500">${h.perPerson}</div>
        </div>
        <div class="flex gap-1 flex-wrap">
          <a href="https://www.booking.com/searchresults.zh-cn.html?ss=${encodeURIComponent(h.name)}" target="_blank" class="book-btn book-btn-trip text-xs">Booking</a>
          <a href="https://www.agoda.com/search?q=${encodeURIComponent(h.name)}" target="_blank" class="book-btn book-btn-ctrip text-xs">Agoda</a>
          <a href="https://hotels.ctrip.com/search?city=${encodeURIComponent(h.name)}" target="_blank" class="book-btn book-btn-sky text-xs">携程</a>
        </div>
      </div>
    </div>`;
}

// ========== 主渲染函数 ==========
function renderPlan(plan) {
  CURRENT_PLAN = plan;
  const { params, totalDays, flights, dailyPlans, hotels, budget } = plan;
  const totalA = budget.reduce((s, b) => s + b.a, 0);
  const totalB = budget.reduce((s, b) => s + b.b, 0);

  // 更新 Hero 统计
  document.getElementById('heroStats').innerHTML = `
    <div class="glass rounded-xl p-3 text-gray-800"><div class="text-xl font-black gradient-text">${totalDays}<span class="text-xs">天</span></div><div class="text-xs text-gray-600">总天数</div></div>
    <div class="glass rounded-xl p-3 text-gray-800"><div class="text-xl font-black gradient-text">${params.daysKR}/${params.daysJP}</div><div class="text-xs text-gray-600">韩国/日本</div></div>
    <div class="glass rounded-xl p-3 text-gray-800"><div class="text-xl font-black gradient-text">A ¥${totalA}</div><div class="text-xs text-gray-600">${AIRPORTS[params.cityA]?.city || params.cityA}出发</div></div>
    <div class="glass rounded-xl p-3 text-gray-800"><div class="text-xl font-black gradient-text">B ¥${totalB}</div><div class="text-xs text-gray-600">${AIRPORTS[params.cityB]?.city || params.cityB}出发</div></div>
    <div class="glass rounded-xl p-3 text-gray-800"><div class="text-xl font-black gradient-text">${plan.arriveDate}</div><div class="text-xs text-gray-600">首尔抵达</div></div>
  `;

  // 规划摘要
  const dirLabel = plan.direction === 'reverse' ? '🇯🇵 先日后韩' : '🇰🇷 先韩后日';
  const firstCity = AIRPORTS[plan.firstStop]?.city || '';
  const secondCity = AIRPORTS[plan.secondStop]?.city || '';
  const firstDays = plan.direction === 'reverse' ? params.daysJP : params.daysKR;
  const secondDays = plan.direction === 'reverse' ? params.daysKR : params.daysJP;
  const autoStartHint = params._originalStart ? `<span class="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded ml-1">📅 已自动选 ${plan.arriveDate} 起飞（最便宜）</span>` : '';

  document.getElementById('planSummary').innerHTML = `
    <div class="flex items-start justify-between gap-3 flex-wrap">
      <div class="flex items-start gap-2 flex-1 min-w-0">
        <span class="text-xl">✨</span>
        <div>
          <strong>已为你生成 ${totalDays} 天专属行程 · ${dirLabel}：</strong>${autoStartHint}<br/>
          ${AIRPORTS[params.cityA]?.city}/${AIRPORTS[params.cityB]?.city} →
          <span class="bg-pink-200 px-2 rounded">${firstCity}</span>（${firstDays} 晚）→
          <span class="bg-purple-200 px-2 rounded">${secondCity}</span>（${secondDays - 1} 晚）→ 返程<br/>
          <span class="text-xs text-gray-600">风格：${ {balanced:'⭐均衡',budget:'💰经济',comfort:'🏆舒适',shopping:'🛍️购物',foodie:'🍱美食'}[params.style] } · 配置已保存在 URL · 点「📊 价格对比」可切换方向</span>
        </div>
      </div>
      <button onclick="copyCurrentUrl()" class="bg-purple-500 hover:bg-purple-600 text-white px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap">
        🔗 复制带参数的链接
      </button>
    </div>`;
  document.getElementById('planSummary').classList.remove('hidden');

  // 渲染所有内容
  document.getElementById('content').innerHTML = `

<!-- ===== 航班方案 ===== -->
<section id="flights" class="max-w-7xl mx-auto px-6 py-12 day-card">
  <h2 class="text-3xl md:text-4xl font-black mb-2">✈️ 机票方案</h2>
  <div class="mb-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl text-sm">
    <div class="flex items-start gap-2">
      <span class="text-xl">ℹ️</span>
      <div>
        <strong class="text-blue-700">价格说明</strong>
        <div class="text-xs text-gray-700 mt-0.5">
          下方显示的是<strong>历史价格区间参考</strong>，用于帮你做预算和方案选择。<br/>
          <strong class="text-pink-600">真实航班号、起降时间、当日准确价格请点卡片里的「Skyscanner / Kiwi / Trip.com / Google / 飞猪 / 携程 / 去哪儿」比价链接查询。</strong>
        </div>
      </div>
    </div>
  </div>
  <p class="text-gray-600 mb-8">
    路线：${AIRPORTS[params.cityA]?.city}/${AIRPORTS[params.cityB]?.city} →
    <strong class="text-pink-600">${AIRPORTS[plan.firstStop]?.city}</strong> →
    <strong class="text-purple-600">${AIRPORTS[plan.secondStop]?.city}</strong> → 返程
    <span class="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded ml-2">${plan.direction === 'reverse' ? '🇯🇵 先日后韩' : '🇰🇷 先韩后日'}</span>
  </p>

  <div class="mb-8">
    <div class="flex items-center gap-3 mb-4">
      <div class="bg-blue-100 text-blue-700 w-10 h-10 rounded-full flex items-center justify-center font-bold">1</div>
      <h3 class="text-2xl font-bold flex items-center gap-2 flex-wrap">中国 → ${AIRPORTS[plan.firstStop]?.city}<span class="text-base">（${formatDateBadge(plan.arriveDate)}）</span></h3>
    </div>
    <div class="grid md:grid-cols-2 gap-5">
      ${renderFlightCard(flights.seg1, 'A', 'A 出发', 1)}
      ${renderFlightCard(flights.seg1, 'B', 'B 出发', 1)}
    </div>
  </div>

  <div class="mb-8">
    <div class="flex items-center gap-3 mb-4">
      <div class="bg-pink-100 text-pink-700 w-10 h-10 rounded-full flex items-center justify-center font-bold">2</div>
      <h3 class="text-2xl font-bold flex items-center gap-2 flex-wrap">${AIRPORTS[plan.firstStop]?.city} → ${AIRPORTS[plan.secondStop]?.city}<span class="text-base">（${formatDateBadge(plan.transferDate)}）</span></h3>
    </div>
    ${renderFlightCard(flights.seg2, 'joint', 'A+B 一起买', 2)}
  </div>

  <div class="mb-8">
    <div class="flex items-center gap-3 mb-4">
      <div class="bg-purple-100 text-purple-700 w-10 h-10 rounded-full flex items-center justify-center font-bold">3</div>
      <h3 class="text-2xl font-bold flex items-center gap-2 flex-wrap">${AIRPORTS[plan.secondStop]?.city} → 中国<span class="text-base">（${formatDateBadge(plan.returnDate)}）</span></h3>
    </div>
    <div class="grid md:grid-cols-2 gap-5">
      ${renderFlightCard(flights.seg3, 'A', 'A 返程', 3)}
      ${renderFlightCard(flights.seg3, 'B', 'B 返程', 3)}
    </div>
  </div>
</section>

<!-- ===== 酒店推荐 ===== -->
<section id="hotels" class="bg-white day-card">
  <div class="max-w-7xl mx-auto px-6 py-12">
    <h2 class="text-3xl md:text-4xl font-black mb-2">🏨 酒店推荐</h2>
    <p class="text-gray-600 mb-8">根据你选的风格智能推荐 · 含 Booking/Agoda/携程比价</p>

    <div class="mb-8">
      <div class="flex items-center gap-3 mb-4">
        <span class="text-2xl">🇰🇷</span>
        <h3 class="text-2xl font-bold flex items-center gap-2 flex-wrap">${hotels.krCity || '首尔'} ${hotels.seoul.nights} 晚<span class="text-sm font-normal text-gray-500">${formatDateBadge(plan.arriveDate)} ~ ${formatDateBadge(plan.transferDate)}</span></h3>
      </div>
      <div class="grid md:grid-cols-3 gap-5">
        ${hotels.allSeoul.map(h => {
          const nights = hotels.seoul.nights;
          const perNight = parseInt(h.perPerson.match(/¥(\d+)\/晚/)?.[1] || 600);
          h.nights = nights;
          h.total = perNight * nights * 2;
          h.perPerson = `人均 ¥${perNight * nights} / ¥${perNight}/晚 × ${nights}晚`;
          return renderHotelCard(h);
        }).join('')}
      </div>
    </div>

    <div>
      <div class="flex items-center gap-3 mb-4">
        <span class="text-2xl">🇯🇵</span>
        <h3 class="text-2xl font-bold flex items-center gap-2 flex-wrap">${hotels.jpCity || '东京'} ${hotels.tokyo.nights} 晚<span class="text-sm font-normal text-gray-500">${formatDateBadge(plan.transferDate)} ~ ${formatDateBadge(plan.returnDate)}</span></h3>
      </div>
      <div class="grid md:grid-cols-3 gap-5">
        ${hotels.allTokyo.map(h => {
          const nights = hotels.tokyo.nights;
          const perNight = parseInt(h.perPerson.match(/¥(\d+)\/晚/)?.[1] || 672);
          h.nights = nights;
          h.total = perNight * nights * 2;
          h.perPerson = `人均 ¥${perNight * nights} / ¥${perNight}/晚 × ${nights}晚`;
          return renderHotelCard(h);
        }).join('')}
      </div>
    </div>

    <div class="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded text-sm">
      <strong>💡 预订建议：</strong>1. 多平台比价 · 2. 选<strong>可免费取消</strong>的房型 · 3. 国庆+黄金周涨 30-50%，<strong>建议提前 3 个月</strong>预订
    </div>
  </div>
</section>

<!-- ===== 每日行程 ===== -->
<section id="itinerary" class="bg-gradient-to-b from-purple-50 to-white day-card">
  <div class="max-w-7xl mx-auto px-6 py-12">
    <h2 class="text-3xl md:text-4xl font-black mb-2">📅 ${totalDays} 天每日行程</h2>
    <p class="text-gray-600 mb-8">精确到每小时的可执行计划 · 点击右下角 📅 一键导入手机日历</p>
    ${dailyPlans.map(renderDayCard).join('')}
  </div>
</section>

<!-- ===== 地图 ===== -->
<section id="maps" class="max-w-7xl mx-auto px-6 py-12 day-card">
  <h2 class="text-3xl md:text-4xl font-black mb-2">🗺️ 可视化路线地图</h2>
  <p class="text-gray-600 mb-8">点击任意景点直接跳转 Google Maps 导航</p>
  ${renderMapSection(MAPS.seoul, 'seoul')}
  <div class="mt-10"></div>
  ${renderMapSection(MAPS.tokyo, 'tokyo')}
</section>

<!-- ===== 签证 ===== -->
<section id="visa" class="bg-white day-card">
  <div class="max-w-7xl mx-auto px-6 py-12">
    <h2 class="text-3xl md:text-4xl font-black mb-2">🛂 签证办理流程</h2>
    <p class="text-gray-600 mb-8">黄金顺序：先韩后日（信息源：KVAC / 日本大使馆）</p>
    <div class="grid md:grid-cols-2 gap-6">
      <div class="bg-white border-2 border-pink-200 rounded-2xl p-6 card-hover">
        <h3 class="text-xl font-bold mb-2">🇰🇷 韩国 C-3-9 个人旅游签</h3>
        <div class="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">费用</div><div class="font-bold">¥260</div></div>
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">时长</div><div class="font-bold">5-10 工作日</div></div>
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">有效期</div><div class="font-bold">3 个月</div></div>
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">停留</div><div class="font-bold">90 天</div></div>
        </div>
        <div class="bg-yellow-50 p-3 rounded text-xs">⚠️ 必须通过 KVAC 送签社递交<br/>北京：<a href="https://visaforkorea-bj.com/" target="_blank" class="text-blue-600 underline">visaforkorea-bj.com</a><br/>上海/广州：<a href="https://www.visaforkorea-sh.com/" target="_blank" class="text-blue-600 underline">visaforkorea-sh.com</a></div>
      </div>
      <div class="bg-white border-2 border-purple-200 rounded-2xl p-6 card-hover">
        <h3 class="text-xl font-bold mb-2">🇯🇵 日本单次旅游签</h3>
        <div class="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">费用</div><div class="font-bold">¥200</div></div>
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">时长</div><div class="font-bold">5-7 工作日</div></div>
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">有效期</div><div class="font-bold">3 个月</div></div>
          <div class="bg-gray-50 p-3 rounded-lg"><div class="text-xs text-gray-500">停留</div><div class="font-bold">15 天</div></div>
        </div>
        <div class="bg-green-50 p-3 rounded text-xs">💡 <strong>已有韩签+韩日联程机票</strong>是加分项，几乎不拒签</div>
      </div>
    </div>
  </div>
</section>

<!-- ===== 预算 ===== -->
<section id="budget" class="max-w-7xl mx-auto px-6 py-12 day-card">
  <h2 class="text-3xl md:text-4xl font-black mb-2">💰 完整费用预算</h2>
  <p class="text-gray-600 mb-8">A ¥${totalA} / B ¥${totalB}（根据你选的风格实时计算）</p>
  <div class="grid md:grid-cols-2 gap-6">
    <div class="bg-white rounded-2xl shadow-lg p-6">
      <h3 class="font-bold mb-4">💸 分项明细（人均）</h3>
      <div class="space-y-1 text-sm">
        ${budget.map(b => `
          <div class="flex justify-between py-2 border-b">
            <span>${b.name}</span>
            <span><span class="text-blue-600">A ¥${b.a}</span> / <span class="text-pink-600">B ¥${b.b}</span></span>
          </div>`).join('')}
        <div class="flex justify-between py-3 font-bold text-lg">
          <span>合计</span>
          <span><span class="text-blue-600">¥${totalA}</span> / <span class="text-pink-600">¥${totalB}</span></span>
        </div>
      </div>
    </div>
    <div class="bg-white rounded-2xl shadow-lg p-6">
      <h3 class="font-bold mb-4">📊 费用占比</h3>
      <canvas id="budgetChart"></canvas>
    </div>
  </div>
</section>

<!-- ===== 工具区 ===== -->
<section id="tools" class="bg-white day-card">
  <div class="max-w-7xl mx-auto px-6 py-12">
    <h2 class="text-3xl md:text-4xl font-black mb-2">🧰 实用工具</h2>
    <p class="text-gray-600 mb-8">一键使用</p>
    <div class="grid md:grid-cols-4 gap-4">
      <button onclick="openModal('currencyModal')" class="bg-gradient-to-br from-yellow-400 to-orange-500 text-white rounded-2xl p-5 card-hover text-left">
        <div class="text-3xl mb-2">💱</div>
        <div class="font-bold">汇率换算</div>
        <div class="text-xs opacity-90 mt-1">实时 CNY/KRW/JPY/USD 换算</div>
      </button>
      <button onclick="downloadICS()" class="bg-gradient-to-br from-sky-400 to-blue-500 text-white rounded-2xl p-5 card-hover text-left">
        <div class="text-3xl mb-2">📅</div>
        <div class="font-bold">导入手机日历</div>
        <div class="text-xs opacity-90 mt-1">iCal/ics 格式，11 天每天自动提醒</div>
      </button>
      <a href="#packing" class="bg-gradient-to-br from-emerald-400 to-green-500 text-white rounded-2xl p-5 card-hover block">
        <div class="text-3xl mb-2">🎒</div>
        <div class="font-bold">打包清单</div>
        <div class="text-xs opacity-90 mt-1">可勾选，自动保存进度</div>
      </a>
      <button onclick="document.getElementById('btnShare').click()" class="bg-gradient-to-br from-purple-400 to-pink-500 text-white rounded-2xl p-5 card-hover text-left">
        <div class="text-3xl mb-2">📱</div>
        <div class="font-bold">扫码分享</div>
        <div class="text-xs opacity-90 mt-1">发给朋友一起看</div>
      </button>
    </div>
  </div>
</section>

<!-- ===== 打包清单 ===== -->
<section id="packing" class="max-w-7xl mx-auto px-6 py-12 day-card">
  <div class="flex items-baseline justify-between mb-2 flex-wrap gap-2">
    <h2 class="text-3xl md:text-4xl font-black">🎒 交互式打包清单</h2>
    <div id="packingOverall" class="text-sm text-gray-600"></div>
  </div>
  <p class="text-gray-600 mb-6">勾选已准备的物品，进度自动保存到本地</p>
  <div id="packingList"></div>
  <div class="mt-4 flex gap-2 flex-wrap">
    <button onclick="resetPacking()" class="bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded-full text-sm">🔄 重置全部</button>
    <button onclick="checkAllPacking()" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm">✅ 全部勾选</button>
  </div>
</section>

<!-- ===== 应急 ===== -->
<section class="max-w-7xl mx-auto px-6 py-8">
  <div class="bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-3xl p-8">
    <h3 class="text-2xl font-bold mb-4">🆘 应急联系卡（建议截图保存）</h3>
    <div class="grid md:grid-cols-3 gap-4 text-sm">
      <div class="bg-white/10 backdrop-blur rounded-xl p-4">
        <div class="font-bold mb-2">🇨🇳 中国通用</div>
        <div>领事保护 24h：+86-10-12308</div>
        <div>驻韩大使馆：+82-2-738-1038</div>
        <div>驻日大使馆：+81-3-3403-3380</div>
      </div>
      <div class="bg-white/10 backdrop-blur rounded-xl p-4">
        <div class="font-bold mb-2">🇰🇷 韩国</div>
        <div>报警 112 / 急救 119</div>
        <div>中文求助 24h：1330</div>
      </div>
      <div class="bg-white/10 backdrop-blur rounded-xl p-4">
        <div class="font-bold mb-2">🇯🇵 日本</div>
        <div>报警 110 / 急救 119</div>
        <div>中文医疗：+81-3-5285-8088</div>
      </div>
    </div>
  </div>
</section>
`;

  // 渲染预算饼图
  setTimeout(() => {
    const ctx = document.getElementById('budgetChart');
    if (!ctx) return;
    new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: budget.map(b => b.name),
        datasets: [{
          data: budget.map(b => b.a),
          backgroundColor: ['#f472b6', '#fb923c', '#60a5fa', '#34d399', '#a78bfa', '#fbbf24', '#f87171', '#38bdf8', '#c084fc'],
          borderWidth: 2, borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'right', labels: { font: { size: 11 } } },
          tooltip: {
            callbacks: {
              label: function(ctx) {
                const total = ctx.dataset.data.reduce((a,b) => a+b, 0);
                const pct = ((ctx.parsed / total) * 100).toFixed(1);
                return ctx.label + ': ¥' + ctx.parsed + ' (' + pct + '%)';
              }
            }
          }
        }
      }
    });
  }, 100);

  // 渲染打包清单
  renderPackingList();
}

// ========== 绑定生成按钮 ==========
document.getElementById('btnGenerate').addEventListener('click', function() {
  const collected = collectParams();
  if (!collected) return;

  // 🆕 方向 auto：先对比两种方向，选便宜的
  if (collected.direction === 'auto') {
    const krAP = resolveAirport(collected.krAirport, collected.cityA, collected.cityB, 'kr');
    const jpAP = resolveAirport(collected.jpAirport, collected.cityA, collected.cityB, 'jp');
    const cmp = compareDirections(collected.cityA, collected.cityB, krAP, jpAP);
    collected.direction = cmp.cheaper;
    collected._directionCompare = cmp;
    showToast && showToast(`💰 已选 ${cmp.cheaper === 'forward' ? '🇰🇷先韩后日' : '🇯🇵先日后韩'}（省 ¥${Math.abs(cmp.forward.twoPax - cmp.reverse.twoPax)}）`);
  }

  // 🆕 浮动窗口模式：自动扫描窗口内最便宜的起飞日
  if (collected.dateMode === 'flex') {
    const bestStart = findCheapestStartDate(collected);
    if (bestStart && bestStart !== collected.startDate) {
      collected._originalStart = collected.startDate;
      collected.startDate = bestStart;
      const newEnd = new Date(bestStart);
      newEnd.setDate(newEnd.getDate() + collected.totalDays - 1);
      collected.endDate = newEnd.toISOString().split('T')[0];
      showToast && showToast(`📅 已自动选最便宜起飞日：${bestStart}`);
    }
  }

  const plan = generatePlan(collected);
  CURRENT_PLAN = plan;
  renderPlan(plan);

  // 🆕 写入 URL
  updateShareUrl(collected);

  setTimeout(() => {
    document.getElementById('flights').scrollIntoView({ behavior: 'smooth' });
  }, 300);
});

// 🆕 解析「auto」机场为具体 IATA
function resolveAirport(code, cityA, cityB, side) {
  if (code && code !== 'auto') return code;
  const best = findCheapestRoute(cityA, cityB);
  return side === 'kr' ? best.kr : best.jp;
}

// 🆕 扫描窗口内所有可能的起飞日，找最便宜（基于星期几规律）
function findCheapestStartDate(params) {
  const winStart = new Date(document.getElementById('startDate').value);
  const winEnd = new Date(document.getElementById('endDate').value);
  const total = params.totalDays;

  // 最大可起飞日 = 窗口末 - 总天数 + 1
  const lastPossible = new Date(winEnd);
  lastPossible.setDate(lastPossible.getDate() - total + 1);
  if (lastPossible < winStart) return params.startDate; // 窗口不够大

  // 机票真实规律：周二/周三/周六飞便宜，周五/周日贵
  // 因为我们的数据库没按日期变价，用星期几折扣因子做近似
  const dayFactor = { 0: 1.10, 1: 0.98, 2: 0.90, 3: 0.92, 4: 1.00, 5: 1.15, 6: 0.93 };
  // 并结合节日邻近：10/1-10/7 是国庆，最贵
  function isGoldenWeek(d) {
    const m = d.getMonth() + 1, day = d.getDate(), y = d.getFullYear();
    return y === 2026 && m === 10 && day >= 1 && day <= 7;
  }

  let bestDate = null;
  let bestScore = Infinity;
  for (let d = new Date(winStart); d <= lastPossible; d.setDate(d.getDate() + 1)) {
    // 考虑整个行程覆盖的日子
    let score = 0;
    for (let i = 0; i < total; i++) {
      const cur = new Date(d);
      cur.setDate(cur.getDate() + i);
      const base = dayFactor[cur.getDay()] || 1;
      const gw = isGoldenWeek(cur) ? 1.5 : 1;
      score += base * gw;
    }
    // 起飞日权重加倍
    score += dayFactor[d.getDay()] * 2;
    if (isGoldenWeek(d)) score += 3;
    if (score < bestScore) {
      bestScore = score;
      bestDate = new Date(d);
    }
  }
  return bestDate ? bestDate.toISOString().split('T')[0] : params.startDate;
}

// 🆕 收集参数 + 自动调整日期（替代旧的硬性校验）
function collectParams() {
  const totalDays = parseInt(document.getElementById('totalDaysInput').value) || 11;
  const krNights = parseInt(document.getElementById('daysKR').value) || 4;
  const jpNights = totalDays - krNights;

  let startDate = document.getElementById('startDate').value;
  let endDate = document.getElementById('endDate').value;

  if (!startDate || !endDate) {
    showToast && showToast('⚠️ 请选择日期窗口');
    return null;
  }

  // 🆕 浮动窗口模式：自动从窗口中找一段最便宜的连续 totalDays
  if (DATE_MODE === 'flex') {
    const winStart = new Date(startDate);
    const winEnd = new Date(endDate);
    const winSpan = Math.round((winEnd - winStart) / 86400000) + 1;

    if (winSpan < totalDays) {
      // 窗口太小，自动扩展窗口到容纳总天数
      const newEnd = new Date(winStart);
      newEnd.setDate(newEnd.getDate() + totalDays - 1);
      endDate = newEnd.toISOString().split('T')[0];
      showToast && showToast(`📅 已扩展窗口至 ${endDate}`);
    } else if (winSpan > totalDays) {
      // 窗口大于行程天数 → 默认从 winStart 开始（用户可在价格日历选其他起点）
      const realEnd = new Date(winStart);
      realEnd.setDate(realEnd.getDate() + totalDays - 1);
      // 不修改 input，只在 params 里改实际行程日
      startDate = winStart.toISOString().split('T')[0];
      endDate = realEnd.toISOString().split('T')[0];
    }
  } else {
    // 固定模式：以输入的 totalDays 为准，自动调整 endDate
    const start = new Date(startDate);
    const newEnd = new Date(start);
    newEnd.setDate(newEnd.getDate() + totalDays - 1);
    endDate = newEnd.toISOString().split('T')[0];
    document.getElementById('endDate').value = endDate;
  }

  return {
    startDate,
    endDate,
    cityA: document.getElementById('cityA').value,
    cityB: document.getElementById('cityB').value,
    style: document.getElementById('style').value,
    daysKR: krNights,
    daysJP: jpNights,
    krAirport: document.getElementById('krAirport').value,
    jpAirport: document.getElementById('jpAirport').value,
    useFerry: document.getElementById('useFerry').checked,
    totalDays,
    dateMode: DATE_MODE,
    direction: document.getElementById('direction')?.value || 'auto'
  };
}

// 🆕 更新分享 URL
function updateShareUrl(params) {
  const qs = new URLSearchParams({
    start: document.getElementById('startDate').value,
    end: document.getElementById('endDate').value,
    cityA: params.cityA,
    cityB: params.cityB,
    kr: params.krAirport,
    jp: params.jpAirport,
    dir: document.getElementById('direction')?.value || 'auto',
    style: params.style,
    krNights: params.daysKR,
    total: params.totalDays,
    mode: params.dateMode,
    ferry: params.useFerry ? '1' : '0'
  });
  const newUrl = `${window.location.pathname}?${qs.toString()}`;
  window.history.replaceState(null, '', newUrl);
}

// 🆕 价格对比日历：列出窗口内不同天数组合的总价
document.getElementById('btnPriceCalendar').addEventListener('click', function() {
  renderPriceCalendar();
});

function renderPriceCalendar() {
  const params = collectParams();
  if (!params) return;

  const total = params.totalDays;
  const container = document.getElementById('priceCalendar');

  // 🆕 两个方向的对比（先韩 vs 先日）
  const krAP = resolveAirport(params.krAirport, params.cityA, params.cityB, 'kr');
  const jpAP = resolveAirport(params.jpAirport, params.cityA, params.cityB, 'jp');
  const dirCmp = compareDirections(params.cityA, params.cityB, krAP, jpAP);

  // 🆕 计算两个方向下，不同天数组合的总价
  const calcCombos = (direction) => {
    const combos = [];
    for (let krN = 2; krN <= total - 2; krN++) {
      const jpN = total - krN;
      const p = { ...params, daysKR: krN, daysJP: jpN, direction };
      const plan = generatePlan(p);
      let flightTotal = 0;
      ['seg1', 'seg2', 'seg3'].forEach(seg => {
        ['A', 'B', 'joint'].forEach(side => {
          const s = plan.flights?.[seg]?.[side];
          if (!s) return;
          if (s.options && s.options.length) {
            const prices = s.options.filter(o => o.price).map(o => o.price);
            if (prices.length) {
              const minPrice = Math.min(...prices);
              flightTotal += side === 'joint' ? minPrice * 2 : minPrice;
            } else {
              flightTotal += side === 'joint' ? s.price.min * 2 : s.price.min;
            }
          } else if (s.price) {
            flightTotal += side === 'joint' ? s.price.min * 2 : s.price.min;
          }
        });
      });
      const hotelTotal = (krN * 600 + (jpN - 1) * 800) * 2;
      combos.push({ krN, jpN, flightCost: flightTotal, hotelCost: hotelTotal, grandTotal: flightTotal + hotelTotal });
    }
    return combos;
  };

  const forwardCombos = calcCombos('forward');
  const reverseCombos = calcCombos('reverse');
  const currentDir = params.direction === 'auto' ? dirCmp.cheaper : params.direction;
  const activeCombos = currentDir === 'reverse' ? reverseCombos : forwardCombos;

  // 价格梯度：最便宜→最贵，计算每个 combo 的相对位置
  const minPrice = Math.min(...activeCombos.map(c => c.grandTotal));
  const maxPrice = Math.max(...activeCombos.map(c => c.grandTotal));
  const cheapest = activeCombos.find(c => c.grandTotal === minPrice);
  const currentKR = parseInt(document.getElementById('daysKR').value);

  const priceColor = (price) => {
    if (maxPrice === minPrice) return { bg: '#dcfce7', border: '#86efac', text: '#166534' };
    const ratio = (price - minPrice) / (maxPrice - minPrice);
    if (ratio < 0.2) return { bg: '#dcfce7', border: '#22c55e', text: '#166534' }; // 绿
    if (ratio < 0.4) return { bg: '#d9f99d', border: '#84cc16', text: '#3f6212' }; // 黄绿
    if (ratio < 0.6) return { bg: '#fef3c7', border: '#eab308', text: '#854d0e' }; // 黄
    if (ratio < 0.8) return { bg: '#fed7aa', border: '#f97316', text: '#9a3412' }; // 橙
    return { bg: '#fecaca', border: '#ef4444', text: '#991b1b' };                   // 红
  };

  const renderCell = (c, isActiveCombos) => {
    const colors = priceColor(c.grandTotal);
    const isCheapest = c.grandTotal === minPrice && isActiveCombos;
    const isSelected = c.krN === currentKR && isActiveCombos;
    return `
      <div class="price-cal-cell" onclick="applyCombo(${c.krN}, ${c.jpN})"
           style="background:${colors.bg};border-color:${colors.border};color:${colors.text}">
        <div class="text-xs font-bold mb-1">🇰🇷 ${c.krN} <span class="opacity-50">/</span> 🇯🇵 ${c.jpN} 晚</div>
        <div class="text-xl font-black" style="color:${colors.text}">¥${c.grandTotal.toLocaleString()}</div>
        <div class="text-xs opacity-80 mt-1">机票 ¥${c.flightCost.toLocaleString()}</div>
        <div class="text-xs opacity-80">酒店 ¥${c.hotelCost.toLocaleString()}</div>
        ${isCheapest ? '<div class="mt-1 text-xs font-black">💰 最便宜</div>' : ''}
        ${isSelected && !isCheapest ? '<div class="mt-1 text-xs font-bold">📍 当前</div>' : ''}
      </div>`;
  };

  // 方向对比小块
  const forwardMin = Math.min(...forwardCombos.map(c => c.grandTotal));
  const reverseMin = Math.min(...reverseCombos.map(c => c.grandTotal));
  const diff = Math.abs(forwardMin - reverseMin);
  const cheaperDir = forwardMin <= reverseMin ? 'forward' : 'reverse';

  container.innerHTML = `
    <div class="bg-white rounded-2xl shadow-lg border-2 border-green-200 p-5">
      <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 class="text-lg font-bold text-gray-800">📊 ${total} 天行程 · 精确价格对比（双人含税）</h3>
        <button onclick="document.getElementById('priceCalendar').classList.add('hidden')" class="text-gray-500 hover:text-gray-700 text-xs">✕ 收起</button>
      </div>

      <!-- 🆕 方向对比块 -->
      <div class="grid md:grid-cols-2 gap-3 mb-4">
        <div onclick="switchDirection('forward')" class="p-3 rounded-xl cursor-pointer transition-all ${currentDir === 'forward' ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-2 border-purple-500 shadow-lg' : 'bg-gray-50 border-2 border-gray-200 hover:border-purple-300'}">
          <div class="flex items-center justify-between mb-1">
            <div class="font-bold text-sm">🇰🇷 先韩后日</div>
            ${cheaperDir === 'forward' ? '<span class="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">💰 便宜</span>' : ''}
            ${currentDir === 'forward' ? '<span class="bg-purple-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">当前</span>' : ''}
          </div>
          <div class="text-xl font-black text-purple-700">¥${forwardMin.toLocaleString()}</div>
          <div class="text-xs text-gray-500">${AIRPORTS[params.cityA]?.city} → ${AIRPORTS[krAP]?.city} → ${AIRPORTS[jpAP]?.city} → 返程</div>
        </div>
        <div onclick="switchDirection('reverse')" class="p-3 rounded-xl cursor-pointer transition-all ${currentDir === 'reverse' ? 'bg-gradient-to-br from-pink-100 to-purple-100 border-2 border-purple-500 shadow-lg' : 'bg-gray-50 border-2 border-gray-200 hover:border-purple-300'}">
          <div class="flex items-center justify-between mb-1">
            <div class="font-bold text-sm">🇯🇵 先日后韩</div>
            ${cheaperDir === 'reverse' ? '<span class="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">💰 便宜</span>' : ''}
            ${currentDir === 'reverse' ? '<span class="bg-purple-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">当前</span>' : ''}
          </div>
          <div class="text-xl font-black text-purple-700">¥${reverseMin.toLocaleString()}</div>
          <div class="text-xs text-gray-500">${AIRPORTS[params.cityA]?.city} → ${AIRPORTS[jpAP]?.city} → ${AIRPORTS[krAP]?.city} → 返程</div>
        </div>
      </div>
      <div class="text-xs text-gray-600 mb-3 text-center">
        💡 两方向差价：<strong class="text-pink-600">¥${diff.toLocaleString()}</strong>
        ${diff > 500 ? `（建议选 <strong>${cheaperDir === 'forward' ? '先韩后日' : '先日后韩'}</strong> 省 ¥${diff}）` : '（差价不大，行程体验优先）'}
      </div>

      <div class="border-t border-gray-200 pt-3">
        <div class="text-sm font-bold text-gray-700 mb-2">${currentDir === 'forward' ? '🇰🇷 先韩后日' : '🇯🇵 先日后韩'}方向下的天数组合 <span class="text-xs text-gray-500 font-normal">（颜色越绿越便宜）</span></div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
          ${activeCombos.map(c => renderCell(c, true)).join('')}
        </div>
      </div>

      <div class="mt-4 p-3 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl text-sm">
        <strong class="text-green-700">🎯 最优推荐：</strong>
        ${currentDir === 'forward' ? '🇰🇷 先韩后日' : '🇯🇵 先日后韩'} ·
        🇰🇷 <strong>${cheapest.krN}</strong> 晚 + 🇯🇵 <strong>${cheapest.jpN}</strong> 晚，
        总价 <strong class="text-pink-600 text-lg">¥${cheapest.grandTotal.toLocaleString()}</strong>（双人）
        <button onclick="applyCombo(${cheapest.krN}, ${cheapest.jpN})" class="ml-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold px-3 py-1 rounded-full">⚡ 一键应用</button>
      </div>

      ${DATE_MODE === 'flex' ? `
      <div class="mt-2 text-xs text-gray-500 flex items-center gap-2">
        💡 浮动窗口模式：系统会在窗口 <strong>${document.getElementById('startDate').value}</strong> ~ <strong>${document.getElementById('endDate').value}</strong> 内，
        <strong class="text-purple-600">自动选机票最便宜的起飞日</strong>（避开国庆高价段）
      </div>` : ''}

      <!-- 价格色阶图例 -->
      <div class="mt-3 flex items-center gap-3 text-xs flex-wrap">
        <span class="text-gray-600">💰 价格梯度：</span>
        <span class="px-2 py-0.5 rounded" style="background:#dcfce7;color:#166534">最便宜</span>
        <span class="px-2 py-0.5 rounded" style="background:#d9f99d;color:#3f6212">便宜</span>
        <span class="px-2 py-0.5 rounded" style="background:#fef3c7;color:#854d0e">中等</span>
        <span class="px-2 py-0.5 rounded" style="background:#fed7aa;color:#9a3412">稍贵</span>
        <span class="px-2 py-0.5 rounded" style="background:#fecaca;color:#991b1b">最贵</span>
      </div>
    </div>
  `;
  container.classList.remove('hidden');
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 🆕 切换方向并重新渲染
function switchDirection(dir) {
  const dirSel = document.getElementById('direction');
  if (dirSel) dirSel.value = dir;
  renderPriceCalendar();
}

// 🆕 查实时价（点击按钮触发）
async function queryRealPrice(btn, from, to, date) {
  const originalHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="inline-block animate-spin">⏳</span> 查询中...';
  btn.className = 'bg-blue-500 text-white text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap';

  try {
    const data = await fetchRealPrice(from, to, date);
    if (data && data.price) {
      // 成功拿到真实价
      btn.className = 'bg-green-100 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap';
      btn.innerHTML = `✅ 真实：¥${data.price.toLocaleString()}${data.flight ? ' · ' + data.flight : ''}${data.stops ? ' · ' + data.stops + '次中转' : ''}`;
      btn.title = `来源：${data.source || 'Kiwi.com'} · ${data.updated || '刚刚更新'}`;
      btn.disabled = true;
      // 如果有 Kiwi 的 booking_url，追加一个"立即预订"按钮
      if (data.booking_url && !btn.nextElementSibling?.classList?.contains('kiwi-book-btn')) {
        const bookBtn = document.createElement('a');
        bookBtn.href = data.booking_url;
        bookBtn.target = '_blank';
        bookBtn.className = 'kiwi-book-btn bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xs font-bold px-3 py-1.5 rounded-full hover:shadow-lg transition-all ml-2 whitespace-nowrap';
        bookBtn.innerHTML = '🎫 立即预订';
        btn.parentNode.insertBefore(bookBtn, btn.nextSibling);
      }
    } else if (data && data.fallback) {
      // API 未配置，给出跳转官网
      btn.className = 'bg-yellow-400 hover:bg-yellow-500 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap cursor-pointer';
      btn.innerHTML = '⚠️ 未配 API · 点跳 Skyscanner';
      btn.onclick = () => window.open(data.fallback.skyscanner, '_blank');
      btn.disabled = false;
    } else {
      // 请求失败 → 降级跳 Skyscanner
      const url = `https://www.skyscanner.net/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${date.replace(/-/g,'').slice(2)}/`;
      btn.className = 'bg-yellow-400 hover:bg-yellow-500 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap cursor-pointer';
      btn.innerHTML = '🔗 点击查 Skyscanner 实时价';
      btn.onclick = () => window.open(url, '_blank');
      btn.disabled = false;
    }
  } catch (err) {
    btn.innerHTML = '❌ 查询失败';
    btn.className = 'bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap';
    setTimeout(() => { btn.innerHTML = originalHtml; btn.disabled = false; btn.className = 'bg-gradient-to-r from-green-500 to-teal-500 text-white text-xs font-bold px-3 py-1.5 rounded-full hover:shadow-lg transition-all whitespace-nowrap'; }, 3000);
  }
}

// 🆕 一键应用某个天数组合
function applyCombo(krN, jpN) {
  document.getElementById('totalDaysInput').value = krN + jpN;
  document.getElementById('krNightsSlider').max = Math.max(2, krN + jpN - 2);
  document.getElementById('krNightsSlider').value = krN;
  syncFromSlider();
  applyDateMode();
  showToast && showToast(`✅ 已应用：🇰🇷${krN} + 🇯🇵${jpN} 晚`);
  setTimeout(() => document.getElementById('btnGenerate').click(), 300);
}

// 🆕 AI 智能推荐最便宜组合（展示 Top 3 候选）
document.getElementById('btnSmartRecommend').addEventListener('click', function() {
  const cityA = document.getElementById('cityA').value;
  const cityB = document.getElementById('cityB').value;

  // 获取所有组合排序
  const ranked = rankAllCombinations(cityA, cityB);
  const top3 = ranked.slice(0, 3);
  const cheapest = top3[0];

  // 自动填最便宜
  document.getElementById('krAirport').value = cheapest.kr;
  document.getElementById('jpAirport').value = cheapest.jp;

  // 在下方展示 Top 3 对比
  renderRecommendedTop3(ranked);

  showToast && showToast(`✨ ${top3[0].krCity} + ${top3[0].jpCity}（¥${cheapest.total.toLocaleString()}）已选中，下方展示 Top 候选`);

  setTimeout(() => document.getElementById('btnGenerate').click(), 600);
});

// 🆕 渲染 AI 推荐的 Top 候选
function renderRecommendedTop3(ranked) {
  const top6 = ranked.slice(0, 6);
  const maxPrice = top6[top6.length - 1].total;
  const minPrice = top6[0].total;

  const container = document.getElementById('priceCalendar');
  container.classList.remove('hidden');

  const priceColor = (price) => {
    const ratio = (price - minPrice) / Math.max(1, maxPrice - minPrice);
    if (ratio < 0.15) return { bg: '#dcfce7', border: '#22c55e', text: '#166534' };
    if (ratio < 0.35) return { bg: '#d9f99d', border: '#84cc16', text: '#3f6212' };
    if (ratio < 0.6) return { bg: '#fef3c7', border: '#eab308', text: '#854d0e' };
    if (ratio < 0.85) return { bg: '#fed7aa', border: '#f97316', text: '#9a3412' };
    return { bg: '#fecaca', border: '#ef4444', text: '#991b1b' };
  };

  container.innerHTML = `
    <div class="bg-white rounded-2xl shadow-lg border-2 border-yellow-300 p-5">
      <div class="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 class="text-lg font-bold text-gray-800">✨ AI 为你排出的 Top 6 最便宜目的地组合</h3>
        <button onclick="document.getElementById('priceCalendar').classList.add('hidden')" class="text-gray-500 hover:text-gray-700 text-xs">✕</button>
      </div>
      <div class="text-xs text-gray-600 mb-3">
        💡 基于全部 <strong>3 个韩国机场 × 6 个日本机场 = 18 种组合</strong> 的总价对比（不只是首尔！）
      </div>
      <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
        ${top6.map((c, i) => {
          const colors = priceColor(c.total);
          const isBest = i === 0;
          const diff = c.total - top6[0].total;
          const diffLabel = isBest
            ? '<div class="mt-1 text-xs font-black">💰 最便宜基准</div>'
            : `<div class="mt-1 text-xs font-bold">比 TOP1 贵 <span class="text-red-600">¥${diff.toLocaleString()}</span></div>`;
          return `
            <div onclick="applyCityCombo('${c.kr}', '${c.jp}')"
                 class="p-3 rounded-xl cursor-pointer transition-all border-2 hover:scale-105"
                 style="background:${colors.bg};border-color:${colors.border};color:${colors.text}">
              <div class="flex items-center justify-between mb-1">
                <div class="text-xs font-bold">${isBest ? '🏆 TOP 1' : `#${i+1}`}</div>
                ${isBest ? '<span class="bg-yellow-400 text-gray-900 text-xs px-1.5 py-0.5 rounded-full font-bold">💰 最便宜</span>' : ''}
              </div>
              <div class="font-bold text-sm mb-1">🇰🇷 ${c.krCity} → 🇯🇵 ${c.jpCity}</div>
              <div class="text-2xl font-black" style="color:${colors.text}">¥${c.total.toLocaleString()}</div>
              <div class="text-xs opacity-70 mt-1">双人机票估算</div>
              ${diffLabel}
              <button class="mt-2 w-full bg-white/60 hover:bg-white text-xs font-bold py-1 rounded">⚡ 应用此方案</button>
            </div>`;
        }).join('')}
      </div>
      <div class="mt-3 text-xs text-gray-500">
        ⚠️ 估算基于距离+历史价格，<strong>实际价格请点具体机票卡片的各平台比价</strong>
      </div>
    </div>
  `;
  container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// 🆕 应用某个机场组合
function applyCityCombo(kr, jp) {
  document.getElementById('krAirport').value = kr;
  document.getElementById('jpAirport').value = jp;
  const krCity = AIRPORTS[kr]?.city || kr;
  const jpCity = AIRPORTS[jp]?.city || jp;
  showToast && showToast(`✅ 已选：${krCity} + ${jpCity}`);
  setTimeout(() => document.getElementById('btnGenerate').click(), 300);
}

// 🆕 快捷路线
function renderQuickRoutes() {
  const container = document.getElementById('quickRoutes');
  if (!container) return;
  container.innerHTML = Object.entries(RECOMMENDED_ROUTES).map(([key, route]) => `
    <button onclick="applyRoute('${key}')" class="bg-white hover:bg-pink-100 border border-pink-300 text-pink-700 px-3 py-1.5 rounded-full text-xs font-bold transition-all">
      ${route.label}
    </button>
  `).join('');
}

function applyRoute(key) {
  const route = RECOMMENDED_ROUTES[key];
  if (!route) return;
  document.getElementById('krAirport').value = route.kr;
  document.getElementById('jpAirport').value = route.jp;
  if (route.extra === 'PUS') {
    document.getElementById('useFerry').checked = true;
  }
  showToast && showToast(`🔥 已应用：${route.label}\n${route.tips || ''}`);
  setTimeout(() => document.getElementById('btnGenerate').click(), 500);
}

// ========== 初始化 ==========
initDateInputs();
setupAutoSync();
renderQuickRoutes();
document.getElementById('btnGenerate').click();
