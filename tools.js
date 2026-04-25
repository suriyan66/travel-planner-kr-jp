// ========== 🆕 工具模块 ==========

// ===== 1. 实时汇率换算器 =====
let RATES = { KRW: 188, JPY: 21.35, USD: 0.138 }; // 备用汇率（相对CNY）

async function loadRates() {
  const status = document.getElementById('currencyStatus');
  try {
    // 使用免费公开汇率 API
    const res = await fetch('https://open.er-api.com/v6/latest/CNY');
    const data = await res.json();
    if (data.result === 'success') {
      RATES = {
        KRW: data.rates.KRW,
        JPY: data.rates.JPY,
        USD: data.rates.USD
      };
      status.innerHTML = `✅ 实时汇率（${data.time_last_update_utc?.split(' ').slice(0,4).join(' ') || '最新'}）`;
    } else throw new Error();
  } catch (e) {
    status.innerHTML = `⚠️ 在线汇率加载失败，使用备用汇率（${new Date().toLocaleDateString()}）`;
  }
  renderQuickConvert();
  updateCurrencyInputs('cny');
}

function renderQuickConvert() {
  const q = document.getElementById('quickConvert');
  if (!q) return;
  q.innerHTML = `
    <div>💴 ¥1 CNY ≈ ₩${RATES.KRW.toFixed(2)} / ¥${RATES.JPY.toFixed(2)} JPY / $${RATES.USD.toFixed(3)}</div>
    <div>💴 ¥100 CNY ≈ ₩${Math.round(RATES.KRW*100)} / ¥${Math.round(RATES.JPY*100)} JPY</div>
    <div>🇰🇷 韩国一餐 ₩20,000 ≈ ¥${(20000/RATES.KRW).toFixed(0)}</div>
    <div>🇯🇵 日本拉面 ¥1,500 JPY ≈ ¥${(1500/RATES.JPY).toFixed(0)}</div>
  `;
}

function updateCurrencyInputs(changed) {
  const cny = document.getElementById('cnyInput');
  const krw = document.getElementById('krwInput');
  const jpy = document.getElementById('jpyInput');
  const usd = document.getElementById('usdInput');
  if (!cny || !krw || !jpy || !usd) return;

  let val = 0;
  if (changed === 'cny') val = parseFloat(cny.value) || 0;
  else if (changed === 'krw') val = (parseFloat(krw.value) || 0) / RATES.KRW;
  else if (changed === 'jpy') val = (parseFloat(jpy.value) || 0) / RATES.JPY;
  else if (changed === 'usd') val = (parseFloat(usd.value) || 0) / RATES.USD;

  if (changed !== 'cny') cny.value = val.toFixed(2);
  if (changed !== 'krw') krw.value = (val * RATES.KRW).toFixed(0);
  if (changed !== 'jpy') jpy.value = (val * RATES.JPY).toFixed(0);
  if (changed !== 'usd') usd.value = (val * RATES.USD).toFixed(2);
}

// 绑定汇率事件
function setupCurrency() {
  ['cny', 'krw', 'jpy', 'usd'].forEach(k => {
    const input = document.getElementById(k + 'Input');
    if (input) input.addEventListener('input', () => updateCurrencyInputs(k));
  });
}

