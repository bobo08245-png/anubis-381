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

  // ==========================================================================
  // 分期改版即時同步倒數（與伺服器 config/phase_schedule.properties 同源）
  // ==========================================================================
  const countdownHosts = Array.from(document.querySelectorAll('[data-phase-countdown]'));
  if (countdownHosts.length > 0) {
    const FALLBACK_SCHED = {
      openDate: '2026-12-17T00:00:00+08:00',
      openDisplay: '2026-12-17 00:00',
      p2Days: 60,
      p2Date: '2027-02-15T00:00:00+08:00',
      p2Display: '2027-02-15 00:00',
      p3Days: 180,
      p3Date: '2027-06-15T00:00:00+08:00',
      p3Display: '2027-06-15 00:00',
      accessoryMax: { p1: 5, p2: 7, p3: 9 }
    };

    function pad2(n) { return String(Math.max(0, Math.floor(n))).padStart(2, '0'); }

    function splitRemain(ms) {
      if (ms <= 0) return { open: true, d: 0, h: 0, m: 0, s: 0 };
      const totalSec = Math.floor(ms / 1000);
      const d = Math.floor(totalSec / 86400);
      const h = Math.floor((totalSec % 86400) / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      return { open: false, d, h, m, s };
    }

    function pctProgress(nowMs, openMs, targetMs) {
      if (targetMs <= openMs) return 100;
      const ratio = ((nowMs - openMs) / (targetMs - openMs)) * 100;
      return Math.max(0, Math.min(100, ratio));
    }

    function buildClockHtml(rem) {
      if (rem.open) {
        return `<div style="font-size:1.1rem;font-weight:800;color:var(--accent-green);margin:6px 0 10px;">✅ 已達成開放時間・全服自動解鎖中</div>`;
      }
      return `
        <div class="cd-clock">
          <div class="cd-seg"><div class="cd-num">${rem.d}</div><div class="cd-unit">天</div></div>
          <div class="cd-seg"><div class="cd-num">${pad2(rem.h)}</div><div class="cd-unit">時</div></div>
          <div class="cd-seg"><div class="cd-num">${pad2(rem.m)}</div><div class="cd-unit">分</div></div>
          <div class="cd-seg"><div class="cd-num">${pad2(rem.s)}</div><div class="cd-unit">秒</div></div>
        </div>`;
    }

    function startCountdowns(sched) {
      const openMs = Date.parse(sched.openDate);
      const p2Ms = Date.parse(sched.p2Date);
      const p3Ms = Date.parse(sched.p3Date);

      function tick() {
        const nowMs = Date.now();
        const r2 = splitRemain(p2Ms - nowMs);
        const r3 = splitRemain(p3Ms - nowMs);
        const p2Pct = pctProgress(nowMs, openMs, p2Ms).toFixed(1);
        const p3Pct = pctProgress(nowMs, openMs, p3Ms).toFixed(1);

        for (const host of countdownHosts) {
          const mode = host.getAttribute('data-phase-countdown');
          if (mode === 'full') {
            host.innerHTML = `
              <div class="phase-countdown-grid">
                <div class="cd-box ${r2.open ? 'cd-open' : ''}">
                  <div class="cd-head">
                    <div class="cd-title">⏳ 中期改版自動開放（開服滿 ${sched.p2Days} 天）</div>
                    <div class="cd-meta">預定 ${SiteUtils.esc(sched.p2Display)} (UTC+8)</div>
                  </div>
                  <p class="cd-desc">自動解鎖：<strong>底比斯＆提卡爾時空裂痕</strong>、Phase 2 中期製作、<strong>真系列中期</strong>、飾品強化上限 <strong>+${sched.accessoryMax.p2}</strong></p>
                  ${buildClockHtml(r2)}
                  <div class="cd-bar"><div class="cd-bar-fill" style="width:${p2Pct}%;"></div></div>
                </div>
                <div class="cd-box cd-p3 ${r3.open ? 'cd-open' : ''}">
                  <div class="cd-head">
                    <div class="cd-title">👑 終極改版自動開放（開服滿 ${sched.p3Days} 天）</div>
                    <div class="cd-meta">預定 ${SiteUtils.esc(sched.p3Display)} (UTC+8)</div>
                  </div>
                  <p class="cd-desc">自動解鎖：<strong>Phase 3 傳說紫武</strong>、<strong>真系列終極（真四龍／真冥皇）</strong>、飾品強化上限 <strong>+${sched.accessoryMax.p3}</strong></p>
                  ${buildClockHtml(r3)}
                  <div class="cd-bar"><div class="cd-bar-fill" style="width:${p3Pct}%;"></div></div>
                </div>
              </div>`;
          } else if (mode === 'rift') {
            host.innerHTML = `
              <div class="cd-banner ${r2.open ? 'cd-open' : ''}">
                <div>
                  <div style="font-weight:800;color:${r2.open ? 'var(--accent-green)' : 'var(--gold)'};">
                    ${r2.open ? '✅ 中期改版已開放・時空裂痕（底比斯＆提卡爾）已啟用！' : `🔒 中期改版限定（開服滿 ${sched.p2Days} 天自動解鎖・預計 ${SiteUtils.esc(sched.p2Display)}）`}
                  </div>
                  <div style="font-size:0.84rem;color:var(--text-muted);margin-top:2px;">
                    ${r2.open ? '每週五、六、日 20:00～22:00 隨機連通底比斯沙漠（map 780）與提卡爾神廟（map 783）。' : '開服前 60 天時空裂痕暫不開啟且封鎖底比斯／提卡爾地圖傳送，倒數歸零即免重開自動解禁！'}
                  </div>
                </div>
                <div class="cd-pill">${r2.open ? '已開放' : `${r2.d}天 ${pad2(r2.h)}:${pad2(r2.m)}:${pad2(r2.s)}`}</div>
              </div>`;
          } else if (mode === 'compact') {
            host.innerHTML = `
              <div class="cd-compact-row">
                <div class="cd-compact-item">
                  <span>⏳ <strong>中期改版（${sched.p2Days}天・含真中期＆底比斯）</strong></span>
                  <span class="cd-pill">${r2.open ? '✅ 已開放' : `${r2.d}天 ${pad2(r2.h)}:${pad2(r2.m)}:${pad2(r2.s)}`}</span>
                </div>
                <div class="cd-compact-item">
                  <span>👑 <strong>終極改版（${sched.p3Days}天・含真終極）</strong></span>
                  <span class="cd-pill">${r3.open ? '✅ 已開放' : `${r3.d}天 ${pad2(r3.h)}:${pad2(r3.m)}:${pad2(r3.s)}`}</span>
                </div>
              </div>`;
          }
        }
      }

      tick();
      setInterval(tick, 1000);
    }

    fetch('data/schedule.json?v=' + Math.floor(Date.now() / 60000))
      .then(res => res.ok ? res.json() : FALLBACK_SCHED)
      .then(data => startCountdowns(Object.assign({}, FALLBACK_SCHED, data)))
      .catch(() => startCountdowns(FALLBACK_SCHED));
  }
})();
