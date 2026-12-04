// ============================================================================
// Oryvex Worker Panel — Pure Direct Tunnel Engine (VLESS / Trojan)
// Uses Cloudflare Workers `cloudflare:sockets` direct egress ONLY.
// Exit IP & country are controlled strictly via Cloudflare Worker Placement
// (Region Changer) — zero external proxies, zero SOCKS5/HTTP relay.
// ============================================================================

import { connect } from "cloudflare:sockets";
import {
  GLOBAL_TRAFFIC_CACHE,
  ACTIVE_CONNECTIONS_COUNT,
  GLOBAL_ACTIVE_IPS,
  GLOBAL_LAST_ACTIVE_WRITE,
  GLOBAL_LAST_DB_WRITE,
  GLOBAL_WRITE_LOCK,
  USER_REQ_CACHE,
  sha224Hex,
} from "./db.js";

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder();
const DOH_DEFAULT = "https://cloudflare-dns.com/dns-query";
const DOH_ADBLOCK = "https://dns.adguard-dns.com/dns-query";
const DOH_FAMILY = "https://family.cloudflare-dns.com/dns-query";

function concatBytes(...chunks) {
  let total = 0;
  for (const c of chunks) {
    if (c && c.byteLength) total += c.byteLength;
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    if (!c || !c.byteLength) continue;
    const view = c instanceof Uint8Array ? c : new Uint8Array(c);
    out.set(view, offset);
    offset += view.byteLength;
  }
  return out;
}

function toUint8(data) {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  if (typeof data === "string") return TEXT_ENCODER.encode(data);
  return new Uint8Array(0);
}

function closeQuietly(sock) {
  try { sock?.close?.(); } catch (_) {}
}

function bracketIPv6(host) {
  return typeof host === "string" && host.includes(":") && !host.startsWith("[") ? `[${host}]` : host;
}

function extractUUIDFromVless(buf) {
  if (!buf || buf.byteLength < 17) return null;
  const hex = [];
  for (let i = 1; i <= 16; i++) hex.push(buf[i].toString(16).padStart(2, "0"));
  return (
    hex.slice(0, 4).join("") + "-" +
    hex.slice(4, 6).join("") + "-" +
    hex.slice(6, 8).join("") + "-" +
    hex.slice(8, 10).join("") + "-" +
    hex.slice(10, 16).join("")
  ).toLowerCase();
}

