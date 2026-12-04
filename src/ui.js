// ============================================================================
// Oryvex Worker Panel — VexoStream v25 UI System & Templates
// - Exact VexoStream v25 ink dark + crisp light palettes, pill controls, 18px surfaces
// - Local offline-first bundled fonts: Geist, Geist Mono
// - Zero emojis: custom inline SVGs + local crisp PNG country flags (/assets/flags/*.png)
// - Smooth GPU-accelerated rack-focus IN/OUT transitions (modals, toasts, tabs)
// - English-only LTR UI
// ============================================================================

const SVG = {
  logo: `<img src="/assets/logo.png" alt="Oryvex" style="width:28px;height:28px;border-radius:8px;display:block;object-fit:cover;">`,
  globe: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18z"/></svg>`,
  zap: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>`,
  search: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  link: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  close: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  users: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.8 20a6.2 6.2 0 0 1 12.4 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.4 14.2A6.2 6.2 0 0 1 21.2 20"/></svg>`,
  pulse: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 5 12 2.5-6h4"/></svg>`,
  cloud: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  power: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/></svg>`,
  external: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
};

const FAVICON_DATA_URI =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#378eff"/><stop offset="1" stop-color="#0047d6"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><path d="M32 14L50 32L32 50L14 32Z" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><circle cx="32" cy="32" r="6" fill="#fff"/></svg>`
  );

