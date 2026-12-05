<p align="center">
  <img src="public/assets/logo.png" alt="OryvexWorkerPanel Logo" width="128" />
</p>

<h1 align="center">OryvexWorkerPanel</h1>

<p align="center">
  Serverless <strong>Cloudflare Workers + D1</strong> multi-user proxy panel featuring <strong>Smart Placement Region Changer</strong>, instant subscription links, zero-worker WOFF2 static assets, and a 1-click <strong>Web Deployer</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.13-378eff?style=for-the-badge&labelColor=0b0d13" alt="Version" /> <img src="https://img.shields.io/badge/Runtime-Cloudflare%20Workers-f38020?style=for-the-badge&labelColor=0b0d13" alt="Cloudflare Workers" /> <img src="https://img.shields.io/badge/Database-Cloudflare%20D1-51c672?style=for-the-badge&labelColor=0b0d13" alt="Cloudflare D1" />
</p>

<p align="center">
  <a href="deployer/"><strong>1-Click Web Deployer</strong></a> ·
  <a href="schema.sql"><strong>D1 Schema</strong></a> ·
  <a href="wrangler.toml"><strong>Wrangler Config</strong></a>
</p>

## Overview

**OryvexWorkerPanel** is a complete serverless proxy management panel built natively for **Cloudflare Workers** and **Cloudflare D1**. It combines a dark obsidian admin dashboard, per-user quota & expiry management, clean-IP subscription generation, and an automated **Web Deployer** (`deployer/`) that creates D1 databases, runs migrations, and publishes obfuscated Worker bundles in one click.

## Core Features

- **Multi-User D1 Management:** Create, edit, toggle, reset, and bulk-manage users with traffic limits, expiry dates, and instant subscription URLs (`/sub/<token>`).
- **Smart Placement & Region Changer:** Inspect and switch Cloudflare Worker Smart Placement regions directly from the panel UI.
- **1-Click Web Deployer (`deployer/`):** Standalone Cloudflare Worker deployer that verifies tokens, provisions D1 databases, uploads `dist/worker.js`, and pushes 1-click updates to deployed panels.
- **Zero-Worker Static Assets:** Bundled WOFF2 fonts, country flags, and icons served via `!/assets/*` with tiered `stale-while-revalidate` caching for minimal daily Worker request usage.

## Quick Start

```bash
npm install
npm run build
npx wrangler d1 execute oryvex-worker-panel-db --remote --file=schema.sql
npx wrangler deploy
```

## License & Maintainer

Created and maintained by **Muvixo** (`@TernuxPJ`).
