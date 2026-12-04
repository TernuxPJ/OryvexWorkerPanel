<div align="center">

<img src="docs/logo.png" alt="Oryvex Worker Panel Logo" width="132" height="132" />

# Oryvex Worker Panel

**Pure-Direct Cloudflare Workers VPN Panel & Exact 135-Region Placement Switcher**  
Built with the **Deep Midnight Navy UI**, bundled offline fonts, and a built-in **BPB-Style Web Deployer**.

[![Cloudflare Workers](https://img.shields.io/badge/Platform-Cloudflare%20Workers%20%2B%20D1-2563EB?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Protocols](https://img.shields.io/badge/Protocols-VLESS%20%7C%20Trojan-0EA5E9?style=for-the-badge)](https://github.com/TernuxPJ/OryvexWorkerPanel)
[![Regions](https://img.shields.io/badge/Region%20Changer-135%20AWS%20%2F%20Azure%20%2F%20GCP-22C55E?style=for-the-badge)](https://github.com/TernuxPJ/OryvexWorkerPanel)
[![Zero Proxies](https://img.shields.io/badge/Architecture-100%25%20Direct%20(Zero%20Proxies)-1E3A8A?style=for-the-badge)](https://github.com/TernuxPJ/OryvexWorkerPanel)

</div>

---

## Overview

**Oryvex Worker Panel** is a lightweight, zero-proxy Cloudflare Workers panel engineered specifically for **direct configurations** whose exit IP and country are controlled strictly through Cloudflare's **Worker Placement API (Region Changer)** — no external SOCKS5, HTTP, or ProxyIP relays required.

Every panel release ships with a built-in **XOR + Base64 startup obfuscation pipeline** (`scripts/build-obf.mjs`) and a standalone **Web Deployer (`deployer/`)** modeled after BPB Wizard so anyone can deploy, configure D1, initialize schemas, and switch regions right from a browser using a Cloudflare API Token.

---

## Key Features

| Capability | Description |
| :--- | :--- |
| **135-Region Placement Switcher** | Switch your Worker's live egress datacenter across **34 AWS**, **58 Azure**, and **43 GCP** regions — plus **Smart Placement** and **Edge Off** — directly from the header Region Capsule. |
| **100% Direct Dual-Protocol Engine** | Native `cloudflare:sockets` direct egress for **VLESS (WS)** and **Trojan (WS + SHA-224)** with zero external proxy dependencies. |
| **Built-in Web Deployer (`deployer/`)** | BPB-Wizard-style web installer hosted on Cloudflare Workers: paste a Cloudflare API Token, pick a Worker name & initial region, and deploy D1 + schema + obfuscated Worker in one click. |
| **Deep Midnight Navy UI** | Deep Midnight Navy dark mode & crisp light mode, local bundled **Geist / Geist Mono** fonts, local PNG country flags, custom inline SVGs, and GPU rack-focus transitions. |
| **Anti-DPI & Subscription Suite** | ISP-tuned TLS Fragment presets (MCI, Irancell, Rightel, TCI, Gaming), ECH, Advanced Fragment (`fm`), Custom Cipher Suites (`cs`), DoH Ad/Adult filtering, Base64/Raw/Clash subscriptions, and public `/status/:uuid` pages. |
| **Anti-1101 Obfuscated Builds** | Automated per-build XOR + Base64 bundler (`dist/worker.js`) using `allow_eval_during_startup` with zero plaintext protocol strings in deployed scripts. |

---

## 1-Click Web Deployer (BPB Wizard Style)

Host your own **Oryvex Web Deployer** Worker once from `deployer/`:

```bash
cd deployer
npm install
npx wrangler deploy
```

Then open your deployed `oryvex-deployer.<subdomain>.workers.dev` URL in any browser:
1. Paste a **Cloudflare API Token** with `Workers Scripts:Edit`, `D1:Edit`, and `Account Settings:Read`.
2. Choose your **Worker Name** (e.g. `oryvex-workerpanel`), **D1 Database Name**, and **Initial Cloud Region**.
3. Click **Deploy Oryvex Worker Panel** — D1 creation, schema initialization, obfuscated Worker deployment, secret binding, and `workers.dev` activation run automatically.

---

## Manual CLI Deployment

```bash
npm install
npx wrangler d1 create oryvex-worker-panel-db
# Paste the returned database_id into wrangler.toml
npm run d1:init
npm run deploy
npx wrangler secret put CF_API_TOKEN
npx wrangler secret put CF_ACCOUNT_ID
```

---

## Project Structure

```text
OryvexWorkerPanel/
├── src/
│   ├── index.js          # Worker router, REST API, Base64/Raw/Clash subscription engine
│   ├── placement.js      # 135-region AWS/Azure/GCP Cloudflare Placement API switcher
│   ├── tunnel.js         # Pure direct VLESS / Trojan WebSocket engine
│   ├── db.js             # D1 auto-migration, auth hashing, quota & IP tracking
│   ├── clean-ips.js      # Clean Cloudflare IP presets & helpers
│   └── ui.js             # Deep Midnight Navy UI templates
├── deployer/             # Standalone BPB-Wizard-style Web Deployer Worker
│   ├── src/index.js      # Web Wizard UI + Cloudflare API one-click deploy & manage backend
│   ├── public/assets/    # Bundled logo & local fonts
│   └── wrangler.toml     # oryvex-deployer Cloudflare Worker configuration
├── scripts/
│   └── build-obf.mjs     # Single-file bundler + random-key XOR/Base64 obfuscator
├── public/assets/        # Bundled logo, fonts & 37 country PNG flags
├── docs/logo.png         # Official Oryvex Worker Panel icon
├── schema.sql            # Cloudflare D1 database schema
└── wrangler.toml         # Main Worker configuration
```

---

## Security & Privacy
- **Zero External Proxies:** All connections egress directly from Cloudflare's chosen cloud datacenter.
- **Session Protection:** Admin passwords are stored as SHA-256 hashes in D1 with `HttpOnly; SameSite=Lax` cookies.
- **Token Handling:** In the Web Deployer, your Cloudflare API Token is used directly against `api.cloudflare.com` and is never logged or stored on the deployer worker.