const VEXOSTREAM_CSS = `
@font-face { font-family: 'Geist'; src: url('/assets/fonts/Geist-Regular.woff2') format('woff2'), url('/assets/fonts/Geist-Regular.ttf') format('truetype'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Geist'; src: url('/assets/fonts/Geist-Medium.woff2') format('woff2'), url('/assets/fonts/Geist-Medium.ttf') format('truetype'); font-weight: 500; font-display: swap; }
@font-face { font-family: 'Geist'; src: url('/assets/fonts/Geist-SemiBold.woff2') format('woff2'), url('/assets/fonts/Geist-SemiBold.ttf') format('truetype'); font-weight: 600; font-display: swap; }
@font-face { font-family: 'Geist'; src: url('/assets/fonts/Geist-Bold.woff2') format('woff2'), url('/assets/fonts/Geist-Bold.ttf') format('truetype'); font-weight: 700; font-display: swap; }
@font-face { font-family: 'Geist Mono'; src: url('/assets/fonts/GeistMono-Regular.woff2') format('woff2'), url('/assets/fonts/GeistMono-Regular.ttf') format('truetype'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Geist Mono'; src: url('/assets/fonts/GeistMono-Medium.woff2') format('woff2'), url('/assets/fonts/GeistMono-Medium.ttf') format('truetype'); font-weight: 500; font-display: swap; }
@font-face { font-family: 'Geist Mono'; src: url('/assets/fonts/GeistMono-SemiBold.woff2') format('woff2'), url('/assets/fonts/GeistMono-SemiBold.ttf') format('truetype'); font-weight: 600; font-display: swap; }

:root {
  --font-sans: "Geist", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  --radius-2xl: 24px;
  --ease: cubic-bezier(.3,.1,.3,1);
  --ease-out: cubic-bezier(.16,1,.3,1);
  --ease-in: cubic-bezier(.5,0,.75,0);
  --spring: cubic-bezier(.32,.72,0,1);

  /* Light Mode (VexoStream v25) */
  --bg: #f7f9fd;
  --panel: #fefeff;
  --well: #eff1f6;
  --well-2: #e2e5eb;
  --line: #dbdee4;
  --text: #0e111a;
  --text-2: #4e535c;
  --text-3: #737780;
  --blue: #246bf6;
  --blue-hover: #1d58dc;
  --green: #25984d;
  --amber: #d48e00;
  --red: #db2b33;
  --bg-rgb: 247, 249, 253;
  --panel-rgb: 254, 254, 255;
  --blue-rgb: 36, 107, 246;
  --green-rgb: 37, 152, 77;
  --amber-rgb: 212, 142, 0;
  --red-rgb: 219, 43, 51;
  --ring: rgba(13, 17, 27, .08);
  --ring-strong: rgba(13, 17, 27, .16);
  --shadow: 0 1px 2px rgba(0,0,0,.06), 0 4px 16px -8px rgba(0,0,0,.12);
  --shadow-lift: 0 22px 44px -22px rgba(11,21,45,.45), 0 2px 6px -2px rgba(11,21,45,.12);
  --scrim: rgba(2, 3, 6, .55);
  color-scheme: light;
}

html[data-theme="dark"] {
  --bg: #04060a;
  --panel: #0b0d13;
  --well: #12151c;
  --well-2: #1c1f27;
  --line: #20232a;
  --text: #f4f5f8;
  --text-2: #abaeb6;
  --text-3: #777a83;
  --blue: #378eff;
  --blue-hover: #4ca1ff;
  --green: #51c672;
  --amber: #f5ae39;
  --red: #f85452;
  --bg-rgb: 4, 6, 10;
  --panel-rgb: 11, 13, 19;
  --blue-rgb: 55, 142, 255;
  --green-rgb: 81, 198, 114;
  --amber-rgb: 245, 174, 57;
  --red-rgb: 248, 84, 82;
  --ring: rgba(255, 255, 255, .07);
  --ring-strong: rgba(255, 255, 255, .14);
  --shadow: 0 1px 2px rgba(0,0,0,.4), 0 6px 20px -10px rgba(0,0,0,.6);
  --shadow-lift: 0 26px 50px -24px rgba(0,0,0,.9), 0 0 0 1px rgba(255,255,255,.04);
  --scrim: rgba(0, 0, 1, .72);
  color-scheme: dark;
}

*, *::before, *::after { box-sizing: border-box; }
html { background: var(--bg); scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  overflow-x: hidden;
}
html.theme-anim *, html.theme-anim *::before, html.theme-anim *::after {
  transition: background-color .28s ease, border-color .28s ease, color .28s ease !important;
}
button, input, select, textarea { font-family: inherit; color: inherit; }
button { cursor: pointer; }
code, .mono { font-family: var(--font-mono); }
.ltr { direction: ltr; unicode-bidi: plaintext; }
[hidden] { display: none !important; }

/* Topbar */
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  height: 64px;
  background: rgba(var(--bg-rgb), .82);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--line);
}
.topbar-in {
  max-width: 1240px;
  height: 100%;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  font-weight: 600;
  font-size: 15px;
  letter-spacing: -.02em;
  color: var(--text);
  text-decoration: none;
}
.brand-sub {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-3);
  padding: 2px 8px;
  border-radius: 980px;
  background: var(--well);
  border: 1px solid var(--line);
}
.top-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }

/* Region Capsule Pill (ZEUS-style in VexoStream look) */
.region-capsule {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 38px;
  padding: 0 14px 0 10px;
  border-radius: 980px;
  border: 1px solid rgba(var(--blue-rgb), .32);
  background: rgba(var(--blue-rgb), .10);
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  transition: transform .18s var(--ease-out), background-color .18s ease, border-color .18s ease, box-shadow .18s ease;
}
.region-capsule:hover {
  background: rgba(var(--blue-rgb), .16);
  border-color: var(--blue);
  box-shadow: 0 0 0 3px rgba(var(--blue-rgb), .14);
}
.region-capsule:active { transform: scale(.97); }
.flag-img {
  width: 20px;
  height: 14px;
  border-radius: 3px;
  object-fit: cover;
  box-shadow: 0 0 0 1px rgba(255,255,255,.15);
  flex: none;
}
.region-code-pill {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--blue);
  background: var(--panel);
  padding: 2px 7px;
  border-radius: 980px;
  border: 1px solid var(--line);
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 38px;
  padding: 0 16px;
  border-radius: 980px;
  border: 1px solid var(--line);
  background: var(--well);
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  transition: transform .16s var(--ease-out), background-color .18s ease, border-color .18s ease, opacity .18s ease;
 text-decoration: none; }
a.btn, a.btn:hover, a.btn:focus, a.btn:visited { text-decoration: none !important; }
.btn:hover { background: var(--well-2); border-color: var(--ring-strong); }
.btn:active { transform: scale(.97); }
.btn:disabled { opacity: .45; pointer-events: none; }
.btn-primary {
  background: var(--blue);
  border-color: transparent;
  color: #fff;
}
.btn-primary:hover { background: var(--blue-hover); }
.btn-danger {
  background: rgba(var(--red-rgb), .12);
  border-color: rgba(var(--red-rgb), .25);
  color: var(--red);
}
.btn-danger:hover { background: rgba(var(--red-rgb), .2); }
.btn-icon {
  width: 38px;
  height: 38px;
  padding: 0;
  border-radius: 980px;
}
.btn-sm { height: 32px; padding: 0 12px; font-size: 12px; }
.btn-xs { height: 28px; padding: 0 10px; font-size: 11.5px; }

/* Main container */
.container {
  width: 100%;
  max-width: 1240px;
  margin: 0 auto;
  padding: 28px 24px 80px;
  flex: 1;
}
.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 24px;
}
.page-head h1 {
  margin: 0;
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 600;
  letter-spacing: -.03em;
}
.page-head p { margin: 4px 0 0; color: var(--text-2); font-size: 14px; }

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 24px;
}
@media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { .kpi-grid { grid-template-columns: 1fr; } }

.kpi-card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: var(--shadow);
}
.kpi-top { display: flex; align-items: center; justify-content: space-between; color: var(--text-3); font-size: 12px; font-weight: 600; }
.kpi-val { font-size: 26px; font-weight: 600; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.kpi-sub { font-size: 12px; color: var(--text-2); display: flex; align-items: center; gap: 6px; }

/* Panel Card */
.surface {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow);
  overflow: hidden;
}
.toolbar {
  padding: 16px 20px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.search-wrap {
  position: relative;
  flex: 1;
  min-width: 220px;
  max-width: 360px;
}
.search-wrap svg {
  position: absolute;
  top: 50%;
  inset-inline-start: 13px;
  transform: translateY(-50%);
  color: var(--text-3);
  pointer-events: none;
}
.search-input {
  width: 100%;
  height: 38px;
  padding-inline-start: 38px;
  padding-inline-end: 14px;
  border-radius: 980px;
  border: 1px solid var(--line);
  background: var(--well);
  font-size: 13px;
  outline: none;
  transition: border-color .18s ease, box-shadow .18s ease;
}
.search-input:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(var(--blue-rgb), .14); }

.seg {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 980px;
  background: var(--well);
  border: 1px solid var(--line);
}
.seg button {
  height: 30px;
  padding: 0 13px;
  border-radius: 980px;
  border: 0;
  background: transparent;
  color: var(--text-2);
  font-size: 12.5px;
  font-weight: 600;
  transition: background-color .18s ease, color .18s ease;
}
.seg button.active { background: var(--panel); color: var(--text); box-shadow: 0 1px 3px rgba(0,0,0,.18); }

/* Users Table */
.table-wrap { width: 100%; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; min-width: 780px; }
th {
  text-align: start;
  padding: 12px 16px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: .04em;
  border-bottom: 1px solid var(--line);
  background: var(--well);
}
td {
  padding: 14px 16px;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
  font-size: 13px;
}
tr:last-child td { border-bottom: 0; }
tbody tr { transition: background-color .15s ease; }
tbody tr:hover { background: rgba(var(--blue-rgb), .04); }

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: 980px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--line);
  background: var(--well);
  color: var(--text-2);
}
.badge-ok { background: rgba(var(--green-rgb), .13); color: var(--green); border-color: rgba(var(--green-rgb), .24); }
.badge-warn { background: rgba(var(--amber-rgb), .14); color: var(--amber); border-color: rgba(var(--amber-rgb), .26); }
.badge-bad { background: rgba(var(--red-rgb), .13); color: var(--red); border-color: rgba(var(--red-rgb), .25); }
.badge-blue { background: rgba(var(--blue-rgb), .13); color: var(--blue); border-color: rgba(var(--blue-rgb), .25); }

.dot { width: 7px; height: 7px; border-radius: 50%; background: currentColor; display: inline-block; }

.prog-track { width: 110px; height: 6px; border-radius: 980px; background: var(--well-2); overflow: hidden; margin-top: 5px; }
.prog-fill { height: 100%; border-radius: 980px; background: var(--blue); transition: width .3s var(--ease-out); }

.row-actions { display: inline-flex; align-items: center; gap: 6px; }
.bulk-bar {
  padding: 10px 20px;
  background: rgba(var(--blue-rgb), .09);
  border-bottom: 1px solid rgba(var(--blue-rgb), .2);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

/* Modals (VexoStream Rack-Focus GPU IN/OUT Animation) */
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: var(--scrim);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  opacity: 0;
  pointer-events: none;
  transition: opacity .22s var(--ease-out);
}
.modal-backdrop.open { opacity: 1; pointer-events: auto; }
.modal-card {
  width: 100%;
  max-width: 680px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius-2xl);
  box-shadow: var(--shadow-lift);
  transform: scale(.95);
  filter: blur(4px);
  opacity: 0;
  transition: transform .26s var(--ease-out), opacity .22s var(--ease-out), filter .24s var(--ease-out);
}
.modal-backdrop.open .modal-card { transform: scale(1); filter: blur(0); opacity: 1; }
.modal-card.wide { max-width: 820px; }
.modal-head {
  padding: 18px 22px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.modal-head h2 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -.02em; display: flex; align-items: center; gap: 9px; }
.modal-body { padding: 20px 22px; overflow-y: auto; flex: 1; }
.modal-foot {
  padding: 14px 22px;
  border-top: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

/* Form Elements */
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
@media (max-width: 640px) { .form-grid { grid-template-columns: 1fr; } }
.field { display: flex; flex-direction: column; gap: 6px; }
.field.span { grid-column: 1 / -1; }
.field label { font-size: 12px; font-weight: 600; color: var(--text-2); }
.input, .select, .textarea {
  width: 100%;
  padding: 9px 13px;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--well);
  font-size: 13px;
  outline: none;
  transition: border-color .18s ease, box-shadow .18s ease;
}
.textarea { min-height: 76px; resize: vertical; font-family: var(--font-mono); font-size: 12px; }
.input:focus, .select:focus, .textarea:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(var(--blue-rgb), .14); }

.check-row { display: flex; flex-wrap: wrap; gap: 10px; }
.check-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 13px;
  border-radius: 980px;
  border: 1px solid var(--line);
  background: var(--well);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  user-select: none;
}
.check-chip input { accent-color: var(--blue); margin: 0; }

/* Region Changer Modal Cards & List */
.mode-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 16px; }
@media (max-width: 640px) { .mode-grid { grid-template-columns: 1fr; } }
.mode-card {
  position: relative;
  padding: 14px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--well);
  cursor: pointer;
  transition: border-color .18s ease, background-color .18s ease, box-shadow .18s ease;
}
.mode-card input { position: absolute; opacity: 0; pointer-events: none; }
.mode-card.selected {
  border-color: var(--blue);
  background: rgba(var(--blue-rgb), .10);
  box-shadow: 0 0 0 2px rgba(var(--blue-rgb), .18);
}
.mode-card strong { display: flex; align-items: center; gap: 7px; font-size: 13.5px; margin-bottom: 3px; }
.mode-card span { font-size: 12px; color: var(--text-2); display: block; }

.region-list {
  max-height: 310px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-inline-end: 4px;
}
.region-item {
  display: grid;
  grid-template-columns: 155px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  width: 100%;
  text-align: start;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--well);
  font-size: 12px;
  transition: border-color .16s ease, background-color .16s ease, transform .12s ease;
}
@media (max-width: 640px) {
  .region-item { grid-template-columns: 1fr 1fr; }
}
.region-item:hover { border-color: rgba(var(--blue-rgb), .55); background: var(--well-2); }
.region-item.selected {
  border-color: var(--blue);
  background: rgba(var(--blue-rgb), .14);
  box-shadow: 0 0 0 2px rgba(var(--blue-rgb), .2);
}
.region-id { font-family: var(--font-mono); font-weight: 600; color: var(--blue); font-size: 11.5px; }
.region-country { display: inline-flex; align-items: center; gap: 7px; font-weight: 500; }

/* Config List in Modal / Status Page */
.config-box {
  background: var(--well);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}
.config-uri {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

/* Auth Page (VexoStream Exact Floating-Label Fieldset) */
.auth-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}
.auth-box { width: 100%; max-width: 420px; text-align: center; }
.auth-logo {
  width: 68px;
  height: 68px;
  margin: 0 auto 20px;
  border-radius: 20px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #378eff 0%, #0047d6 100%);
  box-shadow: 0 14px 32px -10px rgba(36,107,246,.55);
}
.auth-box h1 { margin: 0; font-size: 28px; font-weight: 600; letter-spacing: -.03em; }
.auth-box p { margin: 8px 0 24px; color: var(--text-2); font-size: 14px; }
.fieldset {
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: var(--panel);
  text-align: start;
}
.fl { position: relative; display: block; }
.fl + .fl { border-top: 1px solid var(--line); }
.fl input {
  width: 100%;
  height: 56px;
  padding: 22px 16px 6px;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 15px;
}
.fl span {
  position: absolute;
  inset-inline-start: 16px;
  top: 18px;
  color: var(--text-3);
  font-size: 14px;
  pointer-events: none;
  transition: all .18s var(--ease);
}
.fl input:focus + span, .fl input:not(:placeholder-shown) + span { top: 8px; font-size: 11px; color: var(--blue); }
.fl:focus-within { box-shadow: inset 0 0 0 2px var(--blue); }

/* Toast */
.toast-stack {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}
.toast {
  pointer-events: auto;
  padding: 10px 18px;
  border-radius: 980px;
  background: var(--panel);
  border: 1px solid var(--line);
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  box-shadow: var(--shadow-lift);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  opacity: 0;
  transform: scale(.92) translateY(-6px);
  transition: opacity .22s var(--ease-out), transform .24s var(--ease-out);
}
.toast.show { opacity: 1; transform: scale(1) translateY(0); }
.toast.ok { border-color: rgba(var(--green-rgb), .4); color: var(--green); }
.toast.err { border-color: rgba(var(--red-rgb), .4); color: var(--red); }

.empty-state { padding: 48px 20px; text-align: center; color: var(--text-2); }
.spin { animation: ovxSpin .8s linear infinite; }
@keyframes ovxSpin { to { transform: rotate(360deg); } }

/* Full Responsive & Zero-Clip Hardening */
.modal-card { min-width: 0; overflow: hidden; }
.modal-body { min-width: 0; overflow-x: hidden; }
.modal-body > * { min-width: 0; max-width: 100%; }
.config-box {
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  flex-wrap: nowrap;
}
.config-box .badge, .config-box .btn { flex: 0 0 auto; white-space: nowrap; }
.config-uri { flex: 1 1 0%; width: 0; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.region-item { min-width: 0; max-width: 100%; }
.region-item > * { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
@media (max-width: 760px) {
  .topbar { height: auto; min-height: 60px; padding: 8px 0; }
  .topbar-in { padding: 0 14px; flex-wrap: wrap; row-gap: 8px; }
  .brand-sub { display: none; }
  .top-actions { width: 100%; justify-content: flex-end; }
  .region-capsule { max-width: 100%; overflow: hidden; }
  .container { padding: 18px 14px 64px; }
  .toolbar { padding: 12px 14px; }
  .search-wrap { max-width: 100%; width: 100%; }
  .seg { max-width: 100%; overflow-x: auto; }
}
@media (max-width: 640px) {
  .modal-backdrop { padding: 10px; }
  .modal-card { max-height: 92dvh; border-radius: 18px; }
  .modal-head, .modal-foot { padding: 14px 16px; }
  .modal-body { padding: 14px 16px; }
  .config-box { flex-wrap: wrap; gap: 8px; padding: 10px 12px; }
  .config-uri { flex: 1 1 100%; width: 100%; order: 3; }
  .region-item { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 6px; padding: 9px 10px; }
  .kpi-card { padding: 14px 16px; }
}

`;

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function baseHead(title) {
  return `<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <link rel="icon" type="image/png" href="/assets/logo.png">
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/Geist-Regular.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/Geist-SemiBold.woff2" crossorigin>
  <style>${VEXOSTREAM_CSS}</style>
  <script>
    (function(){
      var t = localStorage.getItem('oryvex_theme') || 'dark';
      document.documentElement.setAttribute('data-theme', t);
      document.documentElement.setAttribute('lang', 'en');
      document.documentElement.setAttribute('dir', 'ltr');
    })();
  </script>
</head>`;
}