// ===== 2. iCal 日历导出 =====
function downloadICS() {
  if (!CURRENT_PLAN) {
    showToast && showToast('⚠️ 请先生成行程');
    return;
  }

  const { dailyPlans, flights } = CURRENT_PLAN;
  const now = new Date();
  const dtstamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

  let ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AI旅游规划//KR-JP Trip//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:韩日联游行程',
    'X-WR-TIMEZONE:Asia/Shanghai',
    'X-WR-CALDESC:AI生成的韩日联游完整行程'
  ];

  // 每日大事件
  dailyPlans.forEach((d, idx) => {
    const dateStr = d.date.split(' ')[0].replace(/-/g, '');
    const dateNext = new Date(d.date.split(' ')[0]);
    dateNext.setDate(dateNext.getDate() + 1);
    const dateNextStr = dateNext.toISOString().split('T')[0].replace(/-/g, '');

    // 每天一个全天事件
    const uid = `day${d.day}-${Date.now()}@kr-jp-trip`;
    const desc = d.dual
      ? `A路线: ${d.a.map(i => `${i.t} ${stripHTML(i.d)}`).join('\\n')}\\n\\nB路线: ${d.b.map(i => `${i.t} ${stripHTML(i.d)}`).join('\\n')}`
      : d.items.map(i => `${i.t} ${stripHTML(i.d)}`).join('\\n');

    ics.push(
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART;VALUE=DATE:${dateStr}`,
      `DTEND;VALUE=DATE:${dateNextStr}`,
      `SUMMARY:Day ${d.day} · ${d.title}`,
      `DESCRIPTION:${desc}\\n\\n💰 ${d.budget}`,
      'LOCATION:韩国/日本',
      `CATEGORIES:旅游`,
      'END:VEVENT'
    );

    // 航班单独加时间事件
    if (d.day === 1) {
      // 出发日航班（A + B）
      const fA = flights.seg1.A.options[0];
      const fB = flights.seg1.B.options[0];
      if (fA) addFlightEvent(ics, d.date.split(' ')[0], fA, flights.seg1.A.from, 'ICN', 'A 起飞', uid + '-A', dtstamp);
      if (fB) addFlightEvent(ics, d.date.split(' ')[0], fB, flights.seg1.B.from, 'ICN', 'B 起飞', uid + '-B', dtstamp);
    }
    if (d.title.includes('转场')) {
      const f = flights.seg2.joint.options[0];
      if (f) addFlightEvent(ics, d.date.split(' ')[0], f, 'ICN', 'NRT', '韩→日 转场', uid + '-T', dtstamp);
    }
    if (d.title.includes('返程')) {
      const fA = flights.seg3.A.options[0];
      const fB = flights.seg3.B.options[0];
      if (fA) addFlightEvent(ics, d.date.split(' ')[0], fA, 'NRT', flights.seg3.A.to, 'A 返程', uid + '-RA', dtstamp);
      if (fB) addFlightEvent(ics, d.date.split(' ')[0], fB, 'NRT', flights.seg3.B.to, 'B 返程', uid + '-RB', dtstamp);
    }
  });

  ics.push('END:VCALENDAR');

  const blob = new Blob([ics.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `韩日联游_${CURRENT_PLAN.arriveDate}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast && showToast('📅 日历文件已下载！双击打开即可导入系统日历');
}

function addFlightEvent(ics, date, flight, from, to, title, uid, dtstamp) {
  const dep = flight.dep.replace(/\+1$/, '');
  const [h, m] = dep.split(':');
  const dateStr = date.replace(/-/g, '');
  const dtstart = `${dateStr}T${h}${m}00`;
  const arrTime = flight.arr.replace(/\+1$/, '');
  const [ah, am] = arrTime.split(':');
  let arrDateStr = dateStr;
  if (flight.arr.includes('+1')) {
    const nd = new Date(date); nd.setDate(nd.getDate() + 1);
    arrDateStr = nd.toISOString().split('T')[0].replace(/-/g, '');
  }
  const dtend = `${arrDateStr}T${ah}${am}00`;

  ics.push(
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=Asia/Shanghai:${dtstart}`,
    `DTEND;TZID=Asia/Shanghai:${dtend}`,
    `SUMMARY:✈️ ${flight.no} ${title} (${from}→${to})`,
    `DESCRIPTION:${flight.airline} ${flight.no}\\n${from} ${flight.dep} → ${to} ${flight.arr}\\n时长: ${flight.duration}`,
    `LOCATION:${from} 机场`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:航班 ${flight.no} 即将起飞`,
    'TRIGGER:-PT3H',
    'END:VALARM',
    'END:VEVENT'
  );
}

function stripHTML(s) {
  return s.replace(/<[^>]+>/g, '').replace(/[\r\n]/g, ' ');
}

// ===== 3. 交互式打包清单 =====
const PACKING_DATA = {
  '🛂 证件与票据（出发前检查）': [
    '护照（有效期 ≥ 6 个月）',
    '韩国签证页 + 打印件',
    '日本签证页 + 打印件',
    '身份证（作为备份）',
    '机票电子行程单（4 段，打印 + 邮箱保存）',
    '酒店预订确认单',
    '旅行保险保单',
    '证件照 2 寸 × 6 张（应急补办）'
  ],
  '💰 支付与现金': [
    '韩元现金 ¥1,000-2,000',
    '日元现金 ¥1,000-2,000',
    '美金 $100 应急',
    'Visa/Master 信用卡 ×2',
    '银联卡 ×1',
    '微信/支付宝已充值'
  ],
  '📱 电子设备': [
    '手机 + 充电器 + 充电宝（≤100Wh）',
    '转换插头（韩=C/F 型 / 日=A 型）',
    'eSIM 已安装（Airalo 亚洲包）',
    '耳机 / AirPods',
    '相机 + 备用电池 + 存储卡',
    '数据线 ×2'
  ],
  '👕 衣物（9-10 月韩日）': [
    'T恤/衬衫 ×5 件',
    '薄外套 / 卫衣 ×2 件',
    '长裤 ×3 条',
    '内衣/袜子 ×6 套',
    '睡衣 ×1 套',
    '舒适步行鞋 ×1 双',
    '拖鞋 ×1 双',
    '雨伞 / 折叠雨衣'
  ],
  '🧴 洗护用品（可当地买）': [
    '牙刷+牙膏（旅行装）',
    '洗发水+沐浴露（小瓶≤100ml）',
    '护肤品（小包装）',
    '防晒霜 SPF50+',
    '化妆品（液体≤100ml）',
    '毛巾（薄款）'
  ],
  '💊 药品（强烈建议）': [
    '晕车药',
    '肠胃药（水土不服）',
    '感冒药',
    '创可贴+消毒棉片',
    '过敏药（如适用）',
    '个人常用药（带英文说明书）'
  ],
  '🎒 其他实用': [
    '行李箱 20 寸 / 24 寸（廉航注意重量）',
    '双肩包（白天用）',
    '束口袋 / 收纳袋 ×3',
    '保温杯',
    '眼罩+耳塞（飞机用）',
    '小零食 / 能量棒'
  ],
  '🛍️ 购物必备': [
    '退税单文件夹（日本必备）',
    '透明密封袋（日本退税要求）',
    '伴手礼清单（列好要买什么）',
    '家里地址英文版（寄邮递用）'
  ]
};

function renderPackingList() {
  const container = document.getElementById('packingList');
  if (!container) return;

  const saved = JSON.parse(localStorage.getItem('packing') || '{}');

  let totalCount = 0, checkedCount = 0;
  const html = Object.entries(PACKING_DATA).map(([category, items]) => {
    const catChecked = items.filter(i => saved[category + '::' + i]).length;
    const pct = Math.round((catChecked / items.length) * 100);
    totalCount += items.length;
    checkedCount += catChecked;

    return `
      <div class="packing-category">
        <div class="flex items-center justify-between mb-2">
          <h3 class="font-bold">${category}</h3>
          <span class="text-xs text-gray-500">${catChecked}/${items.length}</span>
        </div>
        <div class="packing-progress-bar"><div class="packing-progress-fill" style="width: ${pct}%"></div></div>
        <div class="grid md:grid-cols-2 gap-1 mt-3">
          ${items.map(item => {
            const key = category + '::' + item;
            const checked = saved[key];
            return `
              <div class="packing-item ${checked ? 'checked' : ''}" onclick="togglePacking('${key.replace(/'/g, "\\'")}', this)">
                <input type="checkbox" ${checked ? 'checked' : ''}/>
                <label class="flex-1 cursor-pointer text-sm">${item}</label>
              </div>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  container.innerHTML = html;
  updatePackingOverall(checkedCount, totalCount);
}

function togglePacking(key, el) {
  const saved = JSON.parse(localStorage.getItem('packing') || '{}');
  saved[key] = !saved[key];
  localStorage.setItem('packing', JSON.stringify(saved));
  renderPackingList();
}

function updatePackingOverall(checked, total) {
  const overall = document.getElementById('packingOverall');
  if (!overall) return;
  const pct = total ? Math.round((checked / total) * 100) : 0;
  overall.innerHTML = `
    <div class="flex items-center gap-2">
      <span>总进度 <strong>${checked}/${total}</strong></span>
      <div class="w-32 h-2 bg-gray-200 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-green-400 to-emerald-500" style="width: ${pct}%"></div></div>
      <span class="font-bold">${pct}%</span>
    </div>`;
}

function resetPacking() {
  if (!confirm('确定重置打包清单？所有勾选将丢失')) return;
  localStorage.removeItem('packing');
  renderPackingList();
  showToast && showToast('🔄 已重置');
}

function checkAllPacking() {
  const saved = {};
  Object.entries(PACKING_DATA).forEach(([cat, items]) => {
    items.forEach(item => { saved[cat + '::' + item] = true; });
  });
  localStorage.setItem('packing', JSON.stringify(saved));
  renderPackingList();
  showToast && showToast('✅ 全部勾选完成');
}

// 初始化
setTimeout(() => {
  loadRates();
  setupCurrency();
}, 500);

// 打开模态窗口的通用函数
function openModal(id) { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }

// 点击弹窗外关闭
document.addEventListener('click', function(e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.add('hidden');
  }
});