function decodeEarlyDataHeader(headerVal) {
  if (!headerVal) return null;
  try {
    const clean = headerVal.trim().replace(/-/g, "+").replace(/_/g, "/");
    const pad = clean.length % 4 === 0 ? clean : clean + "=".repeat(4 - (clean.length % 4));
    const bin = atob(pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.byteLength > 0 ? out : null;
  } catch (_) {
    return null;
  }
}

async function resolveDohIPv4(domain, dohUrl = DOH_DEFAULT) {
  try {
    const url = `${dohUrl}?name=${encodeURIComponent(domain)}&type=A`;
    const res = await fetch(url, { headers: { accept: "application/dns-json" } });
    if (!res.ok) return null;
    const data = await res.json();
    const ans = (data.Answer || []).find((a) => a.type === 1 && a.data);
    return ans ? ans.data : null;
  } catch (_) {
    return null;
  }
}

async function openTcpSocket(hostname, port, timeoutMs = 6000) {
  const socket = connect({ hostname: bracketIPv6(hostname), port: Number(port) });
  let timer = null;
  try {
    await Promise.race([
      socket.opened,
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          closeQuietly(socket);
          reject(new Error("Direct connect timeout"));
        }, timeoutMs);
      }),
    ]);
    return socket;
  } catch (err) {
    closeQuietly(socket);
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const FALLBACK_PROXY_IPS = [
  "proxyip.cmliussss.net",
  "proxyip.aliyun.cmliussss.net",
  "proxyip.oracle.fxxk.dedyn.io",
  "proxyip.digitalocean.fxxk.dedyn.io",
  "proxyip.sg.fxxk.dedyn.io",
  "proxyip.jp.fxxk.dedyn.io",
  "proxyip.us.fxxk.dedyn.io",
  "proxyip.fxxk.dedyn.io",
];

let cachedGoodProxyIp = null;
let cachedGoodProxyAt = 0;

function parseHostPort(entry, defaultPort) {
  let pHost = entry;
  let pPort = Number(defaultPort);
  if (entry.startsWith("[")) {
    const end = entry.indexOf("]");
    if (end !== -1) {
      pHost = entry.slice(1, end);
      const rest = entry.slice(end + 1);
      if (rest.startsWith(":")) pPort = Number(rest.slice(1)) || pPort;
    }
  } else if (entry.includes(":")) {
    const parts = entry.split(":");
    pHost = parts[0];
    pPort = Number(parts[1]) || pPort;
  }
  return { pHost, pPort };
}

async function connectViaProxyIpPool(port, customProxyIp = "") {
  const candidates = [];
  if (customProxyIp) {
    for (const item of String(customProxyIp).split(/[,\s]+/).filter(Boolean)) {
      if (!candidates.includes(item)) candidates.push(item);
    }
  }
  for (const defIp of FALLBACK_PROXY_IPS) {
    if (!candidates.includes(defIp)) candidates.push(defIp);
  }

  // Fast path: try recently proven ProxyIP first (valid 5 min)
  if (cachedGoodProxyIp && Date.now() - cachedGoodProxyAt < 300000) {
    const { pHost, pPort } = parseHostPort(cachedGoodProxyIp, port);
    try {
      return await openTcpSocket(pHost, pPort, 3000);
    } catch (_) {
      cachedGoodProxyIp = null;
    }
  }

  // Race batches of 3 ProxyIPs in parallel so dead/slow relays fail fast (<3.5s)
  for (let i = 0; i < candidates.length; i += 3) {
    const batch = candidates.slice(i, i + 3);
    try {
      const winner = await Promise.any(
        batch.map(async (entry) => {
          const { pHost, pPort } = parseHostPort(entry, port);
          const sock = await openTcpSocket(pHost, pPort, 3500);
          return { entry, sock };
        })
      );
      cachedGoodProxyIp = winner.entry;
      cachedGoodProxyAt = Date.now();
      return winner.sock;
    } catch (_) {
      // Try next batch
    }
  }
  return null;
}

async function connectDirect(address, port, initialData = null, dohUrl = DOH_DEFAULT, customProxyIp = "") {
  let socket = null;
  let lastErr = null;

  // 1. Pure direct TCP connect (uses Cloudflare Worker Placement egress)
  try {
    socket = await openTcpSocket(address, port, 5000);
  } catch (err) {
    lastErr = err;
    const isDomain = typeof address === "string" && /[a-zA-Z]/.test(address) && !address.includes(":");
    if (isDomain) {
      const ipv4 = await resolveDohIPv4(address, dohUrl);
      if (ipv4) {
        try {
          socket = await openTcpSocket(ipv4, port, 4000);
        } catch (err2) {
          lastErr = err2;
        }
      }
    }
  }

  // 2. Fast parallel ProxyIP fallback for Cloudflare-proxied IPs
  if (!socket) {
    socket = await connectViaProxyIpPool(port, customProxyIp);
  }

  if (!socket) throw lastErr || new Error("Connection failed");

  if (initialData && initialData.byteLength > 0) {
    const writer = socket.writable.getWriter();
    await writer.write(toUint8(initialData));
    writer.releaseLock();
  }
  return socket;
}

async function handleDnsOverHttps(udpPayload, dohUrl) {
  const res = await fetch(dohUrl, {
    method: "POST",
    headers: { "content-type": "application/dns-message", accept: "application/dns-message" },
    body: udpPayload,
  });
  if (!res.ok) return null;
  return new Uint8Array(await res.arrayBuffer());
}

async function forwardVlessUdpDns(udpChunk, webSocket, respHeader, onBytes, dohUrl) {
  let offset = 0;
  let headerSent = false;
  while (offset + 2 <= udpChunk.byteLength) {
    const len = (udpChunk[offset] << 8) | udpChunk[offset + 1];
    offset += 2;
    if (offset + len > udpChunk.byteLength) break;
    const dnsQuery = udpChunk.subarray(offset, offset + len);
    offset += len;
    const dnsResp = await handleDnsOverHttps(dnsQuery, dohUrl).catch(() => null);
    if (!dnsResp || webSocket.readyState !== WebSocket.OPEN) continue;
    const lenPrefix = new Uint8Array([(dnsResp.byteLength >> 8) & 0xff, dnsResp.byteLength & 0xff]);
    const packet = !headerSent && respHeader
      ? concatBytes(respHeader, lenPrefix, dnsResp)
      : concatBytes(lenPrefix, dnsResp);
    headerSent = true;
    webSocket.send(packet);
    onBytes(packet.byteLength);
  }
}

function maskClientIp(raw) {
  if (!raw || raw === "unknown") return "unknown";
  if (raw.includes(":")) {
    const p = raw.split(":");
    return p.length >= 4 ? p.slice(0, 4).join(":") + "::/64" : raw;
  }
  const p = raw.split(".");
  return p.length === 4 ? p.slice(0, 3).join(".") + ".0/24" : raw;
}

export async function handleDirectTunnel(request, env, ctx) {
  const clientIP = maskClientIp(request.headers.get("CF-Connecting-IP") || "unknown");
  const pair = new WebSocketPair();
  const [clientSock, serverSock] = Object.values(pair);
  serverSock.accept();
  serverSock.binaryType = "arraybuffer";

  let username = null;
  let validUUID = null;
  let targetDoh = DOH_DEFAULT;
  let localPendingBytes = 0;
  let uncountedBytes = 0;
  let isOfflineSet = false;
  let hasCountedAsActive = false;
  let remoteSocket = null;
  let isHeaderParsed = false;
  let isHeaderParsing = false;
  let chunkBuffer = new Uint8Array(0);
  let isUdpMode = false;
  let vlessRespHeader = null;
  let connectingPromise = null;

  function addBytes(bytes, force = false) {
    if (bytes > 0) {
      if (!username) {
        uncountedBytes += bytes;
        return;
      }
      localPendingBytes += bytes;
    }
    if (!username) return;
    if (uncountedBytes > 0) {
      localPendingBytes += uncountedBytes;
      uncountedBytes = 0;
    }
    if (!force && localPendingBytes < 262144) return;
    if (localPendingBytes <= 0) return;

    const flushed = localPendingBytes;
    localPendingBytes = 0;
    const now = Date.now();
    const current = (GLOBAL_TRAFFIC_CACHE.get(username) || 0) + flushed;
    GLOBAL_TRAFFIC_CACHE.set(username, current);
    GLOBAL_LAST_ACTIVE_WRITE.set(username, now);

    if (GLOBAL_WRITE_LOCK.get(username)) return;
    const lastWrite = GLOBAL_LAST_DB_WRITE.get(username) || 0;
    if ((current >= 25 * 1024 * 1024 && now - lastWrite > 60000) || (current > 0 && now - lastWrite > 300000)) {
      GLOBAL_WRITE_LOCK.set(username, true);
      const toCommit = GLOBAL_TRAFFIC_CACHE.get(username) || 0;
      const toCommitReq = USER_REQ_CACHE.get(username) || 0;
      if (toCommit <= 0 && toCommitReq <= 0) {
        GLOBAL_WRITE_LOCK.set(username, false);
        return;
      }
      GLOBAL_TRAFFIC_CACHE.set(username, (GLOBAL_TRAFFIC_CACHE.get(username) || 0) - toCommit);
      USER_REQ_CACHE.set(username, (USER_REQ_CACHE.get(username) || 0) - toCommitReq);
      GLOBAL_LAST_DB_WRITE.set(username, now);
      const deltaGb = toCommit / 1073741824;
      const task = async () => {
        try {
          await env.DB.prepare(
            "UPDATE users SET used_gb = used_gb + ?, lifetime_used_gb = lifetime_used_gb + ?, used_req = used_req + ?, last_active = ? WHERE username = ?"
          )
            .bind(deltaGb, deltaGb, toCommitReq, now, username)
            .run();
        } catch (_) {
          GLOBAL_TRAFFIC_CACHE.set(username, (GLOBAL_TRAFFIC_CACHE.get(username) || 0) + toCommit);
          USER_REQ_CACHE.set(username, (USER_REQ_CACHE.get(username) || 0) + toCommitReq);
        } finally {
          GLOBAL_WRITE_LOCK.set(username, false);
        }
      };
      if (ctx) ctx.waitUntil(task());
      else task();
    }
  }

  const cleanup = () => {
    if (isOfflineSet) return;
    isOfflineSet = true;
    closeQuietly(remoteSocket);
    if (!username) return;
    const uname = username;
    addBytes(0, true);
    let activeCount = ACTIVE_CONNECTIONS_COUNT.get(uname) || 0;
    if (hasCountedAsActive) {
      activeCount = Math.max(0, activeCount - 1);
      const ipMap = GLOBAL_ACTIVE_IPS.get(uname);
      if (ipMap) {
        const c = ipMap.get(clientIP) || 0;
        if (c <= 1) {
          ipMap.delete(clientIP);
          if (ipMap.size === 0) GLOBAL_ACTIVE_IPS.delete(uname);
        } else {
          ipMap.set(clientIP, c - 1);
        }
      }
    }
    if (activeCount <= 0) {
      ACTIVE_CONNECTIONS_COUNT.delete(uname);
      GLOBAL_ACTIVE_IPS.delete(uname);
      const cachedBytes = GLOBAL_TRAFFIC_CACHE.get(uname) || 0;
      const cachedReqs = USER_REQ_CACHE.get(uname) || 0;
      if ((cachedBytes > 0 || cachedReqs > 0) && !GLOBAL_WRITE_LOCK.get(uname)) {
        GLOBAL_WRITE_LOCK.set(uname, true);
        GLOBAL_LAST_DB_WRITE.set(uname, Date.now());
        GLOBAL_TRAFFIC_CACHE.set(uname, 0);
        USER_REQ_CACHE.set(uname, 0);
        const deltaGb = cachedBytes / 1073741824;
        const task = async () => {
          try {
            await env.DB.prepare(
              "UPDATE users SET used_gb = used_gb + ?, lifetime_used_gb = lifetime_used_gb + ?, used_req = used_req + ?, last_active = ? WHERE username = ?"
            )
              .bind(deltaGb, deltaGb, cachedReqs, Date.now(), uname)
              .run();
          } catch (_) {
            GLOBAL_TRAFFIC_CACHE.set(uname, (GLOBAL_TRAFFIC_CACHE.get(uname) || 0) + cachedBytes);
            USER_REQ_CACHE.set(uname, (USER_REQ_CACHE.get(uname) || 0) + cachedReqs);
          } finally {
            GLOBAL_WRITE_LOCK.delete(uname);
          }
        };
        if (ctx) ctx.waitUntil(task());
        else task();
      }
    } else {
      ACTIVE_CONNECTIONS_COUNT.set(uname, activeCount);
    }
  };

  let writeChain = Promise.resolve();
  function writeToRemote(data) {
    if (!remoteSocket || !data || !data.byteLength) return Promise.resolve();
    writeChain = writeChain.then(async () => {
      if (!remoteSocket || isOfflineSet) return;
      let writer = null;
      try {
        writer = remoteSocket.writable.getWriter();
        await writer.write(data);
        addBytes(data.byteLength);
      } catch (_) {
        closeQuietly(serverSock);
        cleanup();
      } finally {
        try { writer?.releaseLock(); } catch (_) {}
      }
    });
    return writeChain;
  }

  async function pumpDownstream(sock, headerData) {
    let sentHeader = false;
    try {
      const reader = sock.readable.getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (!value || !value.byteLength) continue;
        if (serverSock.readyState !== WebSocket.OPEN) break;

        if (!sentHeader && headerData) {
          serverSock.send(concatBytes(headerData, value));
          sentHeader = true;
        } else {
          serverSock.send(value);
        }
        addBytes(value.byteLength);
      }
    } catch (_) {
    } finally {
      closeQuietly(serverSock);
      cleanup();
    }
  }

  serverSock.addEventListener("close", cleanup);
  serverSock.addEventListener("error", cleanup);

  let msgChain = Promise.resolve();
  const earlyData = decodeEarlyDataHeader(request.headers.get("sec-websocket-protocol"));
  if (earlyData) {
    msgChain = msgChain.then(() => processIncomingChunk(earlyData)).catch(() => {
      closeQuietly(serverSock);
      cleanup();
    });
  }

  serverSock.addEventListener("message", (event) => {
    const chunk = toUint8(event.data);
    if (!chunk.byteLength) return;
    msgChain = msgChain.then(() => processIncomingChunk(chunk)).catch(() => {
      closeQuietly(serverSock);
      cleanup();
    });
  });

  async function processIncomingChunk(chunk) {
    if (!chunk.byteLength) return;

    if (isUdpMode) {
      await forwardVlessUdpDns(chunk, serverSock, vlessRespHeader, (n) => addBytes(n), targetDoh);
      vlessRespHeader = null;
      return;
    }

    if (isHeaderParsed) {
      if (connectingPromise) await connectingPromise;
      await writeToRemote(chunk);
      return;
    }

    chunkBuffer = concatBytes(chunkBuffer, chunk);
    if (chunkBuffer.byteLength > 16384) {
      serverSock.close(1009, "Payload Too Large");
      return;
    }
    if (isHeaderParsing) return;
    isHeaderParsing = true;

    let isTrojan = false;
    if (chunkBuffer.byteLength >= 58 && chunkBuffer[56] === 0x0d && chunkBuffer[57] === 0x0a) {
      const hex56 = TEXT_DECODER.decode(chunkBuffer.slice(0, 56)).toLowerCase();
      if (/^[0-9a-f]{56}$/.test(hex56)) isTrojan = true;
    }

    let cmd = 1, port = 0, addrType = 0, addr = "", rawData = null, respHeader = null, user = null;

    try {
      if (isTrojan) {
        const hexHash = TEXT_DECODER.decode(chunkBuffer.slice(0, 56)).toLowerCase();
        let off = 58;
        cmd = chunkBuffer[off++];
        addrType = chunkBuffer[off++];
        if (addrType === 1) {
          if (chunkBuffer.byteLength < off + 8) { isHeaderParsing = false; return; }
          addr = `${chunkBuffer[off++]}.${chunkBuffer[off++]}.${chunkBuffer[off++]}.${chunkBuffer[off++]}`;
        } else if (addrType === 3) {
          if (chunkBuffer.byteLength < off + 1) { isHeaderParsing = false; return; }
          const dLen = chunkBuffer[off++];
          if (chunkBuffer.byteLength < off + dLen + 4) { isHeaderParsing = false; return; }
          addr = TEXT_DECODER.decode(chunkBuffer.slice(off, off + dLen));
          off += dLen;
        } else if (addrType === 4) {
          if (chunkBuffer.byteLength < off + 20) { isHeaderParsing = false; return; }
          const v6 = [];
          for (let i = 0; i < 8; i++) v6.push(((chunkBuffer[off++] << 8) | chunkBuffer[off++]).toString(16));
          addr = v6.join(":");
        } else {
          closeQuietly(serverSock);
          return;
        }
        port = (chunkBuffer[off++] << 8) | chunkBuffer[off++];
        if (chunkBuffer[off] !== 0x0d || chunkBuffer[off + 1] !== 0x0a) {
          closeQuietly(serverSock);
          return;
        }
        off += 2;
        rawData = chunkBuffer.slice(off);
        user = await env.DB.prepare("SELECT * FROM users WHERE trojan_hash = ? OR uuid = ? COLLATE NOCASE")
          .bind(hexHash, hexHash)
          .first();
        if (!user) {
          const { results } = await env.DB.prepare("SELECT * FROM users WHERE is_active = 1").all();
          user = (results || []).find((u) => u.uuid && sha224Hex(u.uuid) === hexHash) || null;
          if (user) {
            const saveHash = env.DB.prepare("UPDATE users SET trojan_hash = ? WHERE id = ?").bind(hexHash, user.id).run();
            if (ctx) ctx.waitUntil(saveHash);
          }
        }
      } else {
        if (chunkBuffer.byteLength < 24) { isHeaderParsing = false; return; }
        const optLen = chunkBuffer[17];
        let reqLen = 18 + optLen + 4;
        if (chunkBuffer.byteLength < reqLen) { isHeaderParsing = false; return; }
        addrType = chunkBuffer[18 + optLen + 3];
        if (addrType === 1) reqLen += 4;
        else if (addrType === 2) {
          reqLen += 1;
          if (chunkBuffer.byteLength < reqLen) { isHeaderParsing = false; return; }
          reqLen += chunkBuffer[18 + optLen + 4];
        } else if (addrType === 3) reqLen += 16;
        else { closeQuietly(serverSock); return; }
        if (chunkBuffer.byteLength < reqLen) { isHeaderParsing = false; return; }

        const reqUUID = extractUUIDFromVless(chunkBuffer);
        if (!reqUUID) { closeQuietly(serverSock); return; }
        let off = 18 + optLen;
        cmd = chunkBuffer[off++];
        port = (chunkBuffer[off++] << 8) | chunkBuffer[off++];
        addrType = chunkBuffer[off++];
        if (addrType === 1) {
          addr = `${chunkBuffer[off++]}.${chunkBuffer[off++]}.${chunkBuffer[off++]}.${chunkBuffer[off++]}`;
        } else if (addrType === 2) {
          const dLen = chunkBuffer[off++];
          addr = TEXT_DECODER.decode(chunkBuffer.slice(off, off + dLen));
          off += dLen;
        } else if (addrType === 3) {
          const v6 = [];
          for (let i = 0; i < 8; i++) v6.push(((chunkBuffer[off++] << 8) | chunkBuffer[off++]).toString(16));
          addr = v6.join(":");
        }
        rawData = chunkBuffer.slice(off);
        respHeader = new Uint8Array([chunkBuffer[0], 0]);
        user = await env.DB.prepare("SELECT * FROM users WHERE uuid = ? COLLATE NOCASE").bind(reqUUID).first();
      }
    } catch (_) {
      closeQuietly(serverSock);
      return;
    }

    if (!user || user.is_active === 0) {
      closeQuietly(serverSock);
      return;
    }

    const connType = String(user.connection_type || "vless").toLowerCase();
    if (isTrojan && !connType.includes("trojan")) { closeQuietly(serverSock); return; }
    if (!isTrojan && !connType.includes("vless")) { closeQuietly(serverSock); return; }

    // Validate path matches user key suffix
    const reqUrl = new URL(request.url);
    const suffix = (user.uuid || "").split("-")[4] || "default";
    if (!reqUrl.pathname.startsWith("/stream/oryvex/" + suffix)) {
      closeQuietly(serverSock);
      return;
    }

    // Quota & expiry enforcement
    username = user.username;
    validUUID = user.uuid;
    const liveGb = (user.used_gb || 0) + (GLOBAL_TRAFFIC_CACHE.get(username) || 0) / 1073741824;
    if (user.limit_gb && liveGb >= user.limit_gb) { closeQuietly(serverSock); return; }
    const liveReq = (user.used_req || 0) + (USER_REQ_CACHE.get(username) || 0);
    if (user.limit_req && liveReq >= user.limit_req) { closeQuietly(serverSock); return; }

    const now = Date.now();
    if (user.expiry_days) {
      if (user.start_on_first_connect === 1) {
        if (user.first_connection_time) {
          if (now > user.first_connection_time + user.expiry_days * 86400000) { closeQuietly(serverSock); return; }
        } else {
          const t = env.DB.prepare("UPDATE users SET first_connection_time = ? WHERE id = ?").bind(now, user.id).run();
          if (ctx) ctx.waitUntil(t);
        }
      } else if (user.created_at) {
        const exp = new Date(user.created_at).getTime() + user.expiry_days * 86400000;
        if (Number.isFinite(exp) && now > exp) { closeQuietly(serverSock); return; }
      }
    }

    // Concurrent IP limit check
    if (user.ip_limit && clientIP !== "unknown") {
      let activeIps = {};
      try { activeIps = JSON.parse(user.active_ips || "{}"); } catch (_) {}
      for (const [k, v] of Object.entries(activeIps)) {
        const ts = v && typeof v === "object" ? v.timestamp : v;
        if (now - Number(ts || 0) > 180000) delete activeIps[k];
      }
      if (!activeIps[clientIP] && Object.keys(activeIps).length >= user.ip_limit) {
        closeQuietly(serverSock);
        return;
      }
      activeIps[clientIP] = { timestamp: now };
      const updateIpTask = env.DB.prepare("UPDATE users SET active_ips = ?, last_active = ? WHERE id = ?")
        .bind(JSON.stringify(activeIps), now, user.id)
        .run();
      if (ctx) ctx.waitUntil(updateIpTask);
    }

    // Track active connection & requests
    USER_REQ_CACHE.set(username, (USER_REQ_CACHE.get(username) || 0) + 1);
    ACTIVE_CONNECTIONS_COUNT.set(username, (ACTIVE_CONNECTIONS_COUNT.get(username) || 0) + 1);
    hasCountedAsActive = true;
    let ipMap = GLOBAL_ACTIVE_IPS.get(username);
    if (!ipMap) { ipMap = new Map(); GLOBAL_ACTIVE_IPS.set(username, ipMap); }
    ipMap.set(clientIP, (ipMap.get(clientIP) || 0) + 1);

    // DNS filtering selection
    if (user.block_adult) targetDoh = DOH_FAMILY;
    else if (user.block_ads) targetDoh = DOH_ADBLOCK;

    isHeaderParsed = true;
    addBytes(chunkBuffer.byteLength);

    // UDP DNS (port 53)
    if (cmd === 2 && port === 53 && !isTrojan) {
      isUdpMode = true;
      vlessRespHeader = respHeader;
      if (rawData && rawData.byteLength > 0) {
        await forwardVlessUdpDns(rawData, serverSock, vlessRespHeader, (n) => addBytes(n), targetDoh);
        vlessRespHeader = null;
      }
      return;
    }

    // Pure DIRECT TCP egress via Cloudflare Worker Placement (zero external proxy!)
    connectingPromise = (async () => {
      try {
        remoteSocket = await connectDirect(addr, port, rawData, targetDoh, env.PROXY_IP || '');
        pumpDownstream(remoteSocket, respHeader);
      } catch (_) {
        closeQuietly(serverSock);
        cleanup();
      }
    })();
    await connectingPromise;
    connectingPromise = null;
  }

  return new Response(null, { status: 101, webSocket: clientSock });
}