export function renderAuthPage({ isSetup, host }) {
  return `${baseHead(isSetup ? "Setup — Oryvex Worker Panel" : "Sign In — Oryvex Worker Panel")}
<body>
  <div class="toast-stack" id="toastStack"></div>
  <main class="auth-wrap">
    <div class="auth-box">
      <div class="auth-logo" style="background:transparent;box-shadow:none;padding:0"><img src="/assets/logo.png" alt="Oryvex Worker Panel" style="width:72px;height:72px;border-radius:18px;display:block"></div>
      <h1>Oryvex Worker Panel</h1>
      <p id="authSub">${isSetup ? "Create your admin password to initialize this direct Region Changer worker." : "Sign in to manage direct configs and Cloudflare Worker regions."}</p>
      <form id="authForm">
        <div class="fieldset">
          <label class="fl">
            <input type="password" id="pwd" required minlength="4" placeholder=" " autocomplete="current-password">
            <span id="pwdLabel">${isSetup ? "New Admin Password" : "Admin Password"}</span>
          </label>
          ${
            isSetup
              ? `<label class="fl">
            <input type="password" id="cfToken" placeholder=" " autocomplete="off">
            <span id="cfLabel">Cloudflare API Token (Optional — for Region Changer)</span>
          </label>`
              : ""
          }
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%;height:46px;margin-top:16px" id="authBtn">
          ${isSetup ? "Initialize Panel" : "Sign In"}
        </button>
      </form>
      <div style="margin-top:18px;font-size:12px;color:var(--text-3)" class="mono">${esc(host)}</div>
    </div>
  </main>
  <script>
    const isSetup = ${isSetup ? "true" : "false"};
    function showToast(msg, type) {
      const s = document.getElementById('toastStack');
      const el = document.createElement('div');
      el.className = 'toast ' + (type || '');
      el.textContent = msg;
      s.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
      setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 3200);
    }
    document.getElementById('authForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('authBtn');
      btn.disabled = true;
      try {
        const body = { password: document.getElementById('pwd').value };
        const cfEl = document.getElementById('cfToken');
        if (cfEl && cfEl.value.trim()) body.cf_token = cfEl.value.trim();
        const res = await fetch(isSetup ? '/api/auth/setup' : '/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          window.location.href = '/';
        } else {
          showToast(data.error || 'Authentication failed', 'err');
          btn.disabled = false;
        }
      } catch (_) {
        showToast('Network error', 'err');
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>`;
}

