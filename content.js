/**
 * Nyaa.si Glassmorphism UI Redesign - Content Script (Manifest V3 - Ultra-Smooth Effects Edition)
 * Applies user theme and glass settings at document_start with zero FOUC,
 * drives 120fps GPU-composited atmospheric aurora, floating bokeh orbs & dual-stage cursor spotlight,
 * powers cursor-tracking specular highlights, magnetic button micro-pull, and liquid glass click ripples,
 * upgrades search/download/magnet icons to razor-sharp vector SVGs, wraps seeder/leecher
 * counts in high-contrast glass micro-pills, and harmonizes third-party elements.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "nyaaGlassSettings_v6";
  const CACHE_KEY = "nyaa_glass_local_cache_v6";

  const THEME_DEFAULT_ACCENTS = {
    midnight: "#7dd3fc",
    aurora: "#c084fc",
    emerald: "#6ee7b7",
    ocean: "#38bdf8",
    rose: "#fda4af",
    frosted: "#0284c7"
  };

  const DEFAULT_SETTINGS = {
    enabled: true,
    theme: "midnight",
    accentColor: "#7dd3fc",
    customAccent: false,
    glassIntensity: 22,
    blurIntensity: 24,
    animationsEnabled: true,
    reducedMotion: false
  };

  let interactiveLoopInitialized = false;
  let buttonEffectsInitialized = false;

  /**
   * Convert a #RRGGBB hex string into an "R, G, B" triplet string.
   */
  function hexToRgbString(hex) {
    if (!hex || typeof hex !== "string") return "125, 211, 252";
    const cleaned = hex.replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return "125, 211, 252";
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  /**
   * Calculate readable contrast text color (#081420 or #ffffff) for an accent hex.
   */
  function getAccentContrast(hex) {
    if (!hex || typeof hex !== "string") return "#081420";
    const cleaned = hex.replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return "#081420";
    const r = parseInt(cleaned.slice(0, 2), 16) / 255;
    const g = parseInt(cleaned.slice(2, 4), 16) / 255;
    const b = parseInt(cleaned.slice(4, 6), 16) / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.55 ? "#081420" : "#ffffff";
  }

  /**
   * Check whether animations are active.
   */
  function areAnimationsActive() {
    const root = document.documentElement;
    if (!root || !root.classList.contains("nyaa-glass-active")) return false;
    return (
      root.getAttribute("data-ng-animations") !== "off" &&
      root.getAttribute("data-ng-reduced-motion") !== "on"
    );
  }

  /**
   * Ensure the GPU-composited atmospheric aurora, bokeh light spheres & ambient light stage exists in DOM.
   */
  function ensureAmbientLightStage() {
    const root = document.documentElement;
    if (!root || !root.classList.contains("nyaa-glass-active")) {
      const existing = document.getElementById("ng-ambient-stage");
      if (existing) existing.style.display = "none";
      return;
    }

    if (!document.body) return;

    let stage = document.getElementById("ng-ambient-stage");
    if (!stage) {
      stage = document.createElement("div");
      stage.id = "ng-ambient-stage";
      stage.className = "ng-ambient-stage";
      stage.setAttribute("aria-hidden", "true");
      stage.innerHTML =
        '<div class="ng-grid-overlay"></div>' +
        '<div class="ng-parallax-layer" id="ng-parallax-aurora">' +
        '  <div class="ng-aurora ng-aurora-top"></div>' +
        '  <div class="ng-aurora ng-aurora-left"></div>' +
        '  <div class="ng-aurora ng-aurora-right"></div>' +
        '  <div class="ng-aurora ng-aurora-center"></div>' +
        '</div>' +
        '<div class="ng-bokeh-layer" id="ng-parallax-bokeh">' +
        '  <span class="ng-bokeh ng-bokeh-1"></span>' +
        '  <span class="ng-bokeh ng-bokeh-2"></span>' +
        '  <span class="ng-bokeh ng-bokeh-3"></span>' +
        '  <span class="ng-bokeh ng-bokeh-4"></span>' +
        '  <span class="ng-bokeh ng-bokeh-5"></span>' +
        '</div>' +
        '<div class="ng-cursor-trail" id="ng-cursor-trail"></div>' +
        '<div class="ng-cursor-spotlight" id="ng-cursor-spotlight"></div>';
      document.body.insertBefore(stage, document.body.firstChild);
    } else {
      stage.style.display = "";
    }
  }

  /**
   * Initialize 120fps GPU-composited dual-stage mouse spotlight & multi-depth scroll parallax.
   * Updates transform: translate3d(...) directly on cached layer references
   * WITHOUT touching document.documentElement.style (0ms style recalculation).
   * Automatically idles requestAnimationFrame when input settles.
   */
  function initInteractiveLightAndParallax() {
    if (interactiveLoopInitialized) return;
    interactiveLoopInitialized = true;

    const root = document.documentElement;
    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let targetMouseX = viewportW * 0.5;
    let targetMouseY = viewportH * 0.32;
    let currentMouseX = targetMouseX;
    let currentMouseY = targetMouseY;
    let trailMouseX = targetMouseX;
    let trailMouseY = targetMouseY;

    let targetScrollY = window.scrollY || window.pageYOffset || 0;
    let currentScrollY = targetScrollY;
    let rafId = null;

    let auroraLayer = null;
    let bokehLayer = null;
    let spotlight = null;
    let cursorTrail = null;

    function updateFrame() {
      rafId = null;
      if (!root.classList.contains("nyaa-glass-active")) return;

      if (!auroraLayer) auroraLayer = document.getElementById("ng-parallax-aurora");
      if (!bokehLayer) bokehLayer = document.getElementById("ng-parallax-bokeh");
      if (!spotlight) spotlight = document.getElementById("ng-cursor-spotlight");
      if (!cursorTrail) cursorTrail = document.getElementById("ng-cursor-trail");

      const animOff = !areAnimationsActive();

      if (animOff) {
        currentMouseX = targetMouseX;
        currentMouseY = targetMouseY;
        trailMouseX = targetMouseX;
        trailMouseY = targetMouseY;
        currentScrollY = targetScrollY;
      } else {
        // Silky dual-rate spring interpolation for responsive core + dreamy trailing aura
        currentMouseX += (targetMouseX - currentMouseX) * 0.18;
        currentMouseY += (targetMouseY - currentMouseY) * 0.18;
        trailMouseX += (targetMouseX - trailMouseX) * 0.085;
        trailMouseY += (targetMouseY - trailMouseY) * 0.085;
        currentScrollY += (targetScrollY - currentScrollY) * 0.12;
      }

      if (spotlight) {
        spotlight.style.transform = `translate3d(${(currentMouseX - 320).toFixed(1)}px, ${(currentMouseY - 320).toFixed(1)}px, 0)`;
      }

      if (cursorTrail) {
        cursorTrail.style.transform = `translate3d(${(trailMouseX - 450).toFixed(1)}px, ${(trailMouseY - 450).toFixed(1)}px, 0)`;
      }

      // Multi-depth parallax for aurora and bokeh layers
      const clampedScroll = Math.min(2800, Math.max(0, currentScrollY));
      const mouseOffsetX = ((currentMouseX - viewportW * 0.5) * -0.018).toFixed(1);
      const mouseOffsetY = ((currentMouseY - viewportH * 0.5) * -0.018).toFixed(1);

      if (auroraLayer) {
        const yAurora = (clampedScroll * -0.045 + Number(mouseOffsetY)).toFixed(1);
        auroraLayer.style.transform = `translate3d(${mouseOffsetX}px, ${yAurora}px, 0)`;
      }

      if (bokehLayer) {
        const xBokeh = (Number(mouseOffsetX) * -1.4).toFixed(1);
        const yBokeh = (clampedScroll * -0.085 - Number(mouseOffsetY) * 1.2).toFixed(1);
        bokehLayer.style.transform = `translate3d(${xBokeh}px, ${yBokeh}px, 0)`;
      }

      const deltaMouse =
        Math.abs(targetMouseX - currentMouseX) +
        Math.abs(targetMouseY - currentMouseY) +
        Math.abs(targetMouseX - trailMouseX) +
        Math.abs(targetMouseY - trailMouseY);
      const deltaScroll = Math.abs(targetScrollY - currentScrollY);

      if (!animOff && (deltaMouse > 0.25 || deltaScroll > 0.25)) {
        rafId = requestAnimationFrame(updateFrame);
      }
    }

    function scheduleUpdate() {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateFrame);
      }
    }

    window.addEventListener(
      "mousemove",
      (e) => {
        targetMouseX = e.clientX;
        targetMouseY = e.clientY;
        scheduleUpdate();
      },
      { passive: true }
    );

    window.addEventListener(
      "scroll",
      () => {
        targetScrollY = window.scrollY || window.pageYOffset || 0;
        scheduleUpdate();
      },
      { passive: true }
    );

    window.addEventListener(
      "resize",
      () => {
        viewportW = window.innerWidth;
        viewportH = window.innerHeight;
        targetScrollY = window.scrollY || window.pageYOffset || 0;
        scheduleUpdate();
      },
      { passive: true }
    );

    scheduleUpdate();
  }

  /**
   * Initialize Interactive Button & Row Micro-Physics:
   * 1. Cursor-tracking specular glass glow inside buttons (--ng-btn-x, --ng-btn-y)
   * 2. Subtle 3D magnetic pull (--ng-mag-x, --ng-mag-y) on floating buttons
   * 3. Cursor-tracking volumetric light beam across hovered torrent rows (--ng-row-x)
   * 4. Liquid crystal shockwave ripple on click (.ng-ripple)
   */
  function initInteractiveButtonAndRowEffects() {
    if (buttonEffectsInitialized) return;
    buttonEffectsInitialized = true;

    const INTERACTIVE_BTN_SELECTOR = [
      ".btn",
      "nav.navbar .navbar-brand",
      "#navbar .navbar-nav > li > a",
      ".navbar-nav > li > a",
      "ul.pagination > li > a",
      ".panel-footer > a",
      ".panel-footer a.card-footer-item",
      "table.torrent-list > tbody > tr > td:nth-last-child(6) > a",
      "table.torrent-list > tbody > tr > td:first-child > a",
      "table.torrent-list a.comments"
    ].join(", ");

    let activeBtn = null;
    let activeRow = null;
    let moveRaf = null;
    let lastEvent = null;

    function processPointerMove() {
      moveRaf = null;
      const e = lastEvent;
      if (!e || !areAnimationsActive()) return;
      const target = e.target;
      if (!target || typeof target.closest !== "function") return;

      // Batch DOM reads first to prevent forced synchronous layout
      const btn = target.closest(INTERACTIVE_BTN_SELECTOR);
      const validBtn = btn && !btn.classList.contains("disabled") && !btn.hasAttribute("disabled") ? btn : null;
      const btnRect = validBtn ? validBtn.getBoundingClientRect() : null;

      const row = target.closest("table.torrent-list > tbody > tr");
      const rowRect = row ? row.getBoundingClientRect() : null;

      // Batch DOM writes
      if (validBtn && btnRect && btnRect.width > 0 && btnRect.height > 0) {
        if (activeBtn && activeBtn !== validBtn) {
          activeBtn.style.removeProperty("--ng-mag-x");
          activeBtn.style.removeProperty("--ng-mag-y");
        }
        activeBtn = validBtn;
        const relX = e.clientX - btnRect.left;
        const relY = e.clientY - btnRect.top;
        validBtn.style.setProperty("--ng-btn-x", `${relX.toFixed(1)}px`);
        validBtn.style.setProperty("--ng-btn-y", `${relY.toFixed(1)}px`);

        const normX = (relX / btnRect.width - 0.5) * 2;
        const normY = (relY / btnRect.height - 0.5) * 2;
        const pullX = Math.max(-2.5, Math.min(2.5, normX * 2.2));
        const pullY = Math.max(-2.0, Math.min(2.0, normY * 1.8));
        validBtn.style.setProperty("--ng-mag-x", `${pullX.toFixed(2)}px`);
        validBtn.style.setProperty("--ng-mag-y", `${pullY.toFixed(2)}px`);
      } else if (activeBtn) {
        activeBtn.style.removeProperty("--ng-mag-x");
        activeBtn.style.removeProperty("--ng-mag-y");
        activeBtn = null;
      }

      if (row && rowRect && rowRect.width > 0) {
        activeRow = row;
        const rowX = e.clientX - rowRect.left;
        row.style.setProperty("--ng-row-x", `${rowX.toFixed(0)}px`);
      } else if (activeRow) {
        activeRow = null;
      }
    }

    document.addEventListener(
      "pointermove",
      (e) => {
        lastEvent = e;
        if (moveRaf === null) {
          moveRaf = requestAnimationFrame(processPointerMove);
        }
      },
      { passive: true }
    );

    // Reset magnetic offset on pointerleave
    document.addEventListener(
      "pointerout",
      (e) => {
        if (!activeBtn) return;
        const related = e.relatedTarget;
        if (!related || !activeBtn.contains(related)) {
          activeBtn.style.removeProperty("--ng-mag-x");
          activeBtn.style.removeProperty("--ng-mag-y");
          activeBtn = null;
        }
      },
      { passive: true }
    );

    // 3. Liquid Glass Click Ripple on all interactive buttons
    document.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0 || !areAnimationsActive()) return;
        const target = e.target;
        if (!target || typeof target.closest !== "function") return;

        const btn = target.closest(INTERACTIVE_BTN_SELECTOR);
        if (!btn || btn.classList.contains("disabled") || btn.hasAttribute("disabled")) return;

        const rect = btn.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        // Clean up any stale ripples
        const existingRipples = btn.querySelectorAll(".ng-click-ripple");
        if (existingRipples.length > 2) {
          existingRipples[0].remove();
        }

        const size = Math.max(rect.width, rect.height) * 2.1;
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        const ripple = document.createElement("span");
        ripple.className = "ng-click-ripple";
        ripple.setAttribute("aria-hidden", "true");
        ripple.style.width = `${size.toFixed(0)}px`;
        ripple.style.height = `${size.toFixed(0)}px`;
        ripple.style.left = `${x.toFixed(1)}px`;
        ripple.style.top = `${y.toFixed(1)}px`;

        btn.appendChild(ripple);
        ripple.addEventListener(
          "animationend",
          () => {
            ripple.remove();
          },
          { once: true }
        );
        setTimeout(() => {
          if (ripple.parentNode) ripple.remove();
        }, 750);
      },
      { passive: true }
    );
  }

  /**
   * Upgrade search submit button inner icon to a crisp, modern stroke SVG.
   */
  function upgradeSearchButtonIcon(submitBtn) {
    if (!submitBtn || submitBtn.getAttribute("data-ng-icon-upgraded") === "true") return;
    submitBtn.setAttribute("data-ng-icon-upgraded", "true");
    if (!submitBtn.getAttribute("aria-label")) {
      submitBtn.setAttribute("aria-label", "Search");
    }
    submitBtn.innerHTML =
      '<svg class="ng-search-svg" width="15" height="15" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="11" cy="11" r="7.5"></circle>' +
      '<line x1="20" y1="20" x2="16.35" y2="16.35"></line>' +
      '</svg>';
  }

  /**
   * Upgrade table row icons (Download/Magnet SVGs) and wrap Seeders/Leechers/Completed in glass micro-pills.
   * Marks processed rows with data-ng-enhanced="1" so it never re-runs on already processed rows.
   */
  function enhanceTableRows() {
    const root = document.documentElement;
    if (!root || !root.classList.contains("nyaa-glass-active")) return;

    const rows = document.querySelectorAll('table.torrent-list > tbody > tr:not([data-ng-enhanced="1"])');
    rows.forEach((row, idx) => {
      row.setAttribute("data-ng-enhanced", "1");
      row.style.setProperty("--ng-row-idx", String(Math.min(idx, 20)));

      const dlLink = row.querySelector('td a[href*="/download/"], td a[href$=".torrent"]');
      if (dlLink) {
        if (!dlLink.getAttribute("title")) dlLink.setAttribute("title", "Download .torrent");
        if (!dlLink.getAttribute("aria-label")) dlLink.setAttribute("aria-label", "Download .torrent");
        if (dlLink.getAttribute("data-ng-svg") !== "true") {
          const faIcon = dlLink.querySelector("i.fa-download");
          if (faIcon || dlLink.textContent.trim() === "DL" || dlLink.querySelector("i")) {
            dlLink.setAttribute("data-ng-svg", "true");
            dlLink.innerHTML =
              '<svg class="ng-icon-dl" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
              '<polyline class="ng-dl-arrow" points="7 10 12 15 17 10"/>' +
              '<line class="ng-dl-stem" x1="12" y1="15" x2="12" y2="3"/>' +
              '</svg>';
          }
        }
      }

      const mgLink = row.querySelector('td a[href^="magnet:"]');
      if (mgLink) {
        if (!mgLink.getAttribute("title")) mgLink.setAttribute("title", "Open Magnet link");
        if (!mgLink.getAttribute("aria-label")) mgLink.setAttribute("aria-label", "Open Magnet link");
        if (mgLink.getAttribute("data-ng-svg") !== "true") {
          const faIcon = mgLink.querySelector("i.fa-magnet");
          if (faIcon || mgLink.textContent.trim() === "MG" || mgLink.querySelector("i")) {
            mgLink.setAttribute("data-ng-svg", "true");
            mgLink.innerHTML =
              '<svg class="ng-icon-mg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
              '<path d="m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15"/>' +
              '<path d="m5 8 4 4"/>' +
              '<path d="m12 15 4 4"/>' +
              '</svg>';
          }
        }
      }

      const seedCell = row.querySelector("td:nth-last-child(3)");
      if (seedCell && !seedCell.querySelector(".ng-stat-pill")) {
        const val = seedCell.textContent.trim();
        if (val !== "") {
          seedCell.innerHTML = `<span class="ng-stat-pill ng-stat-seed">${val}</span>`;
        }
      }

      const leechCell = row.querySelector("td:nth-last-child(2)");
      if (leechCell && !leechCell.querySelector(".ng-stat-pill")) {
        const val = leechCell.textContent.trim();
        if (val !== "") {
          leechCell.innerHTML = `<span class="ng-stat-pill ng-stat-leech">${val}</span>`;
        }
      }

      const completedCell = row.querySelector("td:nth-last-child(1)");
      if (completedCell && !completedCell.querySelector(".ng-stat-pill")) {
        const val = completedCell.textContent.trim();
        if (val !== "") {
          completedCell.innerHTML = `<span class="ng-stat-pill ng-stat-completed">${val}</span>`;
        }
      }
    });

    // Enhance Torrent View Page (.panel-footer Download Torrent & Magnet buttons)
    const footers = document.querySelectorAll('.panel-footer:not([data-ng-footer-enhanced="1"])');
    footers.forEach((footer) => {
      footer.setAttribute("data-ng-footer-enhanced", "1");

      // Upgrade Download Torrent icon to crisp SVG while preserving text
      const dlBtn = footer.querySelector('a[href*="/download/"], a[href$=".torrent"]');
      if (dlBtn && dlBtn.getAttribute("data-ng-svg") !== "true") {
        const fa = dlBtn.querySelector("i.fa-download, i.fa");
        if (fa) {
          dlBtn.setAttribute("data-ng-svg", "true");
          const svg = document.createElement("span");
          svg.style.display = "inline-flex";
          svg.style.alignItems = "center";
          svg.innerHTML =
            '<svg class="ng-icon-dl" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
            '<polyline class="ng-dl-arrow" points="7 10 12 15 17 10"/>' +
            '<line class="ng-dl-stem" x1="12" y1="15" x2="12" y2="3"/>' +
            '</svg>';
          fa.replaceWith(svg.firstChild);
        }
      }

      // Upgrade Magnet icon to crisp SVG while preserving text
      const mgBtn = footer.querySelector('a[href^="magnet:"]');
      if (mgBtn && mgBtn.getAttribute("data-ng-svg") !== "true") {
        const fa = mgBtn.querySelector("i.fa-magnet, i.fa");
        if (fa) {
          mgBtn.setAttribute("data-ng-svg", "true");
          const svg = document.createElement("span");
          svg.style.display = "inline-flex";
          svg.style.alignItems = "center";
          svg.innerHTML =
            '<svg class="ng-icon-mg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="m6 15-4-4 6.75-6.77a7.79 7.79 0 0 1 11 11L13 22l-4-4 6.39-6.36a2.14 2.14 0 0 0-3-3L6 15"/>' +
            '<path d="m5 8 4 4"/>' +
            '<path d="m12 15 4 4"/>' +
            '</svg>';
          fa.replaceWith(svg.firstChild);
        }
      }

      // Wrap loose "or" text node between Download Torrent and Magnet in a clean badge
      Array.from(footer.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent.trim();
          if (text.toLowerCase() === "or") {
            const badge = document.createElement("span");
            badge.className = "ng-footer-or-badge";
            badge.textContent = "or";
            node.replaceWith(badge);
          }
        }
      });
    });
  }

  /**
   * Style third-party injected elements (such as Nyaa-Enhancer filter buttons or rating pills).
   */
  function harmonizeInjectedElements(forceThemeRefresh) {
    const root = document.documentElement;
    if (!root || !root.classList.contains("nyaa-glass-active")) return;
    const isLight = root.getAttribute("data-ng-theme") === "frosted";

    // Harmonize any filter/dropdown buttons inside .search-container
    const searchGroup = document.querySelector(
      "#navbar .navbar-form .input-group.search-container, #navbar .navbar-form .search-container, .navbar-form .input-group.search-container"
    );
    if (searchGroup) {
      const filterButtons = searchGroup.querySelectorAll(
        '.input-group-btn:not(.search-btn) > button, .input-group-btn:not(.search-btn) > a, .input-group-btn:not(.search-btn) > .btn, .bootstrap-select > .dropdown-toggle, .dropdown-toggle'
      );
      filterButtons.forEach((btn) => {
        if (btn.getAttribute("type") === "submit" || btn.closest(".search-btn")) return;
        if (!forceThemeRefresh && btn.getAttribute("data-ng-styled") === "1") return;
        btn.setAttribute("data-ng-styled", "1");
        btn.style.setProperty(
          "background",
          isLight
            ? "rgba(255, 255, 255, 0.75)"
            : "linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%)",
          "important"
        );
        btn.style.setProperty("background-color", "transparent", "important");
        btn.style.setProperty("color", isLight ? "#0f172a" : "#e2e8f0", "important");
        btn.style.setProperty(
          "border",
          isLight ? "1px solid rgba(15, 23, 42, 0.12)" : "1px solid rgba(255, 255, 255, 0.14)",
          "important"
        );
        btn.style.setProperty(
          "border-top-color",
          isLight ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.28)",
          "important"
        );
        btn.style.setProperty("border-radius", "8px", "important");
        btn.style.setProperty("height", "32px", "important");
        btn.style.setProperty("min-height", "32px", "important");
        btn.style.setProperty("padding", "0 12px", "important");
        btn.style.setProperty("display", "inline-flex", "important");
        btn.style.setProperty("align-items", "center", "important");
        btn.style.setProperty("justify-content", "space-between", "important");
        btn.style.setProperty("gap", "6px", "important");
        btn.style.setProperty(
          "box-shadow",
          "inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 2px 6px rgba(0, 0, 0, 0.20)",
          "important"
        );
      });
    }

    enhanceTableRows();
  }

  /**
   * Enforce pixel-perfect alignment of search bar and icons without forced layout reflows.
   */
  function alignDesktopSearchBar(forceThemeRefresh) {
    const root = document.documentElement;
    if (!root || !root.classList.contains("nyaa-glass-active")) return;

    const searchGroup = document.querySelector(
      "#navbar .navbar-form .input-group.search-container, #navbar .navbar-form .search-container, .navbar-form .input-group.search-container"
    );
    if (!searchGroup) return;

    searchGroup.querySelectorAll("br").forEach((br) => br.remove());

    const submitBtn = searchGroup.querySelector('.search-btn > .btn, .search-btn .btn, button[type="submit"]');
    if (submitBtn) {
      upgradeSearchButtonIcon(submitBtn);
    }

    harmonizeInjectedElements(Boolean(forceThemeRefresh));
  }

  /**
   * Apply or remove Glassmorphism theme classes and CSS variables on <html>.
   */
  function applySettingsToDOM(rawSettings) {
    const settings = Object.assign({}, DEFAULT_SETTINGS, rawSettings || {});
    const root = document.documentElement;
    if (!root) return;

    if (!settings.enabled) {
      root.classList.remove("nyaa-glass-active");
      root.removeAttribute("data-ng-theme");
      root.removeAttribute("data-ng-animations");
      root.removeAttribute("data-ng-reduced-motion");
      root.style.removeProperty("--ng-accent");
      root.style.removeProperty("--ng-accent-rgb");
      root.style.removeProperty("--ng-accent-contrast");
      root.style.removeProperty("--ng-glass-alpha");
      root.style.removeProperty("--ng-glass-alpha-strong");
      root.style.removeProperty("--ng-glass-alpha-soft");
      root.style.removeProperty("--ng-blur-lg");
      root.style.removeProperty("--ng-blur-md");
      root.style.removeProperty("--ng-blur-sm");
      ensureAmbientLightStage();
      return;
    }

    root.classList.add("nyaa-glass-active");

    const validThemes = ["midnight", "aurora", "emerald", "ocean", "rose", "frosted"];
    const theme = validThemes.includes(settings.theme) ? settings.theme : "midnight";
    root.setAttribute("data-ng-theme", theme);

    const accentHex = settings.customAccent && settings.accentColor
      ? settings.accentColor
      : (THEME_DEFAULT_ACCENTS[theme] || DEFAULT_SETTINGS.accentColor);

    root.style.setProperty("--ng-accent", accentHex);
    root.style.setProperty("--ng-accent-rgb", hexToRgbString(accentHex));
    root.style.setProperty("--ng-accent-contrast", getAccentContrast(accentHex));

    // Glass opacity intensity
    const rawGlass = Number(settings.glassIntensity);
    const glassPct = Number.isFinite(rawGlass) ? Math.min(88, Math.max(14, rawGlass)) : 22;
    const alpha = (glassPct / 100).toFixed(2);
    const alphaStrong = Math.min(0.85, glassPct / 100 + 0.14).toFixed(2);
    const alphaSoft = Math.max(0.10, glassPct / 100 - 0.08).toFixed(2);

    root.style.setProperty("--ng-glass-alpha", alpha);
    root.style.setProperty("--ng-glass-alpha-strong", alphaStrong);
    root.style.setProperty("--ng-glass-alpha-soft", alphaSoft);

    // Backdrop blur intensity
    const rawBlur = Number(settings.blurIntensity);
    const blurLg = Number.isFinite(rawBlur) ? Math.min(40, Math.max(0, rawBlur)) : 24;
    const blurMd = Math.round(blurLg * 0.72);
    const blurSm = Math.round(blurLg * 0.42);

    root.style.setProperty("--ng-blur-lg", `${blurLg}px`);
    root.style.setProperty("--ng-blur-md", `${blurMd}px`);
    root.style.setProperty("--ng-blur-sm", `${blurSm}px`);

    root.setAttribute("data-ng-animations", settings.animationsEnabled ? "on" : "off");
    root.setAttribute("data-ng-reduced-motion", settings.reducedMotion ? "on" : "off");

    if (document.readyState !== "loading") {
      ensureAmbientLightStage();
      alignDesktopSearchBar(true);
    }
  }

  /**
   * Read synchronous cache from localStorage for 0ms document_start application.
   */
  function applyInitialCachedSettings() {
    try {
      const cached = window.localStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        applySettingsToDOM(parsed);
        return;
      }
    } catch (_) {}
    applySettingsToDOM(DEFAULT_SETTINGS);
  }

  /**
   * Sync settings from chrome.storage.sync (with fallback to chrome.storage.local).
   */
  function loadFromChromeStorage() {
    if (typeof chrome === "undefined" || !chrome.storage) return;
    const storageArea = chrome.storage.sync || chrome.storage.local;
    if (!storageArea) return;

    storageArea.get([STORAGE_KEY], (result) => {
      if (chrome.runtime && chrome.runtime.lastError) return;
      const stored = result && result[STORAGE_KEY] ? result[STORAGE_KEY] : DEFAULT_SETTINGS;
      const merged = Object.assign({}, DEFAULT_SETTINGS, stored);
      applySettingsToDOM(merged);
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
      } catch (_) {}
    });
  }

  /**
   * Enhance accessibility, stage, spotlight, button physics & keyboard shortcuts.
   */
  function enhanceDOM() {
    ensureAmbientLightStage();
    initInteractiveLightAndParallax();
    initInteractiveButtonAndRowEffects();

    const desktopSearchGroup = document.querySelector(
      "#navbar .navbar-form .input-group.search-container, #navbar .navbar-form .search-container, .navbar-form .input-group.search-container"
    );
    const searchInput = desktopSearchGroup
      ? desktopSearchGroup.querySelector('input.search-bar, input.form-control[name="q"]')
      : document.querySelector('.navbar-form input.search-bar, input.form-control[name="q"]');

    if (searchInput && !searchInput.getAttribute("aria-label")) {
      searchInput.setAttribute("aria-label", "Search torrents on Nyaa.si");
    }

    if (desktopSearchGroup && !desktopSearchGroup.querySelector(".ng-search-kbd-hint")) {
      const hint = document.createElement("span");
      hint.className = "ng-search-kbd-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "/";
      desktopSearchGroup.appendChild(hint);
    }

    alignDesktopSearchBar(false);
    window.addEventListener("load", () => alignDesktopSearchBar(false), { once: true });
    window.addEventListener("resize", () => alignDesktopSearchBar(false), { passive: true });

    // Observe searchGroup and torrent-list for third-party injections with requestAnimationFrame debouncing
    if (typeof MutationObserver !== "undefined") {
      let scheduled = false;
      const observer = new MutationObserver(() => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          harmonizeInjectedElements(false);
        });
      });
      if (desktopSearchGroup) {
        observer.observe(desktopSearchGroup, { childList: true, subtree: false });
      }
      const torrentTbody = document.querySelector("table.torrent-list > tbody");
      if (torrentTbody) {
        observer.observe(torrentTbody, { childList: true, subtree: true });
      }
    }

    // Global "/" shortcut to focus search bar
    document.addEventListener("keydown", (event) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
      const active = document.activeElement;
      const tag = active ? active.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select" || (active && active.isContentEditable)) {
        return;
      }
      if (!document.documentElement.classList.contains("nyaa-glass-active")) return;

      const targetInput = document.querySelector('#navbar .navbar-form input.search-bar, .navbar-form input.form-control[name="q"]');
      if (targetInput && targetInput.offsetParent !== null) {
        event.preventDefault();
        targetInput.focus();
        targetInput.select();
      }
    });
  }

  // 1. Immediately apply cached/default settings at document_start
  applyInitialCachedSettings();
  loadFromChromeStorage();

  // 2. Listen for live updates from the popup
  if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged) {
    chrome.storage.onChanged.addListener((changes) => {
      if (changes[STORAGE_KEY]) {
        const updated = Object.assign({}, DEFAULT_SETTINGS, changes[STORAGE_KEY].newValue || {});
        applySettingsToDOM(updated);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
        } catch (_) {}
      }
    });
  }

  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message && message.type === "NYAA_GLASS_UPDATE" && message.settings) {
        const updated = Object.assign({}, DEFAULT_SETTINGS, message.settings);
        applySettingsToDOM(updated);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(updated));
        } catch (_) {}
        sendResponse({ ok: true });
      }
      return false;
    });
  }

  // 3. Run DOM enhancements once DOM is interactive
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhanceDOM, { once: true });
  } else {
    enhanceDOM();
  }
})();
