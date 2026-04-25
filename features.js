// ==================== 🆕 功能增强脚本 ====================
// PDF 导出 · 二维码分享 · 回到顶部 · 汇率 · 日历 · 复制带参数 URL

// 🆕 复制当前带参数的 URL
function copyCurrentUrl() {
  const url = window.location.href;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(
      () => showToast('🔗 链接已复制！朋友打开后自动生成同样行程'),
      () => fallbackCopy(url)
    );
  } else {
    fallbackCopy(url);
  }
}

// 🆕 通用复制（给航司官网"复制搜索条件"按钮用）
function copyToClipboard(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(
      () => showToast('📋 已复制：' + text.slice(0, 30) + '...'),
      () => fallbackCopy(text)
    );
  } else {
    fallbackCopy(text);
  }
}

// ========== 0. 新按钮绑定（汇率 + 日历）==========
document.getElementById('btnCurrency')?.addEventListener('click', () => {
  document.getElementById('currencyModal').classList.remove('hidden');
});
document.getElementById('btnIcal')?.addEventListener('click', () => {
  if (typeof downloadICS === 'function') downloadICS();
});

// ========== 1. PDF 导出 ==========
document.getElementById('btnPdf').addEventListener('click', async function() {
  const loading = document.getElementById('pdfLoading');
  loading.classList.remove('hidden');

  // 标记 PDF 导出状态
  document.body.classList.add('pdf-exporting');

  const element = document.getElementById('pdfContent');
  const opt = {
    margin: [8, 8, 8, 8],
    filename: `韩日联游11天行程_${new Date().toISOString().split('T')[0]}.pdf`,
    image: { type: 'jpeg', quality: 0.95 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      ignoreElements: (el) => el.classList && el.classList.contains('no-print')
    },
    jsPDF: {
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
      compress: true
    },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
  };

  try {
    await html2pdf().set(opt).from(element).save();
    showToast('✅ PDF 已保存到下载文件夹');
  } catch (err) {
    console.error('PDF 导出失败:', err);
    showToast('❌ PDF 导出失败，请检查浏览器设置');
  } finally {
    document.body.classList.remove('pdf-exporting');
    loading.classList.add('hidden');
  }
});

// ========== 2. 二维码分享 ==========
document.getElementById('btnShare').addEventListener('click', function() {
  const modal = document.getElementById('shareModal');
  const qrContainer = document.getElementById('qrcode');
  const urlDiv = document.getElementById('shareUrl');

  // 获取当前页面 URL
  const shareUrl = window.location.href;
  urlDiv.textContent = shareUrl;

  // 清空旧二维码
  qrContainer.innerHTML = '';

  // 生成新二维码
  new QRCode(qrContainer, {
    text: shareUrl,
    width: 220,
    height: 220,
    colorDark: '#1f2937',
    colorLight: '#ffffff',
    correctLevel: QRCode.CorrectLevel.H
  });

  modal.classList.remove('hidden');
});

function closeShareModal() {
  document.getElementById('shareModal').classList.add('hidden');
}

// 点击弹窗外部关闭
document.getElementById('shareModal').addEventListener('click', function(e) {
  if (e.target === this) closeShareModal();
});

// ========== 3. 复制链接 ==========
function copyShareUrl() {
  const url = window.location.href;
  // 优先用现代 API
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(
      () => showToast('📋 链接已复制！发给朋友即可'),
      () => fallbackCopy(url)
    );
  } else {
    fallbackCopy(url);
  }
}

function fallbackCopy(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    showToast('📋 链接已复制！');
  } catch (e) {
    showToast('❌ 复制失败，请手动复制');
  }
  document.body.removeChild(textarea);
}

// ========== 4. 保存二维码图片 ==========
function downloadQR() {
  const img = document.querySelector('#qrcode img') || document.querySelector('#qrcode canvas');
  if (!img) {
    showToast('❌ 二维码未生成完成，请稍后重试');
    return;
  }

  let dataUrl;
  if (img.tagName === 'CANVAS') {
    dataUrl = img.toDataURL('image/png');
  } else {
    dataUrl = img.src;
  }

  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `韩日联游_二维码_${new Date().toISOString().split('T')[0]}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  showToast('💾 二维码已保存！');
}

// ========== 5. 回到顶部 ==========
document.getElementById('btnTop').addEventListener('click', function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 滚动到顶部时隐藏"回到顶部"按钮
window.addEventListener('scroll', function() {
  const btnTop = document.getElementById('btnTop');
  if (window.scrollY > 300) {
    btnTop.style.opacity = '1';
    btnTop.style.pointerEvents = 'auto';
  } else {
    btnTop.style.opacity = '0';
    btnTop.style.pointerEvents = 'none';
  }
});

// ========== 6. 全局通知 ==========
function showToast(message, duration = 3000) {
  // 移除旧的
  const old = document.getElementById('toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.id = 'toast';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 100px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(31, 41, 55, 0.95);
    color: white;
    padding: 12px 24px;
    border-radius: 999px;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    z-index: 2000;
    animation: toastIn 0.3s ease, toastOut 0.3s ease ${duration - 300}ms forwards;
  `;

  if (!document.getElementById('toastStyle')) {
    const style = document.createElement('style');
    style.id = 'toastStyle';
    style.textContent = `
      @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 20px); } to { opacity: 1; transform: translate(-50%, 0); } }
      @keyframes toastOut { from { opacity: 1; transform: translate(-50%, 0); } to { opacity: 0; transform: translate(-50%, -20px); } }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

// 初始化：让"回到顶部"按钮默认隐藏
setTimeout(() => {
  const btnTop = document.getElementById('btnTop');
  if (btnTop) {
    btnTop.style.opacity = '0';
    btnTop.style.pointerEvents = 'none';
    btnTop.style.transition = 'opacity 0.3s ease';
  }
}, 100);

console.log('✅ 功能增强脚本已加载（PDF/二维码/地图/回到顶部）');