export function renderStatusPage({ user, links, subUrl, placementMeta, host }) {
  const usedGb = Number(user.live_used_gb || 0).toFixed(2);
  const limitText = user.limit_gb ? `${user.limit_gb} GB` : "Unlimited";
  const pct = user.limit_gb ? Math.min(100, Math.round((Number(usedGb) / user.limit_gb) * 100)) : 0;
  const flagHtml =
    placementMeta.iso && placementMeta.iso !== "SMART"
      ? `<img class="flag-img" src="/assets/flags/${placementMeta.iso.toLowerCase()}.png" alt="${esc(placementMeta.iso)}">`
      : SVG.zap;

  return `${baseHead(`${user.username} — Oryvex Worker Panel`)}
<body>
  <div class="toast-stack" id="toastStack"></div>
  <header class="topbar">
    <div class="topbar-in">
      <div class="brand">${SVG.logo}<span>Oryvex Worker Panel</span></div>
      <div class="region-capsule" style="cursor:default">
        ${flagHtml}
        <span>${esc(placementMeta.country)}</span>
        <span class="region-code-pill ltr">${esc(placementMeta.placement)}</span>
      </div>
    </div>
  </header>
  <main class="container" style="max-width:860px">
    <div class="page-head">
      <div>
        <h1>${esc(user.username)}</h1>
        <p class="mono ltr">${esc(host)} · Direct Cloudflare Placement</p>
      </div>
      <span class="badge ${user.is_expired ? "badge-bad" : "badge-ok"}">
        <span class="dot"></span>${user.is_expired ? "Expired / Inactive" : "Active Direct"}
      </span>
    </div>

    <div class="kpi-grid" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="kpi-card">
        <div class="kpi-top">Traffic Used</div>
        <div class="kpi-val">${usedGb} GB</div>
        <div class="kpi-sub">Limit: ${esc(limitText)}</div>
        ${user.limit_gb ? `<div class="prog-track" style="width:100%"><div class="prog-fill" style="width:${pct}%"></div></div>` : ""}
      </div>
      <div class="kpi-card">
        <div class="kpi-top">Egress Region</div>
        <div class="kpi-val" style="font-size:18px;display:flex;align-items:center;gap:8px">${flagHtml}<span>${esc(placementMeta.country)}</span></div>
        <div class="kpi-sub mono ltr">${esc(placementMeta.placement)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top">Direct Configs</div>
        <div class="kpi-val">${links.length}</div>
        <div class="kpi-sub">${esc(String(user.connection_type || "vless").toUpperCase())}</div>
      </div>
    </div>

    <section class="surface" style="padding:20px;margin-bottom:20px">
      <div style="font-weight:600;margin-bottom:10px">Subscription Link (v2rayNG / v2rayN / Hiddify / Streisand)</div>
      <div class="config-box">
        <div class="config-uri ltr">${esc(subUrl)}</div>
        <button class="btn btn-primary btn-sm" data-copy="${esc(subUrl)}" onclick="copyTxt(this.dataset.copy)">${SVG.copy} Copy Sub</button>
      </div>
    </section>

    <section class="surface" style="padding:20px">
      <div style="font-weight:600;margin-bottom:12px">Individual Direct Configs</div>
      ${links
        .map(
          (l) => `<div class="config-box">
        <span class="badge badge-blue">${esc(l.protocol)}</span>
        <div class="config-uri ltr" title="${esc(l.remark)}">${esc(l.uri)}</div>
        <button class="btn btn-sm" data-copy="${esc(l.uri)}" onclick="copyTxt(this.dataset.copy)">${SVG.copy} Copy</button>
      </div>`
        )
        .join("")}
    </section>
  </main>
  <script>
    function copyTxt(t) {
      const done = () => {
        const s = document.getElementById('toastStack');
        const el = document.createElement('div');
        el.className = 'toast ok';
        el.textContent = 'Copied to clipboard';
        s.appendChild(el);
        requestAnimationFrame(() => el.classList.add('show'));
        setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 2400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(done).catch(() => fallbackCopy(t, done));
      } else {
        fallbackCopy(t, done);
      }
    }
    function fallbackCopy(t, cb) {
      const ta = document.createElement('textarea');
      ta.value = t;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); if (cb) cb(); } catch (_) {}
      ta.remove();
    }
  </script>
</body>
</html>`;
}

