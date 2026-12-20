<div align="center">

<img src="icons/icon128.png" width="96" height="96" alt="Nyaa Glass icon" />

# ✨ Nyaa Glass

### Nyaa.si, reimagined in glass

A cinematic **Glassmorphism** redesign of [nyaa.si](https://nyaa.si/) for Chrome — frosted translucent surfaces, cosmic aurora lighting, anime loading screens and falling sakura petals, all while keeping **100% of the native features**: search filters, categories, sorting, pagination, magnet links and `.torrent` downloads.

**English** · [فارسی](README_FA.md)

[![Version](https://img.shields.io/badge/version-1.0.0-7c5cff)](CHANGELOG.md)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-38bdf8)](manifest.json)
[![Chrome](https://img.shields.io/badge/Chrome-Extension-34d399)](#-installation-load-unpacked)
[![License: MIT](https://img.shields.io/badge/license-MIT-f59e0b)](LICENSE)

[📦 Installation](#-installation-load-unpacked) · [🎨 Themes](#-theme-presets) · [🌸 Anime FX](#-anime-fx) · [🛠️ Troubleshooting](#️-troubleshooting)

</div>

---

## 📸 Screenshots

![Torrent list with Nyaa Glass](screenshots/home-list.png)

![Torrent page with Nyaa Glass](screenshots/torrent-page.png)

## 🌟 Highlights

- 🪟 **True Glassmorphism** — multi-stop gradient fills over smoked quartz, directional Fresnel rim lighting and specular highlights that simulate light refracting through precision-cut glass.
- 🌌 **Atmospheric stage** — soft cosmic aurora plumes breathing on gentle 24s–32s sinusoidal cycles, an architectural micro-dot grid, and a 600px cursor spotlight that illuminates the frosted surfaces as you navigate.
- 👆 **Tactile microinteractions** — dual-border glass buttons with spring press physics, semantic ambient glows (primary / success / danger / warning / info), squircle torrent action capsules and high-contrast stat pills for seeders, leechers and completed downloads.
- ⚡ **120fps performance** — GPU-composited layers with nested `backdrop-filter` redundancies removed (over 70% less rasterization overhead), zero forced reflows, and an idle-aware RAF loop that drops CPU/GPU usage to 0% while you read.
- 🎛️ **Live customization** — a glass popup with 6 theme presets and real-time controls (including backdrop blur) that apply instantly, no reload needed.
- 🔒 **Private by design** — the only permission is `storage`, used to remember your settings locally. No tracking, no analytics, no account.

## 🎨 Theme Presets

| Theme | Mood |
| --- | --- |
| 🌑 **Midnight Glass** *(default)* | Deep obsidian canvas with sky-blue & ice-sapphire auroras |
| 🔮 **Aurora Glass** | Cosmic dark surfaces with violet, amethyst and cyan nebulae |
| 💚 **Emerald Glass** | Obsidian jade with emerald, mint and seafoam glows |
| 🌊 **Deep Ocean** | Abyssal marine navy with sapphire and electric-cyan bioluminescence |
| 🌸 **Rosé Quartz** | Smoked obsidian noir with champagne rose, coral gold and warm amber |
| ❄️ **Frosted Light** | Crisp daylight silver-white with pastel prismatic auroras and dark slate type |

## 🌸 Anime FX

A dedicated effects layer (`anime-fx.js` / `anime-fx.css`) adds the playful side of Nyaa Glass:

- 🎬 **Anime GIF loading screens** while pages and searches load
- 🌸 **Falling sakura petals** on a lightweight, tab-aware canvas
- ✨ **Click sparks & energy rings** on interactive elements
- 📜 **GPU-composited scroll progress** with staggered row reveals
- 🔔 **Glass toast notifications** for feedback

> Loading-screen GIFs are streamed from Tenor's media CDN; everything else runs fully locally.

## 📦 Installation (Load Unpacked)

This extension is packaged for direct local installation — no Chrome Web Store needed:

1. Download this repository (**Code → Download ZIP**) and extract it, or clone it:
   ```bash
   git clone https://github.com/MadaraSoS/nyaa-glass-extension.git
   ```
2. Open **`chrome://extensions/`** in Google Chrome (or `edge://extensions/` / `brave://extensions/` in other Chromium browsers).
3. Enable **Developer mode** with the toggle in the top-right corner.
4. Click **Load unpacked** in the top-left toolbar.
5. Select the extracted **`nyaa-glass-extension`** folder containing `manifest.json`.
6. Open or reload **https://nyaa.si/** and enjoy the redesigned interface. 🎉

## 🗂️ Project Structure

```text
nyaa-glass-extension/
├── manifest.json     # Chrome Extension Manifest V3 configuration
├── content.js        # Zero-FOUC theme engine, storage sync & GPU-composited stage
├── anime-fx.js       # Anime GIF loading screens, sakura petals & click effects
├── anime-fx.css      # Styles for anime effects & loading screens
├── styles.css        # Scoped Glassmorphism stylesheet for all Nyaa.si pages
├── popup.html        # Customization popup (6 theme presets & live controls)
├── popup.css         # Glassmorphism stylesheet for the extension popup
├── popup.js          # Real-time settings persistence & live preview controller
├── icons/            # Extension icons (16px, 32px, 48px, 128px)
├── README.md         # English documentation
├── README_FA.md      # Persian documentation
├── CHANGELOG.md      # Release history
└── LICENSE           # MIT license
```

## 🛠️ Troubleshooting

- **Changes not appearing on an already-open tab** — reload the tab once (`Ctrl+R` / `Cmd+R`) so Chrome attaches the content script. After that, popup changes apply live without reloading.
- **Restoring the original Nyaa.si appearance** — open the **Nyaa Glass** popup from the toolbar and flip the master toggle off, or disable the extension on `chrome://extensions/` and reload the page.
- **Performance on older GPUs** — open the popup and reduce the **Backdrop Blur** slider to `6px`–`10px`, or `0px` for the lightest mode.

## 🤝 Contributing

Issues and pull requests are welcome. If you find a page where the glass breaks, a screenshot plus the page URL helps a lot.

## 📄 License

Released under the [MIT License](LICENSE).

---

<div align="center">

Made with 💜 by [MadaraSoS](https://github.com/MadaraSoS)

<sub>Nyaa Glass is an unofficial, fan-made project and is not affiliated with or endorsed by Nyaa.si.</sub>

</div>
