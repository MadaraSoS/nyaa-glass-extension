(() => {
  'use strict';

  const STORAGE_KEY = 'nyaaGlassSettings_v6';
  let fxEnabled = true;

  // Check if extension or animations are disabled in local cache
  try {
    const cached = JSON.parse(localStorage.getItem('nyaa_glass_local_cache_v6') || '{}');
    if (cached.enabled === false || cached.animationsEnabled === false || cached.reducedMotion === true) {
      fxEnabled = false;
    }
  } catch (_) {}

  // =========================================================
  // 1. REAL ANIME GIF LOADING SCREENS (Zero AI, Real GIFs)
  // =========================================================
  const ANIME_LOADERS = [
    {
      name: 'mai-loading',
      jp: '読み込み中...',
      en: 'SUMMONING TORRENTS',
      gif: 'https://media.tenor.com/uKelfiTDlWAAAAAM/mai-anime.gif',
      alt: 'Anime girl looking at loading circle'
    },
    {
      name: 'yuta-running',
      jp: '全力疾走中...',
      en: 'RUSHING ARCHIVE',
      gif: 'https://media.tenor.com/DJX71iYqAW0AAAAM/yuta-okkotsu-jjk.gif',
      alt: 'Yuta Okkotsu running anime GIF'
    },
    {
      name: 'anime-girl-run',
      jp: 'データ転送中...',
      en: 'FETCHING STREAMS',
      gif: 'https://media.tenor.com/mUIXigPWPuYAAAAM/anime-anime-girl-running.gif',
      alt: 'Anime girl running GIF'
    },
    {
      name: 'anya-smile',
      jp: 'わくわく待機中...',
      en: 'LOADING DATABASE',
      gif: 'https://media.tenor.com/f_EOn4JhDZUAAAAM/anya-forger-smile.gif',
      alt: 'Anya Forger Spy x Family GIF'
    },
    {
      name: 'miku-sync',
      jp: 'システム同期中...',
      en: 'SYNCING TRACKERS',
      gif: 'https://media.tenor.com/8JhcC4OtwC8AAAAM/hatsune-miku-dance.gif',
      alt: 'Hatsune Miku anime GIF'
    },
    {
      name: 'gojo-domain',
      jp: '領域展開・接続中...',
      en: 'EXPANDING DOMAIN',
      gif: 'https://media.tenor.com/Tjq6A2eFOnMAAAAM/gojo-satoru-gojo.gif',
      alt: 'Gojo Satoru Jujutsu Kaisen GIF'
    }
  ];

  let lastLoaderIndex = -1;
  let hideTimer = null;

  function pickRandomLoader() {
    let idx;
    do {
      idx = Math.floor(Math.random() * ANIME_LOADERS.length);
    } while (idx === lastLoaderIndex && ANIME_LOADERS.length > 1);
    lastLoaderIndex = idx;
    return ANIME_LOADERS[idx];
  }

  function showAnimeLoader(customSub) {
    if (!fxEnabled) return;
    clearTimeout(hideTimer);

    let overlay = document.getElementById('nyaa-anime-loader');
    const chosen = pickRandomLoader();

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'nyaa-anime-loader';
      document.documentElement.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="fx-loader-gif-frame">
        <img
          class="fx-loader-gif"
          src="${chosen.gif}"
          alt="${chosen.alt}"
          decoding="async"
          referrerpolicy="no-referrer"
        />
        <div class="fx-loader-fallback" aria-hidden="true"></div>
      </div>
      <div class="fx-loader-text">${chosen.jp}</div>
      <div class="fx-loader-sub">${customSub || chosen.en}</div>
    `;

    const img = overlay.querySelector('.fx-loader-gif');
    if (img) {
      img.addEventListener('error', () => {
        img.style.display = 'none';
        const fb = overlay.querySelector('.fx-loader-fallback');
        if (fb) fb.style.display = 'block';
      }, { once: true });
    }

    overlay.classList.remove('fx-hidden');
  }

  function hideAnimeLoader() {
    const overlay = document.getElementById('nyaa-anime-loader');
    if (overlay) {
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => overlay.classList.add('fx-hidden'), 110);
    }
  }

  // Show random anime GIF loader immediately on refresh / page open
  showAnimeLoader();
  if (document.readyState === 'complete') {
    hideAnimeLoader();
  } else {
    window.addEventListener('DOMContentLoaded', () => {
      hideTimer = setTimeout(hideAnimeLoader, 160);
    }, { once: true });
    window.addEventListener('load', hideAnimeLoader, { once: true });
    setTimeout(hideAnimeLoader, 1600);
  }

  // Lazy-preload remaining GIFs after page load so link-click transitions are instant
  window.addEventListener('load', () => {
    const preload = () => {
      ANIME_LOADERS.forEach((item) => {
        const img = new Image();
        img.referrerPolicy = 'no-referrer';
        img.src = item.gif;
      });
    };
    if (typeof requestIdleCallback === 'function') {
      requestIdleCallback(preload, { timeout: 2000 });
    } else {
      setTimeout(preload, 700);
    }
  }, { once: true });

  // Show loader on clicking torrents, pagination, or internal links
  document.addEventListener('click', (e) => {
    if (!fxEnabled) return;
    const link = e.target.closest('a');
    if (!link) return;

    const href = link.getAttribute('href') || '';

    if (href.startsWith('magnet:')) {
      showToast('⚡ Magnet Link Activated!');
      return;
    }
    if (href.endsWith('.torrent')) {
      showToast('📥 Downloading Torrent File...');
      return;
    }

    if (
      href &&
      !href.startsWith('#') &&
      !href.startsWith('javascript:') &&
      link.target !== '_blank' &&
      !e.ctrlKey && !e.metaKey && !e.shiftKey
    ) {
      try {
        const url = new URL(link.href, window.location.origin);
        if (url.origin === window.location.origin) {
          const isTorrentPage = /^\/view\/\d+/.test(url.pathname);
          showAnimeLoader(isTorrentPage ? 'LOADING TORRENT DETAILS...' : 'NAVIGATING ARCHIVE...');
        }
      } catch (_) {}
    }
  });

  // Show loader on search submit
  document.addEventListener('submit', () => {
    if (!fxEnabled) return;
    showAnimeLoader('SEARCHING ANIME DATABASE...');
  });

  // =========================================================
  // 2. TOAST NOTIFICATION
  // =========================================================
  let toastTimer;
  function showToast(msg) {
    if (!fxEnabled || !document.body) return;
    let toast = document.getElementById('nyaa-fx-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nyaa-fx-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  // =========================================================
  // 3. CLICK SPARK & ENERGY RING EFFECT
  // =========================================================
  const SPARK_COLORS = ['#ff6b9e', '#00f0ff', '#a855f7', '#ffd166', '#ffffff'];
  document.addEventListener('mousedown', (e) => {
    if (!fxEnabled || !document.body || e.button !== 0) return;

    const ring = document.createElement('div');
    ring.className = 'fx-click-ring';
    ring.style.left = `${e.clientX}px`;
    ring.style.top = `${e.clientY}px`;
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 500);

    const count = 6;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('div');
      spark.className = 'fx-click-spark';
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.45);
      const dist = 22 + Math.random() * 26;
      spark.style.left = `${e.clientX}px`;
      spark.style.top = `${e.clientY}px`;
      spark.style.background = SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)];
      spark.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
      spark.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 560);
    }
  }, { passive: true });

  // =========================================================
  // 4. GPU-COMPOSITED SCROLL PROGRESS & STAGGERED ROWS
  // =========================================================
  function initPageEffects() {
    if (!fxEnabled) return;

    const bar = document.createElement('div');
    bar.id = 'nyaa-scroll-progress';
    document.body.appendChild(bar);

    let cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let scrollRaf = null;

    const updateDocHeight = () => {
      cachedDocHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };

    const updateScrollBar = () => {
      scrollRaf = null;
      const ratio = Math.min(1, Math.max(0, window.scrollY / cachedDocHeight));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    window.addEventListener('scroll', () => {
      if (scrollRaf === null) {
        scrollRaf = requestAnimationFrame(updateScrollBar);
      }
    }, { passive: true });

    window.addEventListener('resize', updateDocHeight, { passive: true });
    window.addEventListener('load', updateDocHeight, { once: true });

    // Snappy staggered torrent rows
    const rows = document.querySelectorAll('table.torrent-list tbody tr');
    rows.forEach((row, idx) => {
      row.classList.add('fx-row-animate');
      row.style.animationDelay = `${Math.min(idx * 12, 260)}ms`;
    });

    // Lightweight Sakura Petals Canvas
    initSakuraCanvas();
  }

  // =========================================================
  // 5. LIGHTWEIGHT FLOATING SAKURA PETALS CANVAS (30fps, tab-aware)
  // =========================================================
  function initSakuraCanvas() {
    const canvas = document.createElement('canvas');
    canvas.id = 'nyaa-sakura-canvas';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }, { passive: true });

    const PETAL_COUNT = 16;
    const petals = Array.from({ length: PETAL_COUNT }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 4 + Math.random() * 5.5,
      speedY: 0.75 + Math.random() * 1.15,
      speedX: -0.45 + Math.random() * 0.9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      color: `rgba(255, 130, 175, ${(0.32 + Math.random() * 0.4).toFixed(2)})`
    }));

    let lastFrameTime = 0;
    let rafId = null;

    function draw(now) {
      rafId = null;
      if (!fxEnabled || document.hidden) return;

      if (now - lastFrameTime >= 32) {
        lastFrameTime = now;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < PETAL_COUNT; i++) {
          const p = petals[i];
          p.y += p.speedY;
          p.x += p.speedX + Math.sin(p.angle) * 0.45;
          p.angle += p.spin;

          if (p.y > h + 15) {
            p.y = -15;
            p.x = Math.random() * w;
          }
          if (p.x > w + 15) p.x = -15;
          else if (p.x < -15) p.x = w + 15;

          const cos = Math.cos(p.angle);
          const sin = Math.sin(p.angle);
          ctx.setTransform(cos, sin, -sin, cos, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && fxEnabled && rafId === null) {
        rafId = requestAnimationFrame(draw);
      }
    });

    rafId = requestAnimationFrame(draw);
  }

  // Listen for settings updates from popup
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[STORAGE_KEY]) {
        const s = changes[STORAGE_KEY].newValue || {};
        fxEnabled = s.enabled !== false && s.animationsEnabled !== false && s.reducedMotion !== true;
        const canvas = document.getElementById('nyaa-sakura-canvas');
        const bar = document.getElementById('nyaa-scroll-progress');
        if (canvas) canvas.style.display = fxEnabled ? 'block' : 'none';
        if (bar) bar.style.display = fxEnabled ? 'block' : 'none';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPageEffects, { once: true });
  } else {
    initPageEffects();
  }
})();