export function renderDashboardPage({ host, origin, placement, placementMeta, placementData, cfTokenConfigured }) {
  return `${baseHead("Oryvex Worker Panel")}
<body>
  <div class="toast-stack" id="toastStack"></div>

  <header class="topbar">
    <div class="topbar-in">
      <a class="brand" href="/">
        ${SVG.logo}
        <span>Oryvex Worker Panel</span>
        <span class="brand-sub">Direct Only</span>
      </a>
      <div class="top-actions">
        <button class="region-capsule" id="regionCapsuleBtn" onclick="openPlacementModal()" title="Cloudflare Worker Region Changer">
          <span id="capsuleFlag"></span>
          <span id="capsuleName">${esc(placementMeta.country)}</span>
          <span class="region-code-pill ltr" id="capsuleCode">${esc(placement)}</span>
        </button>
        <button class="btn btn-primary" onclick="openUserModal()">
          ${SVG.plus}
          <span>New User</span>
        </button>
        <button class="btn btn-icon" onclick="openSettingsModal()" title="Settings">${SVG.gear}</button>
        <button class="btn btn-icon" id="themeBtn" onclick="toggleTheme()" title="Theme">${SVG.sun}</button>
        <button class="btn btn-icon" onclick="logout()" title="Logout">${SVG.logout}</button>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="page-head">
      <div>
        <h1>Direct Config & Region Control</h1>
        <p>Zero external proxies — egress IP and country are controlled strictly via Cloudflare Worker Placement.</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="badge badge-blue mono ltr">${esc(host)}</span>
        <button class="btn btn-sm" onclick="refreshAll()">${SVG.refresh} <span>Refresh</span></button>
      </div>
    </div>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-top"><span>Total Users</span>${SVG.users}</div>
        <div class="kpi-val" id="kpiTotal">0</div>
        <div class="kpi-sub"><span id="kpiActive">0</span> <span>active</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span>Online Now</span>${SVG.pulse}</div>
        <div class="kpi-val" id="kpiOnline">0</div>
        <div class="kpi-sub">Live direct tunnels</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-top"><span>Total Traffic</span>${SVG.cloud}</div>
        <div class="kpi-val" id="kpiGb">0.00 GB</div>
        <div class="kpi-sub"><span id="kpiReqs">0</span> <span>requests</span></div>
      </div>
      <div class="kpi-card" style="cursor:pointer" onclick="openPlacementModal()">
        <div class="kpi-top"><span>Worker Egress Region</span>${SVG.globe}</div>
        <div class="kpi-val" style="font-size:19px;display:flex;align-items:center;gap:8px" id="kpiRegionName"></div>
        <div class="kpi-sub mono ltr" id="kpiRegionCode">${esc(placement)}</div>
      </div>
    </section>

    <section class="surface">
      <div class="toolbar">
        <div class="search-wrap">
          ${SVG.search}
          <input type="text" class="search-input" id="userSearch" placeholder="Search users..." oninput="renderUsers()">
        </div>
        <div class="seg" id="statusFilter">
          <button class="active" data-filter="all" onclick="setFilter('all', this)">All</button>
          <button data-filter="active" onclick="setFilter('active', this)">Active</button>
          <button data-filter="online" onclick="setFilter('online', this)">Online</button>
          <button data-filter="inactive" onclick="setFilter('inactive', this)">Inactive</button>
          <button data-filter="expired" onclick="setFilter('expired', this)">Expired</button>
        </div>
      </div>

      <div class="bulk-bar" id="bulkBar" hidden>
        <div style="font-weight:600;font-size:13px"><span id="bulkCount">0</span> <span>selected</span></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-xs" onclick="runBulk('enable')">Enable</button>
          <button class="btn btn-xs" onclick="runBulk('disable')">Disable</button>
          <button class="btn btn-xs" onclick="runBulk('reset')">Reset Usage</button>
          <button class="btn btn-xs btn-danger" onclick="runBulk('delete')">Delete</button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th style="width:36px"><input type="checkbox" id="selectAllChk" onchange="toggleSelectAll(this)"></th>
              <th>User</th>
              <th>Protocols</th>
              <th>Egress Region</th>
              <th>Traffic / Quota</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="usersTbody">
            <tr><td colspan="7" class="empty-state">Loading...</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <!-- REGION CHANGER MODAL (ZEUS Exact 135-Region Placement Switcher) -->
  <div class="modal-backdrop" id="placementModal">
    <div class="modal-card wide">
      <div class="modal-head">
        <h2>${SVG.globe} <span>Cloudflare Worker Region Changer</span></h2>
        <button class="btn btn-icon btn-sm" onclick="closeModal('placementModal')">${SVG.close}</button>
      </div>
      <div class="modal-body">
        <div class="mode-grid">
          <label class="mode-card" id="modeCardSmart" onclick="selectPlacementMode('smart')">
            <input type="radio" name="pMode" value="smart">
            <strong>${SVG.zap} <span>Smart Placement</span></strong>
            <span>Cloudflare automatically picks the fastest egress datacenter.</span>
          </label>
          <label class="mode-card" id="modeCardManual" onclick="selectPlacementMode('manual')">
            <input type="radio" name="pMode" value="manual">
            <strong>${SVG.globe} <span>Manual Cloud Region</span></strong>
            <span>Pin Worker egress to any of 135 AWS, Azure, or GCP datacenters.</span>
          </label>
          <label class="mode-card" id="modeCardOff" onclick="selectPlacementMode('off')">
            <input type="radio" name="pMode" value="off">
            <strong>${SVG.power} <span>Off (Edge Default)</span></strong>
            <span>Execute directly at the nearest Cloudflare Edge PoP.</span>
          </label>
        </div>

        <div id="manualRegionWrap" hidden>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px">
            <div class="seg" id="providerTabs">
              <button class="active" onclick="selectProvider('AWS', this)">AWS (34)</button>
              <button onclick="selectProvider('Azure', this)">Azure (58)</button>
              <button onclick="selectProvider('GCP', this)">GCP (43)</button>
            </div>
            <div class="search-wrap" style="max-width:260px">
              ${SVG.search}
              <input type="text" class="search-input" id="regionSearch" placeholder="Filter city, country, ID..." oninput="renderRegionList()">
            </div>
          </div>
          <div class="region-list" id="regionList"></div>
        </div>
        <input type="hidden" id="selectedRegionVal" value="">
      </div>
      <div class="modal-foot">
        <button class="btn" onclick="closeModal('placementModal')">Cancel</button>
        <button class="btn btn-primary" id="applyRegionBtn" onclick="submitPlacement()">
          ${SVG.check} <span>Apply & Deploy Region</span>
        </button>
      </div>
    </div>
  </div>

  <!-- CREATE / EDIT USER MODAL (Direct Only — Zero Proxy Fields) -->
  <div class="modal-backdrop" id="userModal">
    <div class="modal-card wide">
      <div class="modal-head">
        <h2 id="userModalTitle">New Direct User</h2>
        <button class="btn btn-icon btn-sm" onclick="closeModal('userModal')">${SVG.close}</button>
      </div>
      <div class="modal-body">
        <form id="userForm" class="form-grid">
          <input type="hidden" id="editOrigUsername">
          <div class="field">
            <label>Username</label>
            <input type="text" class="input ltr" id="uUsername" required placeholder="e.g. ali_direct">
          </div>
          <div class="field">
            <label>UUID</label>
            <div style="display:flex;gap:6px">
              <input type="text" class="input mono ltr" id="uUuid" placeholder="Auto-generated">
              <button type="button" class="btn btn-sm" onclick="genUuid()">${SVG.refresh}</button>
            </div>
          </div>
          <div class="field span">
            <label>Direct Protocols</label>
            <div class="check-row">
              <label class="check-chip"><input type="checkbox" id="pVless" checked> VLESS (WS)</label>
              <label class="check-chip"><input type="checkbox" id="pTrojan"> Trojan (WS)</label>
            </div>
          </div>
          <div class="field">
            <label>Ports (comma separated)</label>
            <input type="text" class="input mono ltr" id="uPort" value="443">
          </div>
          <div class="field">
            <label>TLS Fingerprint</label>
            <select class="select ltr" id="uFp">
              <option value="chrome">chrome</option>
              <option value="firefox">firefox</option>
              <option value="safari">safari</option>
              <option value="ios">ios</option>
              <option value="android">android</option>
              <option value="edge">edge</option>
              <option value="randomized">randomized</option>
            </select>
          </div>
          <div class="field span">
            <label>Clean Cloudflare IPs / Domains (one per line — leave empty for built-in Clean IPs)</label>
            <textarea class="textarea ltr" id="uIps" placeholder="104.16.132.229&#10;www.cloudflare.com"></textarea>
          </div>
          <div class="field span">
            <label>ISP TLS Fragment Presets</label>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn btn-xs" onclick="setFrag('100-200','10-20')">MCI</button>
              <button type="button" class="btn btn-xs" onclick="setFrag('10-20','10-20')">Irancell</button>
              <button type="button" class="btn btn-xs" onclick="setFrag('50-100','5-15')">Rightel</button>
              <button type="button" class="btn btn-xs" onclick="setFrag('200-3000','1-2')">TCI</button>
              <button type="button" class="btn btn-xs" onclick="setFrag('40-60','2-5')">Gaming</button>
              <button type="button" class="btn btn-xs" onclick="setFrag('','')">Off</button>
            </div>
          </div>
          <div class="field">
            <label>Fragment Length</label>
            <input type="text" class="input mono ltr" id="uFragLen" value="100-200" placeholder="100-200">
          </div>
          <div class="field">
            <label>Fragment Interval (ms)</label>
            <input type="text" class="input mono ltr" id="uFragInt" value="10-20" placeholder="10-20">
          </div>
          <div class="field">
            <label>Traffic Limit (GB)</label>
            <input type="number" step="0.1" min="0" class="input ltr" id="uLimitGb" placeholder="Unlimited">
          </div>
          <div class="field">
            <label>Expiry (Days)</label>
            <input type="number" min="1" class="input ltr" id="uExpiry" placeholder="Unlimited">
          </div>
          <div class="field">
            <label>Request Limit</label>
            <input type="number" min="1" class="input ltr" id="uLimitReq" placeholder="Unlimited">
          </div>
          <div class="field">
            <label>Concurrent IP Limit</label>
            <input type="number" min="1" class="input ltr" id="uIpLimit" placeholder="Unlimited">
          </div>
          <div class="field span">
            <label>ECH (Encrypted Client Hello)</label>
            <input type="text" class="input mono ltr" id="uEch" placeholder="Optional: cloudflare-ech.com+https://dns.google/dns-query">
          </div>
          <div class="field span">
            <div class="check-row">
              <label class="check-chip"><input type="checkbox" id="uStartFirst"> <span>Start expiry on first connect</span></label>
              <label class="check-chip"><input type="checkbox" id="uBlockAds"> <span>Block Ads (DoH)</span></label>
              <label class="check-chip"><input type="checkbox" id="uBlockAdult"> <span>Block Adult (DoH)</span></label>
            </div>
          </div>
        </form>
      </div>
      <div class="modal-foot">
        <button class="btn" onclick="closeModal('userModal')">Cancel</button>
        <button class="btn btn-primary" onclick="saveUser()">Save User</button>
      </div>
    </div>
  </div>

  <!-- LINKS & SUBSCRIPTION MODAL -->
  <div class="modal-backdrop" id="linksModal">
    <div class="modal-card wide">
      <div class="modal-head">
        <h2>${SVG.link} <span id="linksModalTitle">Direct Configs</span></h2>
        <button class="btn btn-icon btn-sm" onclick="closeModal('linksModal')">${SVG.close}</button>
      </div>
      <div class="modal-body" id="linksModalBody"></div>
      <div class="modal-foot">
        <button class="btn" onclick="closeModal('linksModal')">Close</button>
      </div>
    </div>
  </div>

  <!-- SETTINGS & CLOUDFLARE TOKEN MODAL -->
  <div class="modal-backdrop" id="settingsModal">
    <div class="modal-card">
      <div class="modal-head">
        <h2>${SVG.gear} <span>Panel Settings & Cloudflare API</span></h2>
        <button class="btn btn-icon btn-sm" onclick="closeModal('settingsModal')">${SVG.close}</button>
      </div>
      <div class="modal-body" style="display:flex;flex-direction:column;gap:20px">
        <div class="field">
          <label>Cloudflare API Token (Workers Scripts:Edit + Account:Read)</label>
          <div style="display:flex;gap:8px">
            <input type="password" class="input mono ltr" id="settingsCfToken" placeholder="Paste Cloudflare API Token...">
            <button class="btn btn-primary" onclick="saveCfToken()">Save Token</button>
          </div>
          <small style="color:var(--text-3)" id="cfTokenHint">${cfTokenConfigured ? "Cloudflare API Token is configured." : "Required to query & switch Worker placement regions."}</small>
        </div>
        <div style="border-top:1px solid var(--line);padding-top:16px">
          <div style="font-weight:600;margin-bottom:12px">Change Admin Password</div>
          <div class="form-grid">
            <div class="field">
              <label>Current Password</label>
              <input type="password" class="input" id="currPwd">
            </div>
            <div class="field">
              <label>New Password</label>
              <input type="password" class="input" id="newPwd">
            </div>
          </div>
          <button class="btn btn-sm" style="margin-top:12px" onclick="changePassword()">Update Password</button>
        </div>
      </div>
    </div>
  </div>

  <script>
    const PLACEMENT_DATA = ${JSON.stringify(placementData)};
    const PANEL_ORIGIN = ${JSON.stringify(origin)};
    let currentPlacement = ${JSON.stringify(placement)};
    let currentPlacementMeta = ${JSON.stringify(placementMeta)};
    let currentProvider = 'AWS';
    let allUsers = [];
    let currentFilter = 'all';
    let selectedUsers = new Set();
    let pendingRegionApply = null;

    function syncThemeIcon() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      document.getElementById('themeBtn').innerHTML = dark ? ${JSON.stringify(SVG.sun)} : ${JSON.stringify(SVG.moon)};
    }
    function toggleTheme() {
      document.documentElement.classList.add('theme-anim');
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('oryvex_theme', next);
      syncThemeIcon();
      setTimeout(() => document.documentElement.classList.remove('theme-anim'), 320);
    }

    function showToast(msg, type = '') {
      const stack = document.getElementById('toastStack');
      const el = document.createElement('div');
      el.className = 'toast ' + type;
      el.textContent = msg;
      stack.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
      setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 3200);
    }
    function escHtml(s) {
      return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function openModal(id) { document.getElementById(id).classList.add('open'); }
    function closeModal(id) { document.getElementById(id).classList.remove('open'); }

    function flagHtmlForIso(iso) {
      if (!iso) return ${JSON.stringify(SVG.globe)};
      if (iso === 'SMART') return ${JSON.stringify(SVG.zap)};
      return '<img class="flag-img" src="/assets/flags/' + iso.toLowerCase() + '.png" alt="' + iso + '">';
    }

    function updateRegionUI(placement, meta) {
      currentPlacement = placement;
      currentPlacementMeta = meta;
      const fHtml = flagHtmlForIso(meta.iso);
      document.getElementById('capsuleFlag').innerHTML = fHtml;
      document.getElementById('capsuleName').textContent = meta.country || meta.name;
      document.getElementById('capsuleCode').textContent = placement;
      document.getElementById('kpiRegionName').innerHTML = fHtml + '<span>' + (meta.country || meta.name) + '</span>';
      document.getElementById('kpiRegionCode').textContent = placement;
    }

    async function refreshAll() {
      try {
        const [uRes, sRes] = await Promise.all([fetch('/api/users'), fetch('/api/stats')]);
        if (uRes.ok) {
          const ud = await uRes.json();
          allUsers = ud.users || [];
          renderUsers();
        }
        if (sRes.ok) {
          const sd = await sRes.json();
          if (sd.stats) {
            document.getElementById('kpiTotal').textContent = sd.stats.totalUsers;
            document.getElementById('kpiActive').textContent = sd.stats.activeUsers;
            document.getElementById('kpiOnline').textContent = sd.stats.onlineUsers;
            document.getElementById('kpiGb').textContent = Number(sd.stats.totalGb || 0).toFixed(2) + ' GB';
            document.getElementById('kpiReqs').textContent = (sd.stats.totalReqs || 0).toLocaleString();
          }
          if (sd.placement && sd.placementMeta) updateRegionUI(sd.placement, sd.placementMeta);
        }
      } catch (_) {}
    }

    function setFilter(f, btn) {
      currentFilter = f;
      document.querySelectorAll('#statusFilter button').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      renderUsers();
    }

    function renderUsers() {
      const q = (document.getElementById('userSearch').value || '').trim().toLowerCase();
      const filtered = allUsers.filter(u => {
        if (q && !u.username.toLowerCase().includes(q) && !u.uuid.toLowerCase().includes(q)) return false;
        if (currentFilter === 'active') return u.is_active === 1 && !u.is_expired;
        if (currentFilter === 'online') return u.is_online;
        if (currentFilter === 'inactive') return u.is_active === 0;
        if (currentFilter === 'expired') return u.is_expired;
        return true;
      });
      const tbody = document.getElementById('usersTbody');
      if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No direct users found. Click "New User" to create one.</td></tr>';
        return;
      }
      tbody.innerHTML = filtered.map(u => {
        const protos = String(u.connection_type || 'vless').split(',').map(p => '<span class="badge badge-blue">' + p.trim().toUpperCase() + '</span>').join(' ');
        const used = Number(u.live_used_gb || 0).toFixed(2);
        const lim = u.limit_gb ? u.limit_gb + ' GB' : 'Unlimited';
        const pct = u.limit_gb ? Math.min(100, Math.round((Number(used) / u.limit_gb) * 100)) : 0;
        const iso = u.region_iso || currentPlacementMeta.iso || '';
        const statusBadge = u.is_online
          ? '<span class="badge badge-ok"><span class="dot"></span>Online</span>'
          : (u.is_expired ? '<span class="badge badge-bad"><span class="dot"></span>Expired</span>'
          : (u.is_active === 0 ? '<span class="badge badge-warn"><span class="dot"></span>Disabled</span>'
          : '<span class="badge badge-ok"><span class="dot"></span>Active</span>'));
        const checked = selectedUsers.has(u.username) ? 'checked' : '';
        const encUser = encodeURIComponent(u.username);
        return '<tr>' +
          '<td><input type="checkbox" ' + checked + ' data-username="' + escHtml(u.username) + '" onchange="toggleSelectUser(this.dataset.username, this.checked)"></td>' +
          '<td><div style="font-weight:600">' + escHtml(u.username) + '</div><div class="mono ltr" style="font-size:11px;color:var(--text-3)">' + escHtml(u.uuid.slice(0, 18)) + '...</div></td>' +
          '<td><div style="display:flex;gap:4px;flex-wrap:wrap">' + protos + '</div></td>' +
          '<td><div class="region-country">' + flagHtmlForIso(iso) + '<span class="mono ltr" style="font-size:12px">' + escHtml(iso || 'DIRECT') + '</span></div></td>' +
          '<td><div class="mono" style="font-size:12px">' + used + ' / ' + lim + '</div>' + (u.limit_gb ? '<div class="prog-track"><div class="prog-fill" style="width:' + pct + '%"></div></div>' : '') + '</td>' +
          '<td>' + statusBadge + '</td>' +
          '<td><div class="row-actions">' +
            '<button class="btn btn-xs btn-primary" data-user="' + encUser + '" onclick="openLinksModal(this.dataset.user)" title="Configs & Sub">' + ${JSON.stringify(SVG.link)} + '</button>' +
            '<button class="btn btn-xs" data-user="' + encUser + '" onclick="openUserModal(this.dataset.user)" title="Edit">' + ${JSON.stringify(SVG.edit)} + '</button>' +
            '<button class="btn btn-xs" data-user="' + encUser + '" onclick="toggleUser(this.dataset.user)" title="Enable/Disable">' + ${JSON.stringify(SVG.power)} + '</button>' +
            '<button class="btn btn-xs" data-user="' + encUser + '" onclick="resetUser(this.dataset.user)" title="Reset Usage">' + ${JSON.stringify(SVG.refresh)} + '</button>' +
            '<button class="btn btn-xs btn-danger" data-user="' + encUser + '" onclick="deleteUser(this.dataset.user)" title="Delete">' + ${JSON.stringify(SVG.trash)} + '</button>' +
          '</div></td>' +
        '</tr>';
      }).join('');
    }

    function toggleSelectUser(uname, on) {
      if (on) selectedUsers.add(uname); else selectedUsers.delete(uname);
      syncBulkBar();
    }
    function toggleSelectAll(chk) {
      selectedUsers.clear();
      if (chk.checked) allUsers.forEach(u => selectedUsers.add(u.username));
      syncBulkBar();
      renderUsers();
    }
    function syncBulkBar() {
      const bar = document.getElementById('bulkBar');
      document.getElementById('bulkCount').textContent = selectedUsers.size;
      bar.hidden = selectedUsers.size === 0;
    }
    async function runBulk(action) {
      if (action === 'delete' && !confirm('Delete selected users?')) return;
      const res = await fetch('/api/users/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, usernames: Array.from(selectedUsers) })
      });
      if (res.ok) {
        selectedUsers.clear();
        syncBulkBar();
        showToast('Bulk action applied', 'ok');
        refreshAll();
      }
    }

    // ---- REGION CHANGER (ZEUS EXACT) ----
    async function openPlacementModal() {
      openModal('placementModal');
      try {
        const res = await fetch('/api/placement-status');
        const data = await res.json();
        if (res.ok && data.success) {
          updateRegionUI(data.placement, data.meta);
          syncPlacementModalState(data.placement);
        } else {
          syncPlacementModalState(currentPlacement);
        }
      } catch (_) {
        syncPlacementModalState(currentPlacement);
      }
    }

    function syncPlacementModalState(plc) {
      const val = String(plc || 'smart').toLowerCase();
      document.getElementById('selectedRegionVal').value = val;
      if (val === 'smart') {
        selectPlacementMode('smart');
      } else if (val === 'off' || val === 'none') {
        selectPlacementMode('off');
      } else {
        const parts = val.split(':');
        if (parts.length === 2) {
          const pMap = { aws: 'AWS', azure: 'Azure', gcp: 'GCP' };
          if (pMap[parts[0]]) currentProvider = pMap[parts[0]];
        }
        selectPlacementMode('manual');
        document.querySelectorAll('#providerTabs button').forEach(b => {
          b.classList.toggle('active', b.textContent.startsWith(currentProvider));
        });
        renderRegionList();
      }
    }

    function selectPlacementMode(mode) {
      document.getElementById('modeCardSmart').classList.toggle('selected', mode === 'smart');
      document.getElementById('modeCardManual').classList.toggle('selected', mode === 'manual');
      document.getElementById('modeCardOff').classList.toggle('selected', mode === 'off');
      const wrap = document.getElementById('manualRegionWrap');
      if (mode === 'manual') {
        wrap.hidden = false;
        renderRegionList();
      } else {
        wrap.hidden = true;
        document.getElementById('selectedRegionVal').value = mode;
      }
    }

    function selectProvider(prov, btn) {
      currentProvider = prov;
      document.querySelectorAll('#providerTabs button').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      renderRegionList();
    }

    function renderRegionList() {
      const q = (document.getElementById('regionSearch').value || '').trim().toLowerCase();
      const selected = (document.getElementById('selectedRegionVal').value || '').toLowerCase();
      const list = PLACEMENT_DATA.providers[currentProvider].regions.filter(r => {
        if (!q) return true;
        return r.id.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || r.country.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);
      });
      const el = document.getElementById('regionList');
      el.innerHTML = list.map(r => {
        const val = currentProvider.toLowerCase() + ':' + r.id.toLowerCase();
        const isSel = selected === val;
        return '<button type="button" class="region-item ' + (isSel ? 'selected' : '') + '" data-region="' + escHtml(val) + '" onclick="pickRegion(this.dataset.region)">' +
          '<span class="region-id ltr">' + escHtml(r.id) + '</span>' +
          '<span>' + escHtml(r.name) + '</span>' +
          '<span class="region-country">' + flagHtmlForIso(r.iso) + '<span>' + escHtml(r.country) + '</span></span>' +
          '<span style="color:var(--text-3)">' + escHtml(r.location) + '</span>' +
        '</button>';
      }).join('');
    }

    function pickRegion(val) {
      document.getElementById('selectedRegionVal').value = val;
      renderRegionList();
    }

    async function submitPlacement() {
      const val = document.getElementById('selectedRegionVal').value;
      if (!val) { showToast('Select a region first', 'err'); return; }
      const btn = document.getElementById('applyRegionBtn');
      btn.disabled = true;
      try {
        const res = await fetch('/api/update-placement', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ region: val })
        });
        const data = await res.json();
        if (res.status === 400 && (data.error === 'TOKEN_REQUIRED' || data.error === 'INVALID_TOKEN')) {
          pendingRegionApply = val;
          closeModal('placementModal');
          openSettingsModal();
          showToast('Enter your Cloudflare API Token to apply Worker region changes.', 'err');
          return;
        }
        if (res.ok && data.success) {
          updateRegionUI(data.placement, data.meta);
          closeModal('placementModal');
          showToast('Region updated & deployed: ' + data.placement, 'ok');
          refreshAll();
        } else {
          showToast(data.error || 'Region update failed', 'err');
        }
      } catch (_) {
        showToast('Network error updating region', 'err');
      } finally {
        btn.disabled = false;
      }
    }

    // ---- USER CRUD ----
    function genUuid() { document.getElementById('uUuid').value = crypto.randomUUID(); }
    function setFrag(len, intv) {
      document.getElementById('uFragLen').value = len;
      document.getElementById('uFragInt').value = intv;
    }

    function openUserModal(encodedName = null) {
      const form = document.getElementById('userForm');
      form.reset();
      document.getElementById('editOrigUsername').value = '';
      if (!encodedName) {
        document.getElementById('userModalTitle').textContent = 'New Direct User';
        document.getElementById('uUuid').value = crypto.randomUUID();
        document.getElementById('uUuid').readOnly = false;
        document.getElementById('pVless').checked = true;
        document.getElementById('uPort').value = '2082,443';
        document.getElementById('uFragLen').value = '100-200';
        document.getElementById('uFragInt').value = '10-20';
      } else {
        const uname = decodeURIComponent(encodedName);
        const u = allUsers.find(x => x.username === uname);
        if (!u) return;
        document.getElementById('userModalTitle').textContent = 'Edit User — ' + u.username;
        document.getElementById('editOrigUsername').value = u.username;
        document.getElementById('uUsername').value = u.username;
        document.getElementById('uUuid').value = u.uuid;
        document.getElementById('uUuid').readOnly = true;
        const ct = String(u.connection_type || 'vless').toLowerCase();
        document.getElementById('pVless').checked = ct.includes('vless');
        document.getElementById('pTrojan').checked = ct.includes('trojan');
        document.getElementById('uPort').value = u.port || '443';
        document.getElementById('uFp').value = u.fingerprint || 'chrome';
        document.getElementById('uIps').value = u.ips || '';
        document.getElementById('uFragLen').value = u.frag_len || '';
        document.getElementById('uFragInt').value = u.frag_int || '';
        document.getElementById('uLimitGb').value = u.limit_gb || '';
        document.getElementById('uExpiry').value = u.expiry_days || '';
        document.getElementById('uLimitReq').value = u.limit_req || '';
        document.getElementById('uIpLimit').value = u.ip_limit || '';
        document.getElementById('uEch').value = u.ech || '';
        document.getElementById('uStartFirst').checked = u.start_on_first_connect === 1;
        document.getElementById('uBlockAds').checked = u.block_ads === 1;
        document.getElementById('uBlockAdult').checked = u.block_adult === 1;
      }
      openModal('userModal');
    }

    async function saveUser() {
      const protos = [];
      if (document.getElementById('pVless').checked) protos.push('vless');
      if (document.getElementById('pTrojan').checked) protos.push('trojan');
      if (protos.length === 0) { showToast('Select at least one protocol', 'err'); return; }

      const orig = document.getElementById('editOrigUsername').value;
      const payload = {
        username: document.getElementById('uUsername').value.trim(),
        uuid: document.getElementById('uUuid').value.trim(),
        connection_type: protos.join(','),
        port: document.getElementById('uPort').value.trim(),
        fingerprint: document.getElementById('uFp').value,
        ips: document.getElementById('uIps').value.trim(),
        frag_len: document.getElementById('uFragLen').value.trim(),
        frag_int: document.getElementById('uFragInt').value.trim(),
        limit_gb: document.getElementById('uLimitGb').value || null,
        expiry_days: document.getElementById('uExpiry').value || null,
        limit_req: document.getElementById('uLimitReq').value || null,
        ip_limit: document.getElementById('uIpLimit').value || null,
        ech: document.getElementById('uEch').value.trim() || null,
        start_on_first_connect: document.getElementById('uStartFirst').checked,
        block_ads: document.getElementById('uBlockAds').checked,
        block_adult: document.getElementById('uBlockAdult').checked,
      };
      const url = orig ? '/api/users/' + encodeURIComponent(orig) : '/api/users';
      const method = orig ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok && data.success) {
        closeModal('userModal');
        showToast(orig ? 'User updated' : 'Direct user created', 'ok');
        refreshAll();
      } else {
        showToast(data.error || 'Failed to save user', 'err');
      }
    }

    async function toggleUser(enc) {
      const res = await fetch('/api/users/' + enc + '/toggle', { method: 'POST' });
      if (res.ok) { showToast('Status updated', 'ok'); refreshAll(); }
    }
    async function resetUser(enc) {
      const res = await fetch('/api/users/' + enc + '/reset', { method: 'POST' });
      if (res.ok) { showToast('Usage reset', 'ok'); refreshAll(); }
    }
    async function deleteUser(enc) {
      if (!confirm('Delete user ' + decodeURIComponent(enc) + '?')) return;
      const res = await fetch('/api/users/' + enc, { method: 'DELETE' });
      if (res.ok) { showToast('User deleted', 'ok'); refreshAll(); }
    }

    async function openLinksModal(enc) {
      const res = await fetch('/api/users/' + enc + '/links');
      if (!res.ok) { showToast('Could not load configs', 'err'); return; }
      const data = await res.json();
      document.getElementById('linksModalTitle').textContent = 'Direct Configs — ' + data.user.username;
      const body = document.getElementById('linksModalBody');
      body.innerHTML =
        '<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:8px;margin-bottom:16px">' +
          '<div class="config-box"><span class="badge badge-ok">Sub (Base64)</span><div class="config-uri ltr">' + escHtml(data.sub_url) + '</div><button class="btn btn-xs btn-primary" data-copy="' + escHtml(data.sub_url) + '" onclick="copyText(this.dataset.copy)">Copy</button></div>' +
          '<div class="config-box"><span class="badge">Clash YAML</span><div class="config-uri ltr">' + escHtml(data.clash_url) + '</div><button class="btn btn-xs" data-copy="' + escHtml(data.clash_url) + '" onclick="copyText(this.dataset.copy)">Copy</button></div>' +
          '<div class="config-box"><span class="badge badge-blue">Status Page</span><div class="config-uri ltr">' + escHtml(data.status_url) + '</div><a class="btn btn-xs" href="' + escHtml(data.status_url) + '" target="_blank">' + ${JSON.stringify(SVG.external)} + ' Open</a></div>' +
        '</div>' +
        '<div style="font-weight:600;margin-bottom:8px">Direct Nodes (' + data.links.length + ')</div>' +
        data.links.map(l =>
          '<div class="config-box">' +
            '<span class="badge badge-blue">' + escHtml(l.protocol) + '</span>' +
            '<div class="config-uri ltr">' + escHtml(l.uri) + '</div>' +
            '<button class="btn btn-xs" data-copy="' + escHtml(l.uri) + '" onclick="copyText(this.dataset.copy)">Copy</button>' +
          '</div>'
        ).join('');
      openModal('linksModal');
    }

    function copyText(txt) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast('Copied to clipboard', 'ok')).catch(() => fallbackCopyDash(txt));
      } else {
        fallbackCopyDash(txt);
      }
    }
    function fallbackCopyDash(txt) {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('Copied to clipboard', 'ok'); } catch (_) {}
      ta.remove();
    }

    // ---- SETTINGS ----
    function openSettingsModal() { openModal('settingsModal'); }
    async function saveCfToken() {
      const token = document.getElementById('settingsCfToken').value.trim();
      if (!token) { showToast('Enter a Cloudflare API Token', 'err'); return; }
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cf_token: token })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        document.getElementById('settingsCfToken').value = '';
        document.getElementById('cfTokenHint').textContent = 'Cloudflare API Token verified & saved.';
        showToast('Cloudflare API Token saved', 'ok');
        closeModal('settingsModal');
        if (pendingRegionApply) {
          const pending = pendingRegionApply;
          pendingRegionApply = null;
          document.getElementById('selectedRegionVal').value = pending;
          openModal('placementModal');
          submitPlacement();
        }
      } else {
        showToast(data.error || 'Invalid token', 'err');
      }
    }

    async function changePassword() {
      const res = await fetch('/api/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_password: document.getElementById('currPwd').value,
          new_password: document.getElementById('newPwd').value,
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        document.getElementById('currPwd').value = '';
        document.getElementById('newPwd').value = '';
        showToast('Password updated', 'ok');
      } else {
        showToast(data.error || 'Failed to update password', 'err');
      }
    }

    async function logout() {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    }

    // Init
    syncThemeIcon();
    updateRegionUI(currentPlacement, currentPlacementMeta);
    refreshAll();
  </script>
</body>
</html>`;
}
