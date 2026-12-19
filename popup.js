/**
 * Nyaa.si Glassmorphism UI Redesign - Popup Controller (popup.js)
 * Persists user customization preferences to chrome.storage, updates
 * the popup preview and open Nyaa.si tabs in real time, and drives
 * interactive cursor glow & liquid click ripples inside the popup.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "nyaaGlassSettings_v6";

  const THEME_LABELS = {
    midnight: "Midnight Glass",
    aurora: "Aurora Glass",
    emerald: "Emerald Glass",
    ocean: "Deep Ocean",
    rose: "Rosé Quartz",
    frosted: "Frosted Light"
  };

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

  let currentSettings = Object.assign({}, DEFAULT_SETTINGS);

  // DOM References
  const enabledToggle = document.getElementById("enabledToggle");
  const statusBadge = document.getElementById("statusBadge");
  const settingsContainer = document.getElementById("settingsContainer");
  const activeThemeLabel = document.getElementById("activeThemeLabel");
  const themeButtons = Array.from(document.querySelectorAll(".theme-option"));
  const accentDots = Array.from(document.querySelectorAll(".accent-dot"));
  const accentColorPicker = document.getElementById("accentColorPicker");
  const accentHexLabel = document.getElementById("accentHexLabel");
  const glassIntensitySlider = document.getElementById("glassIntensitySlider");
  const glassIntensityValue = document.getElementById("glassIntensityValue");
  const blurIntensitySlider = document.getElementById("blurIntensitySlider");
  const blurIntensityValue = document.getElementById("blurIntensityValue");
  const animationsToggle = document.getElementById("animationsToggle");
  const reducedMotionToggle = document.getElementById("reducedMotionToggle");
  const resetBtn = document.getElementById("resetBtn");
  const resetBtnText = document.getElementById("resetBtnText");

  function hexToRgbString(hex) {
    const cleaned = (hex || "#7dd3fc").replace("#", "").trim();
    if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return "125, 211, 252";
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    return `${r}, ${g}, ${b}`;
  }

  function updateSliderProgress(slider) {
    if (!slider) return;
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const val = Number(slider.value) || 0;
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    slider.style.setProperty("--slider-pct", `${pct.toFixed(1)}%`);
  }

  /**
   * Synchronize popup UI controls and popup live theme preview with currentSettings.
   */
  function renderUI(settings) {
    const root = document.documentElement;
    const effectiveAccent = settings.customAccent && settings.accentColor
      ? settings.accentColor.toLowerCase()
      : (THEME_DEFAULT_ACCENTS[settings.theme] || "#7dd3fc").toLowerCase();

    root.setAttribute("data-ng-theme", settings.theme || "midnight");
    root.style.setProperty("--p-accent", effectiveAccent);
    root.style.setProperty("--p-accent-rgb", hexToRgbString(effectiveAccent));

    enabledToggle.checked = Boolean(settings.enabled);
    statusBadge.textContent = settings.enabled ? "Active on nyaa.si" : "Disabled (Original UI)";
    settingsContainer.classList.toggle("is-disabled", !settings.enabled);

    activeThemeLabel.textContent = THEME_LABELS[settings.theme] || "Midnight Glass";
    themeButtons.forEach((btn) => {
      const isMatch = btn.getAttribute("data-theme") === settings.theme;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-checked", isMatch ? "true" : "false");
    });

    accentHexLabel.textContent = effectiveAccent.toUpperCase();
    accentColorPicker.value = effectiveAccent;

    accentDots.forEach((dot) => {
      const dotHex = (dot.getAttribute("data-accent") || "").toLowerCase();
      dot.classList.toggle("active", dotHex === effectiveAccent);
    });

    glassIntensitySlider.value = String(settings.glassIntensity);
    glassIntensityValue.textContent = `${settings.glassIntensity}%`;
    updateSliderProgress(glassIntensitySlider);

    blurIntensitySlider.value = String(settings.blurIntensity);
    blurIntensityValue.textContent = `${settings.blurIntensity}px`;
    updateSliderProgress(blurIntensitySlider);

    animationsToggle.checked = Boolean(settings.animationsEnabled);
    reducedMotionToggle.checked = Boolean(settings.reducedMotion);
  }

  /**
   * Persist settings to chrome.storage.sync (and chrome.storage.local fallback).
   */
  function saveSettings(partialUpdate) {
    currentSettings = Object.assign({}, currentSettings, partialUpdate);
    renderUI(currentSettings);

    if (typeof chrome !== "undefined" && chrome.storage) {
      const payload = { [STORAGE_KEY]: currentSettings };
      if (chrome.storage.sync) {
        chrome.storage.sync.set(payload);
      }
      if (chrome.storage.local) {
        chrome.storage.local.set(payload);
      }
    }
  }

  /**
   * Initialize interactive cursor spotlight & click ripples inside the popup.
   */
  function initPopupInteractiveEffects() {
    document.addEventListener(
      "pointermove",
      (e) => {
        document.body.style.setProperty("--p-mouse-x", `${e.clientX}px`);
        document.body.style.setProperty("--p-mouse-y", `${e.clientY}px`);

        const btn = e.target.closest(".theme-option, .btn-reset");
        if (btn) {
          const rect = btn.getBoundingClientRect();
          btn.style.setProperty("--btn-x", `${(e.clientX - rect.left).toFixed(1)}px`);
          btn.style.setProperty("--btn-y", `${(e.clientY - rect.top).toFixed(1)}px`);
        }
      },
      { passive: true }
    );

    document.addEventListener(
      "pointerdown",
      (e) => {
        const btn = e.target.closest(".theme-option, .btn-reset");
        if (!btn) return;
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const ripple = document.createElement("span");
        ripple.className = "popup-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
      },
      { passive: true }
    );
  }

  /**
   * Initialize popup state from chrome.storage.
   */
  function init() {
    initPopupInteractiveEffects();

    if (typeof chrome !== "undefined" && chrome.storage) {
      const storageArea = chrome.storage.sync || chrome.storage.local;
      storageArea.get([STORAGE_KEY], (result) => {
        if (result && result[STORAGE_KEY]) {
          currentSettings = Object.assign({}, DEFAULT_SETTINGS, result[STORAGE_KEY]);
        }
        renderUI(currentSettings);
      });
    } else {
      renderUI(currentSettings);
    }

    // Event Listeners
    enabledToggle.addEventListener("change", () => {
      saveSettings({ enabled: enabledToggle.checked });
    });

    themeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selectedTheme = btn.getAttribute("data-theme") || "midnight";
        const defaultAccent = THEME_DEFAULT_ACCENTS[selectedTheme] || "#7dd3fc";
        saveSettings({
          theme: selectedTheme,
          accentColor: defaultAccent,
          customAccent: false
        });
      });
    });

    accentDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const hex = dot.getAttribute("data-accent") || "#7dd3fc";
        saveSettings({
          accentColor: hex,
          customAccent: true
        });
      });
    });

    accentColorPicker.addEventListener("input", () => {
      saveSettings({
        accentColor: accentColorPicker.value,
        customAccent: true
      });
    });

    glassIntensitySlider.addEventListener("input", () => {
      saveSettings({
        glassIntensity: Number(glassIntensitySlider.value)
      });
    });

    blurIntensitySlider.addEventListener("input", () => {
      saveSettings({
        blurIntensity: Number(blurIntensitySlider.value)
      });
    });

    animationsToggle.addEventListener("change", () => {
      saveSettings({
        animationsEnabled: animationsToggle.checked
      });
    });

    reducedMotionToggle.addEventListener("change", () => {
      saveSettings({
        reducedMotion: reducedMotionToggle.checked
      });
    });

    resetBtn.addEventListener("click", () => {
      currentSettings = Object.assign({}, DEFAULT_SETTINGS);
      saveSettings(DEFAULT_SETTINGS);
      resetBtnText.textContent = "Defaults Restored";
      setTimeout(() => {
        resetBtnText.textContent = "Reset to Defaults";
      }, 1400);
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
