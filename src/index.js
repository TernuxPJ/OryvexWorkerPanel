// ============================================================================
// Oryvex Worker Panel — Main Cloudflare Worker Entry Point
// Routes:
//   - /assets/*                : Bundled local VexoStream fonts & country flags
//   - /stream/oryvex/:key      : Direct WebSocket tunnel (VLESS / Trojan / SS)
//   - /sub/:uuid               : Direct subscription (Base64 / raw / clash)
//   - /status/:uuid            : VexoStream-themed user status & config page
//   - /login, /setup, /        : VexoStream-themed admin panel & auth
//   - /api/*                   : REST API (Users, Region Changer, Stats, Settings)
// ============================================================================

import {
  DbService,
  GLOBAL_TRAFFIC_CACHE,
  ACTIVE_CONNECTIONS_COUNT,
  USER_REQ_CACHE,
  sha256Hex,
  sha224Hex,
  getActiveIpCount,
  isUserExpired,
  checkAutoResets,
} from "./db.js";
import {
  PLACEMENT_DATA,
  resolvePlacementMeta,
  getPlacementStatus,
  updateWorkerPlacement,
} from "./placement.js";
import { DEFAULT_CLEAN_IPS } from "./clean-ips.js";
import { handleDirectTunnel } from "./tunnel.js";
import { renderAuthPage, renderDashboardPage, renderStatusPage } from "./ui.js";

