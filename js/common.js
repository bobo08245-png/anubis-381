/* ==========================================================================
   Anubis 天堂 3.81 官網共用腳本：導覽列、格式化、聖誕飄雪特效
   ========================================================================== */
(function () {
  const NAV_ITEMS = [
    { href: 'index.html',     label: '首頁' },
    { href: 'classes.html',   label: '職業流派' },
    { href: 'guide.html',     label: '遊戲設定' },
    { href: 'dolls.html',     label: '娃娃系統' },
    { href: 'totems.html',    label: '變身圖騰' },
    { href: 'mutants.html',   label: '變異怪物' },
    { href: 'arcade.html',    label: '小瑪莉＆新系統' },
    { href: 'craft.html',     label: '高階製作' },
    { href: 'items.html',     label: '裝備圖鑑' },
    { href: 'shops.html',     label: '主城商城' },
    { href: 'drops.html',     label: '掉落查詢' },
    { href: 'festivals.html', label: '節慶活動' }
  ];

  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // 注入共用頁首
  const headerEl = document.getElementById('site-header');
  if (headerEl) {
    headerEl.className = 'site-header';
    const linksHtml = NAV_ITEMS.map(item =>
      `<a href="${item.href}" class="${current === item.href ? 'active' : ''}">${item.label}</a>`
    ).join('');
    headerEl.innerHTML = `
      <div class="nav-inner">
        <a class="brand" href="index.html">
          <span class="brand-title">Anubis 天堂 3.81</span>
          <span class="brand-sub">遊戲指南</span>
        </a>
        <button class="nav-toggle" id="nav-toggle" aria-label="展開選單">☰</button>
        <nav class="nav-links" id="nav-links">${linksHtml}</nav>
      </div>
    `;
    const toggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    if (toggle && navLinks) {
      toggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    }
  }

  // 注入共用頁尾
  const footerEl = document.getElementById('site-footer');
  if (footerEl) {
    footerEl.className = 'site-footer';
    footerEl.innerHTML = `
      <div>Anubis 天堂 3.81 — 非寶版長久耐玩伺服器｜所有數據皆由資料庫即時同步</div>
      <div style="margin-top:6px;">
        <a href="classes.html">職業流派</a> ・
        <a href="guide.html">遊戲設定</a> ・
        <a href="dolls.html">娃娃系統</a> ・
        <a href="totems.html">變身圖騰</a> ・
        <a href="mutants.html">變異怪物</a> ・
        <a href="arcade.html">小瑪莉＆新系統</a> ・
        <a href="craft.html">高階製作</a> ・
        <a href="drops.html">掉落查詢</a> ・
        <a href="festivals.html">自動節慶＆下雪</a>
      </div>
    `;
  }

  // 注入浮動按鈕（聖誕飄雪切換 + 回頂端）
  const controls = document.createElement('div');
  controls.className = 'float-controls';
  controls.innerHTML = `
    <button class="float-btn" id="snow-btn" title="切換聖誕飄雪特效">❄</button>
    <button class="float-btn" id="top-btn" title="回到頂端">↑</button>
  `;
  document.body.appendChild(controls);

  document.getElementById('top-btn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 聖誕飄雪特效（Canvas；每年 12/24~12/26 或節慶頁點擊自動啟用）
  const canvas = document.createElement('canvas');
  canvas.id = 'snow-canvas';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  let snowActive = false;
  let rafId = null;
  let flakes = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function initFlakes() {
    flakes = [];
    const count = Math.min(110, Math.floor(window.innerWidth / 12));
    for (let i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.6 + 0.8,
        vy: Math.random() * 1.1 + 0.45,
        vx: Math.random() * 0.6 - 0.3,
        a: Math.random() * 0.55 + 0.35
      });
    }
  }

  function drawSnow() {
    if (!snowActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of flakes) {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 245, 255, ${f.a})`;
      ctx.fill();
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.y * 0.015) * 0.3;
      if (f.y > canvas.height) { f.y = -4; f.x = Math.random() * canvas.width; }
      if (f.x > canvas.width) f.x = 0;
      if (f.x < 0) f.x = canvas.width;
    }
    rafId = requestAnimationFrame(drawSnow);
  }

  window.toggleSnow = function (forceState) {
    snowActive = (typeof forceState === 'boolean') ? forceState : !snowActive;
    const btn = document.getElementById('snow-btn');
    if (snowActive) {
      canvas.style.display = 'block';
      if (flakes.length === 0) initFlakes();
      if (btn) btn.classList.add('snow-on');
      drawSnow();
    } else {
      canvas.style.display = 'none';
      if (rafId) cancelAnimationFrame(rafId);
      if (btn) btn.classList.remove('snow-on');
    }
  };

  document.getElementById('snow-btn').addEventListener('click', () => window.toggleSnow());

  // 若系統時間為 12/24 ~ 12/26，自動開啟聖誕飄雪！
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() >= 24 && now.getDate() <= 26) {
    window.toggleSnow(true);
  }

  // 共用工具
  window.SiteUtils = {
    fmtNum(n) {
      if (n >= 100000000 && n % 100000000 === 0) return (n / 100000000) + '億';
      if (n >= 10000 && n % 10000 === 0) return (n / 10000) + '萬';
      return Number(n).toLocaleString('zh-TW');
    },
    phaseBadge(phase) {
      const map = {
        phase1:    '<span class="badge b-p1">開服開放・Phase 1</span>',
        permanent: '<span class="badge b-p1">常駐開放</span>',
        phase2:    '<span class="badge b-p2">中期解鎖・Phase 2</span>',
        zhen_p2:   '<span class="badge b-zhen">真系列中期・尚未開放</span>',
        phase3:    '<span class="badge b-p3">終極改版・尚未開放</span>',
        zhen_p3:   '<span class="badge b-zhen">真系列終極・尚未開放</span>'
      };
      return map[phase] || '<span class="badge b-gold">特殊</span>';
    },
    esc(str) {
      return String(str || '').replace(/[&<>"']/g, s => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      })[s]);
    },
    icon(gfx, alt, sizeClass) {
      if (!gfx || Number(gfx) <= 0) return '';
      const cls = sizeClass || 'item-icon';
      return `<img class="${cls}" src="img/icons/${Number(gfx)}.png" alt="${this.esc(alt || '')}" loading="lazy" onerror="this.style.display='none'">`;
    }
  };
})();