const TLS_PORTS = new Set(["443", "2053", "2083", "2087", "2096", "8443"]);

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function html(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function buildUserLinks(user, host, placementMeta) {
  const rawIps = (user.ips || "")
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const ips = rawIps.length > 0 ? rawIps : [...DEFAULT_CLEAN_IPS, host];
  const ports = (user.port || "443")
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter((p) => /^\d+$/.test(p));
  if (ports.length === 0) ports.push("443");

  const fp = user.fingerprint || "chrome";
  const suffix = (user.uuid || "").split("-")[4] || "default";
  const rawPath = `/stream/oryvex/${suffix}?ed=2048`;
  const encodedPath = encodeURIComponent(rawPath);

  const isoTag = (user.region_iso || placementMeta.iso || "DIRECT").toUpperCase();
  const connType = String(user.connection_type || "vless").toLowerCase();
  const enableVless = connType.includes("vless") || !connType.includes("trojan");
  const enableTrojan = connType.includes("trojan");

  const echList = user.ech
    ? user.ech.split(",").map((e) => e.trim()).filter(Boolean)
    : [""];

  const links = [];

  for (const rawIp of ips) {
    let ip = rawIp;
    const bracketMatch = ip.match(/^\[(.*?)\]/);
    if (bracketMatch) ip = bracketMatch[1];
    else if (ip.split(":").length === 2) ip = ip.split(":")[0];
    const safeIp = ip.includes(":") && !ip.startsWith("[") ? `[${ip}]` : ip;

    for (const portStr of ports) {
      const isTls = TLS_PORTS.has(portStr);
      const sec = isTls ? "tls" : "none";
      const tlsParams = isTls ? `&insecure=0&fp=${encodeURIComponent(fp)}&alpn=http%2F1.1&allowInsecure=0&sni=${encodeURIComponent(host)}` : "";

      for (const echItem of echList) {
        let extra = "";
        if (user.frag_len && user.frag_int) {
          extra += "&fragment=" + encodeURIComponent(`${user.frag_len},${user.frag_int}${isTls ? ",tlshello" : ""}`);
        }
        if (user.advanced_frag) extra += "&fm=" + encodeURIComponent(user.advanced_frag);
        if (isTls && user.cipher_suites) extra += "&cs=" + encodeURIComponent(user.cipher_suites);
        if (user.tls_mask) extra += "&mask=" + encodeURIComponent(user.tls_mask);
        if (isTls && echItem) extra += "&ech=" + encodeURIComponent(echItem);

        const echTag = echItem ? " | ECH" : "";
        const baseRemark = `ORYVEX | ${isoTag} | ${user.username}${echTag}`;

        if (enableVless) {
          const uri = `vless://${user.uuid}@${safeIp}:${portStr}?path=${encodedPath}&security=${sec}&encryption=none&host=${encodeURIComponent(host)}&type=ws${tlsParams}${extra}#${encodeURIComponent(baseRemark)}`;
          links.push({ protocol: "VLESS", ip: safeIp, port: portStr, tls: isTls, remark: baseRemark, uri });
        }
        if (enableTrojan) {
          const uri = `trojan://${user.uuid}@${safeIp}:${portStr}?path=${encodedPath}&security=${sec}&host=${encodeURIComponent(host)}&type=ws${tlsParams}${extra}#${encodeURIComponent(baseRemark + " · TJ")}`;
          links.push({ protocol: "Trojan", ip: safeIp, port: portStr, tls: isTls, remark: baseRemark + " · TJ", uri });
        }
      }
    }
  }
  return links;
}

function buildClashYaml(user, links, host) {
  const suffix = (user.uuid || "").split("-")[4] || "default";
  const rawPath = `/stream/oryvex/${suffix}?ed=2048`;
  const proxies = [];
  const names = [];
  let idx = 1;
  for (const item of links) {
    if (item.protocol === "VLESS") {
      const name = `${item.remark} #${idx++}`;
      names.push(name);
      proxies.push(
        `  - name: "${name}"\n` +
        `    type: vless\n` +
        `    server: ${item.ip}\n` +
        `    port: ${item.port}\n` +
        `    uuid: ${user.uuid}\n` +
        `    tls: ${item.tls}\n` +
        `    servername: ${host}\n` +
        `    client-fingerprint: ${user.fingerprint || "chrome"}\n` +
        `    network: ws\n` +
        `    ws-opts:\n` +
        `      path: "${rawPath}"\n` +
        `      headers:\n` +
        `        Host: ${host}`
      );
    } else if (item.protocol === "Trojan") {
      const name = `${item.remark} #${idx++}`;
      names.push(name);
      proxies.push(
        `  - name: "${name}"\n` +
        `    type: trojan\n` +
        `    server: ${item.ip}\n` +
        `    port: ${item.port}\n` +
        `    password: ${user.uuid}\n` +
        `    sni: ${host}\n` +
        `    client-fingerprint: ${user.fingerprint || "chrome"}\n` +
        `    network: ws\n` +
        `    ws-opts:\n` +
        `      path: "${rawPath}"\n` +
        `      headers:\n` +
        `        Host: ${host}`
      );
    }
  }
  const nameList = names.map((n) => `      - "${n}"`).join("\n");
  return (
    `mixed-port: 7890\nallow-lan: false\nmode: rule\nlog-level: warning\n` +
    `proxies:\n${proxies.join("\n")}\n` +
    `proxy-groups:\n` +
    `  - name: "Oryvex Direct"\n    type: select\n    proxies:\n${nameList}\n` +
    `rules:\n  - MATCH,Oryvex Direct\n`
  );
}

function decorateUser(user) {
  const liveBytes = GLOBAL_TRAFFIC_CACHE.get(user.username) || 0;
  const liveGb = Number(((user.used_gb || 0) + liveBytes / 1073741824).toFixed(4));
  const liveReq = (user.used_req || 0) + (USER_REQ_CACHE.get(user.username) || 0);
  const activeConns = ACTIVE_CONNECTIONS_COUNT.get(user.username) || 0;
  const activeIpCount = getActiveIpCount(user.active_ips);
  const expired = isUserExpired(user);
  return {
    ...user,
    live_used_gb: liveGb,
    live_used_req: liveReq,
    active_connections: activeConns,
    active_ip_count: activeIpCount,
    is_online: activeConns > 0 || activeIpCount > 0,
    is_expired: expired,
  };
}

export default {
  async fetch(request, env, ctx) {
    try {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // 1. Direct WebSocket Tunnel (VLESS / Trojan — zero proxies)
    if (request.headers.get("Upgrade")?.toLowerCase() === "websocket" && pathname.startsWith("/stream/oryvex/")) {
      await DbService.ensureSchema(env.DB);
      return handleDirectTunnel(request, env, ctx);
    }

    // 2. Serve bundled local VexoStream fonts, logo & country flags (env.ASSETS or edge-cached GitHub raw fallback)
    if (pathname.startsWith("/assets/")) {
      const ct = pathname.endsWith(".woff2")
        ? "font/woff2"
        : pathname.endsWith(".ttf")
        ? "font/ttf"
        : (pathname.endsWith(".png") ? "image/png" : "application/octet-stream");
      if (env.ASSETS) {
        const assetRes = await env.ASSETS.fetch(request);
        if (assetRes && assetRes.status !== 404) {
          const headers = new Headers(assetRes.headers);
          headers.set("Cache-Control", "public, max-age=31536000, immutable");
          headers.set("Access-Control-Allow-Origin", "*");
          headers.set("Content-Type", ct);
          return new Response(assetRes.body, { status: assetRes.status, headers });
        }
      }
      if (/^\/assets\/(logo\.png|fonts\/[A-Za-z0-9_-]+\.(?:woff2|ttf)|flags\/[a-z]{2}\.png)$/.test(pathname)) {
        const cache = typeof caches !== "undefined" ? caches.default : null;
        const cacheKey = new Request(url.origin + pathname, { method: "GET" });
        if (cache) {
          const hit = await cache.match(cacheKey);
          if (hit) return hit;
        }
        const rawBase = (env.ASSETS_ORIGIN || "https://raw.githubusercontent.com/TernuxPJ/OryvexWorkerPanel/main/public").replace(/\/+$/, "");
        const upstream = await fetch(rawBase + pathname, {
          headers: { "User-Agent": "OryvexWorkerPanel/2.4" },
        });
        if (upstream.ok) {
          const out = new Response(upstream.body, {
            status: 200,
            headers: {
              "Content-Type": ct,
              "Cache-Control": "public, max-age=31536000, immutable",
              "Access-Control-Allow-Origin": "*",
              "X-Content-Type-Options": "nosniff",
            },
          });
          if (cache && ctx && ctx.waitUntil) ctx.waitUntil(cache.put(cacheKey, out.clone()).catch(() => {}));
          return out;
        }
      }
      return new Response("Not Found", { status: 404 });
    }

    // Ensure D1 schema on all panel/API/sub routes
    try {
      await DbService.ensureSchema(env.DB);
    } catch (err) {
      return html(
        `<!doctype html><html><body style="background:#04060a;color:#f4f5f8;font-family:system-ui;padding:40px">` +
        `<h2>Oryvex Worker Panel — Database Binding Missing</h2>` +
        `<p>${err.message}</p><p>Bind a Cloudflare D1 database as <code>DB</code> in <code>wrangler.toml</code>.</p></body></html>`,
        500
      );
    }

    ctx.waitUntil(checkAutoResets(env));

    const savedPlacement = (await DbService.getSetting(env.DB, "worker_placement", "smart")) || "smart";
    const placementMeta = resolvePlacementMeta(savedPlacement);

    // 3. Public Subscription Endpoint (/sub/:uuid)
    if (pathname.startsWith("/sub/")) {
      const uuid = decodeURIComponent(pathname.slice("/sub/".length).split("/")[0] || "").trim();
      if (!uuid) return new Response("Invalid subscription ID", { status: 400 });
      const user = await env.DB.prepare("SELECT * FROM users WHERE uuid = ? COLLATE NOCASE").bind(uuid).first();
      if (!user) return new Response("User not found", { status: 404 });

      const links = buildUserLinks(user, url.hostname, placementMeta);
      const format = (url.searchParams.get("format") || "base64").toLowerCase();

      const liveUsedGb = (user.used_gb || 0) + (GLOBAL_TRAFFIC_CACHE.get(user.username) || 0) / 1073741824;
      const downloadBytes = Math.floor(liveUsedGb * 1073741824);
      const totalBytes = user.limit_gb ? Math.floor(user.limit_gb * 1073741824) : 0;
      let expireTs = 0;
      if (user.expiry_days) {
        const baseTs = user.start_on_first_connect === 1
          ? (user.first_connection_time || Date.now())
          : new Date(user.created_at).getTime();
        if (Number.isFinite(baseTs)) expireTs = Math.floor((baseTs + user.expiry_days * 86400000) / 1000);
      }

      const subHeaders = {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "Profile-Title": "base64:" + btoa(unescape(encodeURIComponent(`Oryvex Worker Panel (${placementMeta.iso || "DIRECT"})`))),
        "Profile-Update-Interval": "12",
        "Subscription-Userinfo": `upload=0; download=${downloadBytes}; total=${totalBytes}; expire=${expireTs}`,
      };

      if (format === "clash") {
        return new Response(buildClashYaml(user, links, url.hostname), {
          headers: { ...subHeaders, "Content-Type": "text/yaml; charset=utf-8" },
        });
      }
      const rawText = links.map((l) => l.uri).join("\n");
      if (format === "raw") {
        return new Response(rawText, { headers: subHeaders });
      }
      return new Response(btoa(unescape(encodeURIComponent(rawText))), { headers: subHeaders });
    }

    // 4. Public User Status Page (/status/:uuid)
    if (pathname.startsWith("/status/")) {
      const uuid = decodeURIComponent(pathname.slice("/status/".length).split("/")[0] || "").trim();
      const user = uuid
        ? await env.DB.prepare("SELECT * FROM users WHERE uuid = ? COLLATE NOCASE").bind(uuid).first()
        : null;
      if (!user) return html("<h1>404 — Subscription Not Found</h1>", 404);
      const decorated = decorateUser(user);
      const links = buildUserLinks(user, url.hostname, placementMeta);
      const subUrl = `${url.origin}/sub/${user.uuid}`;
      return html(renderStatusPage({ user: decorated, links, subUrl, placementMeta, host: url.hostname }));
    }

    // 5. Auth APIs (Setup / Login / Logout)
    const hasPassword = Boolean(await DbService.getPanelPassword(env.DB));

    if (pathname === "/api/auth/setup" && request.method === "POST") {
      if (hasPassword) return json({ error: "Panel password is already configured." }, 400);
      const body = await request.json().catch(() => ({}));
      const pwd = String(body.password || "").trim();
      if (pwd.length < 4) return json({ error: "Password must be at least 4 characters." }, 400);
      const hash = await sha256Hex(pwd);
      await DbService.setPanelPassword(env.DB, hash);
      if (body.cf_token && String(body.cf_token).trim()) {
        await DbService.setSetting(env.DB, "cf_token", String(body.cf_token).trim());
      }
      return json(
        { success: true },
        200,
        { "Set-Cookie": `oryvex_session=${hash}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` }
      );
    }

    if (pathname === "/api/auth/login" && request.method === "POST") {
      if (!hasPassword) return json({ error: "Panel is not initialized yet." }, 400);
      const body = await request.json().catch(() => ({}));
      const pwd = String(body.password || "").trim();
      const hash = await sha256Hex(pwd);
      const stored = await DbService.getPanelPassword(env.DB);
      if (hash !== stored) return json({ error: "Invalid password." }, 401);
      return json(
        { success: true },
        200,
        { "Set-Cookie": `oryvex_session=${hash}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` }
      );
    }

    if (pathname === "/api/auth/logout" && request.method === "POST") {
      return json(
        { success: true },
        200,
        { "Set-Cookie": "oryvex_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0" }
      );
    }

    // 6. Panel Pages (Setup / Login / Dashboard)
    const isAuthed = hasPassword ? await DbService.verifyAuth(request, env) : false;

    if (pathname === "/login" || pathname === "/setup") {
      if (isAuthed) return Response.redirect(`${url.origin}/`, 302);
      return html(renderAuthPage({ isSetup: !hasPassword, host: url.hostname }));
    }

    if (pathname === "/" || pathname === "/panel") {
      if (!hasPassword || !isAuthed) {
        return html(renderAuthPage({ isSetup: !hasPassword, host: url.hostname }));
      }
      const cfTokenConfigured = Boolean(env.CF_API_TOKEN || (await DbService.getSetting(env.DB, "cf_token", "")));
      return html(
        renderDashboardPage({
          host: url.hostname,
          origin: url.origin,
          placement: savedPlacement,
          placementMeta,
          placementData: PLACEMENT_DATA,
          cfTokenConfigured,
        })
      );
    }

    // 7. Protected Admin APIs
    if (pathname.startsWith("/api/")) {
      if (!isAuthed) return json({ error: "Unauthorized" }, 401);

      // Region Changer Status
      if (pathname === "/api/placement-status" && (request.method === "GET" || request.method === "POST")) {
        const res = await getPlacementStatus(request, env, url);
        if (!res.ok) return json({ error: res.error }, res.status || 400);
        return json({ success: true, placement: res.placement, meta: res.meta, tokenConfigured: res.tokenConfigured });
      }

      // Region Changer Update & Deploy
      if (pathname === "/api/update-placement" && request.method === "POST") {
        try {
          const res = await updateWorkerPlacement(request, env, url);
          if (!res.ok) return json({ error: res.error }, res.status || 400);
          return json({ success: true, placement: res.placement, meta: res.meta });
        } catch (err) {
          return json({ error: err.message || "Failed to update placement" }, 400);
        }
      }

      // Stats Overview
      if (pathname === "/api/stats" && request.method === "GET") {
        const { results } = await env.DB.prepare("SELECT * FROM users ORDER BY id DESC").all();
        const users = (results || []).map(decorateUser);
        const totalUsers = users.length;
        const activeUsers = users.filter((u) => u.is_active === 1 && !u.is_expired).length;
        const onlineUsers = users.filter((u) => u.is_online).length;
        const totalGb = Number(users.reduce((acc, u) => acc + (u.live_used_gb || 0), 0).toFixed(3));
        const totalReqs = users.reduce((acc, u) => acc + (u.live_used_req || 0), 0);
        return json({
          success: true,
          stats: { totalUsers, activeUsers, onlineUsers, totalGb, totalReqs },
          placement: savedPlacement,
          placementMeta,
          cfTokenConfigured: Boolean(env.CF_API_TOKEN || (await DbService.getSetting(env.DB, "cf_token", ""))),
        });
      }

      // List Users
      if (pathname === "/api/users" && request.method === "GET") {
        const { results } = await env.DB.prepare("SELECT * FROM users ORDER BY id DESC").all();
        const users = (results || []).map((u) => {
          const d = decorateUser(u);
          return {
            ...d,
            sub_url: `${url.origin}/sub/${u.uuid}`,
            status_url: `${url.origin}/status/${u.uuid}`,
            links_count: buildUserLinks(u, url.hostname, placementMeta).length,
          };
        });
        return json({ success: true, users, placement: savedPlacement, placementMeta });
      }

      // Create User (Pure Direct — Zero Proxies)
      if (pathname === "/api/users" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const username = String(body.username || "").trim();
        if (!username || !/^[a-zA-Z0-9._-]{2,48}$/.test(username)) {
          return json({ error: "Username must be 2-48 chars (letters, numbers, . _ -)." }, 400);
        }
        const uuid = (body.uuid && String(body.uuid).trim()) || crypto.randomUUID();
        const trojanHash = sha224Hex(uuid);
        const connType = String(body.connection_type || "vless").toLowerCase();
        const ips = String(body.ips || "").trim();
        const port = String(body.port || "443").trim() || "443";
        const fp = String(body.fingerprint || "chrome").trim() || "chrome";
        const fragLen = body.frag_len !== undefined ? String(body.frag_len).trim() : "100-200";
        const fragInt = body.frag_int !== undefined ? String(body.frag_int).trim() : "10-20";
        const limitGb = body.limit_gb ? parseFloat(body.limit_gb) : null;
        const expiryDays = body.expiry_days ? parseInt(body.expiry_days, 10) : null;
        const limitReq = body.limit_req ? parseInt(body.limit_req, 10) : null;
        const ipLimit = body.ip_limit ? parseInt(body.ip_limit, 10) : null;
        const startOnFirst = body.start_on_first_connect ? 1 : 0;
        const blockAds = body.block_ads ? 1 : 0;
        const blockAdult = body.block_adult ? 1 : 0;
        const ech = body.ech ? String(body.ech).trim() : null;
        const advFrag = body.advanced_frag ? String(body.advanced_frag).trim() : null;
        const cipherSuites = body.cipher_suites ? String(body.cipher_suites).trim() : null;
        const tlsMask = body.tls_mask ? String(body.tls_mask).trim() : null;
        const autoResetVol = body.auto_reset_vol_days ? parseInt(body.auto_reset_vol_days, 10) : 0;
        const autoResetReq = body.auto_reset_req_days ? parseInt(body.auto_reset_req_days, 10) : 0;

        try {
          await env.DB.prepare(`
            INSERT INTO users (
              username, uuid, trojan_hash, connection_type, ips, port, tls, fingerprint,
              frag_len, frag_int, advanced_frag, cipher_suites, tls_mask, ech,
              block_ads, block_adult, limit_gb, expiry_days, start_on_first_connect,
              limit_req, ip_limit, auto_reset_vol_days, auto_reset_req_days, region_iso, is_active
            ) VALUES (?, ?, ?, ?, ?, ?, 'tls', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
          `)
            .bind(
              username, uuid, trojanHash, connType, ips, port, fp,
              fragLen, fragInt, advFrag, cipherSuites, tlsMask, ech,
              blockAds, blockAdult, limitGb, expiryDays, startOnFirst,
              limitReq, ipLimit, autoResetVol, autoResetReq, placementMeta.iso || null
            )
            .run();
          return json({ success: true, username, uuid });
        } catch (err) {
          return json({ error: err.message.includes("UNIQUE") ? "Username or UUID already exists." : err.message }, 400);
        }
      }

      // User Links Preview
      if (pathname.startsWith("/api/users/") && pathname.endsWith("/links") && request.method === "GET") {
        const username = decodeURIComponent(pathname.slice("/api/users/".length, -"/links".length));
        const user = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
        if (!user) return json({ error: "User not found" }, 404);
        const links = buildUserLinks(user, url.hostname, placementMeta);
        return json({
          success: true,
          user: decorateUser(user),
          sub_url: `${url.origin}/sub/${user.uuid}`,
          raw_url: `${url.origin}/sub/${user.uuid}?format=raw`,
          clash_url: `${url.origin}/sub/${user.uuid}?format=clash`,
          status_url: `${url.origin}/status/${user.uuid}`,
          links,
        });
      }

      // Reset User Usage
      if (pathname.startsWith("/api/users/") && pathname.endsWith("/reset") && request.method === "POST") {
        const username = decodeURIComponent(pathname.slice("/api/users/".length, -"/reset".length));
        GLOBAL_TRAFFIC_CACHE.set(username, 0);
        USER_REQ_CACHE.set(username, 0);
        await env.DB.prepare("UPDATE users SET used_gb = 0, used_req = 0, active_ips = NULL WHERE username = ?")
          .bind(username)
          .run();
        return json({ success: true });
      }

      // Toggle User Active
      if (pathname.startsWith("/api/users/") && pathname.endsWith("/toggle") && request.method === "POST") {
        const username = decodeURIComponent(pathname.slice("/api/users/".length, -"/toggle".length));
        await env.DB.prepare("UPDATE users SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE username = ?")
          .bind(username)
          .run();
        return json({ success: true });
      }

      // Update User
      if (pathname.startsWith("/api/users/") && request.method === "PUT") {
        const username = decodeURIComponent(pathname.slice("/api/users/".length));
        const body = await request.json().catch(() => ({}));
        const existing = await env.DB.prepare("SELECT * FROM users WHERE username = ?").bind(username).first();
        if (!existing) return json({ error: "User not found" }, 404);

        const newUsername = String(body.username || username).trim();
        const connType = String(body.connection_type || existing.connection_type || "vless").toLowerCase();
        const ips = body.ips !== undefined ? String(body.ips).trim() : existing.ips;
        const port = body.port !== undefined ? String(body.port).trim() || "443" : existing.port;
        const fp = body.fingerprint !== undefined ? String(body.fingerprint).trim() || "chrome" : existing.fingerprint;
        const fragLen = body.frag_len !== undefined ? String(body.frag_len).trim() : existing.frag_len;
        const fragInt = body.frag_int !== undefined ? String(body.frag_int).trim() : existing.frag_int;
        const limitGb = body.limit_gb === "" || body.limit_gb === null ? null : parseFloat(body.limit_gb);
        const expiryDays = body.expiry_days === "" || body.expiry_days === null ? null : parseInt(body.expiry_days, 10);
        const limitReq = body.limit_req === "" || body.limit_req === null ? null : parseInt(body.limit_req, 10);
        const ipLimit = body.ip_limit === "" || body.ip_limit === null ? null : parseInt(body.ip_limit, 10);

        await env.DB.prepare(`
          UPDATE users SET
            username = ?, connection_type = ?, ips = ?, port = ?, fingerprint = ?,
            frag_len = ?, frag_int = ?, advanced_frag = ?, cipher_suites = ?, tls_mask = ?, ech = ?,
            block_ads = ?, block_adult = ?, limit_gb = ?, expiry_days = ?, start_on_first_connect = ?,
            limit_req = ?, ip_limit = ?, auto_reset_vol_days = ?, auto_reset_req_days = ?
          WHERE id = ?
        `)
          .bind(
            newUsername,
            connType,
            ips,
            port,
            fp,
            fragLen,
            fragInt,
            body.advanced_frag ? String(body.advanced_frag).trim() : null,
            body.cipher_suites ? String(body.cipher_suites).trim() : null,
            body.tls_mask ? String(body.tls_mask).trim() : null,
            body.ech ? String(body.ech).trim() : null,
            body.block_ads ? 1 : 0,
            body.block_adult ? 1 : 0,
            Number.isFinite(limitGb) ? limitGb : null,
            Number.isFinite(expiryDays) ? expiryDays : null,
            body.start_on_first_connect ? 1 : 0,
            Number.isFinite(limitReq) ? limitReq : null,
            Number.isFinite(ipLimit) ? ipLimit : null,
            body.auto_reset_vol_days ? parseInt(body.auto_reset_vol_days, 10) : 0,
            body.auto_reset_req_days ? parseInt(body.auto_reset_req_days, 10) : 0,
            existing.id
          )
          .run();
        return json({ success: true });
      }

      // Delete User
      if (pathname.startsWith("/api/users/") && request.method === "DELETE") {
        const username = decodeURIComponent(pathname.slice("/api/users/".length));
        GLOBAL_TRAFFIC_CACHE.delete(username);
        USER_REQ_CACHE.delete(username);
        await env.DB.prepare("DELETE FROM users WHERE username = ?").bind(username).run();
        return json({ success: true });
      }

      // Bulk Actions
      if (pathname === "/api/users/bulk" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const action = String(body.action || "");
        const usernames = Array.isArray(body.usernames) ? body.usernames : [];
        if (usernames.length === 0) return json({ error: "No users selected." }, 400);
        for (const u of usernames) {
          if (action === "enable") await env.DB.prepare("UPDATE users SET is_active = 1 WHERE username = ?").bind(u).run();
          else if (action === "disable") await env.DB.prepare("UPDATE users SET is_active = 0 WHERE username = ?").bind(u).run();
          else if (action === "reset") {
            GLOBAL_TRAFFIC_CACHE.set(u, 0);
            USER_REQ_CACHE.set(u, 0);
            await env.DB.prepare("UPDATE users SET used_gb = 0, used_req = 0, active_ips = NULL WHERE username = ?").bind(u).run();
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM users WHERE username = ?").bind(u).run();
          }
        }
        return json({ success: true, affected: usernames.length });
      }

      // Save Cloudflare Token & Panel Settings
      if (pathname === "/api/settings" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        if (body.cf_token !== undefined && String(body.cf_token).trim()) {
          const token = String(body.cf_token).trim();
          const accRes = await fetch("https://api.cloudflare.com/client/v4/accounts", {
            headers: { Authorization: `Bearer ${token}` },
          });
          const accData = await accRes.json().catch(() => ({}));
          if (!accData.success || !Array.isArray(accData.result) || accData.result.length === 0) {
            return json({ error: "Invalid Cloudflare API Token." }, 400);
          }
          await DbService.setSetting(env.DB, "cf_token", token);
          await DbService.setSetting(env.DB, "cf_account_id", accData.result[0].id);
        }
        return json({ success: true });
      }

      // Change Password
      if (pathname === "/api/change-password" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const currHash = await sha256Hex(String(body.current_password || "").trim());
        const stored = await DbService.getPanelPassword(env.DB);
        if (currHash !== stored) return json({ error: "Current password is incorrect." }, 400);
        const nextPwd = String(body.new_password || "").trim();
        if (nextPwd.length < 4) return json({ error: "New password must be at least 4 characters." }, 400);
        const nextHash = await sha256Hex(nextPwd);
        await DbService.setPanelPassword(env.DB, nextHash);
        return json(
          { success: true },
          200,
          { "Set-Cookie": `oryvex_session=${nextHash}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000` }
        );
      }

      return json({ error: "API route not found" }, 404);
    }

    return new Response("Not Found", { status: 404 });
    } catch (err) {
      return new Response('Oryvex Worker Panel Error: ' + (err && err.message ? err.message : String(err)), { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  },
};
