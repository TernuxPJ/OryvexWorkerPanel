// ============================================================================
// Oryvex Worker Panel — D1 Database, Auth & Quota Service
// Pure direct configs + Cloudflare Worker Region Changer (zero proxies)
// ============================================================================

let schemaEnsured = false;
let schemaPromise = null;
let cachedPanelPassword = null;

export const GLOBAL_TRAFFIC_CACHE = new Map();
export const ACTIVE_CONNECTIONS_COUNT = new Map();
export const GLOBAL_ACTIVE_IPS = new Map();
export const GLOBAL_LAST_ACTIVE_WRITE = new Map();
export const GLOBAL_LAST_DB_WRITE = new Map();
export const GLOBAL_WRITE_LOCK = new Map();
export const USER_REQ_CACHE = new Map();

export async function sha256Hex(message) {
  const buf = new TextEncoder().encode(String(message || ""));
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function sha224Hex(message) {
  const rotateRight = (n, x) => (x >>> n) | (x << (32 - n));
  const choice = (x, y, z) => (x & y) ^ (~x & z);
  const majority = (x, y, z) => (x & y) ^ (x & z) ^ (y & z);
  const sigma0 = (x) => rotateRight(2, x) ^ rotateRight(13, x) ^ rotateRight(22, x);
  const sigma1 = (x) => rotateRight(6, x) ^ rotateRight(11, x) ^ rotateRight(25, x);
  const gamma0 = (x) => rotateRight(7, x) ^ rotateRight(18, x) ^ (x >>> 3);
  const gamma1 = (x) => rotateRight(17, x) ^ rotateRight(19, x) ^ (x >>> 10);

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  let H = [
    0xc1059ed8, 0x367cd507, 0x3070dd17, 0xf70e5939,
    0xffc00b31, 0x68581511, 0x64f98fa7, 0xbefa4fa4,
  ];

  const msgBytes = typeof message === "string" ? new TextEncoder().encode(message) : message;
  const bitLen = msgBytes.length * 8;
  const padLen = ((msgBytes.length + 9 + 63) >> 6) << 6;
  const padded = new Uint8Array(padLen);
  padded.set(msgBytes);
  padded[msgBytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  for (let offset = 0; offset < padLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) W[i] = (gamma1(W[i - 2]) + W[i - 7] + gamma0(W[i - 15]) + W[i - 16]) >>> 0;
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + sigma1(e) + choice(e, f, g) + K[i] + W[i]) >>> 0;
      const t2 = (sigma0(a) + majority(a, b, c)) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    H = [
      (H[0] + a) >>> 0, (H[1] + b) >>> 0, (H[2] + c) >>> 0, (H[3] + d) >>> 0,
      (H[4] + e) >>> 0, (H[5] + f) >>> 0, (H[6] + g) >>> 0, (H[7] + h) >>> 0,
    ];
  }
  return H.slice(0, 7).map((x) => x.toString(16).padStart(8, "0")).join("");
}

export const DbService = {
  async ensureSchema(db) {
    if (!db) throw new Error("D1 database binding (DB) is not configured.");
    if (schemaEnsured) return;
    if (schemaPromise) {
      await schemaPromise;
      return;
    }
    schemaPromise = (async () => {
      await db.prepare(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          uuid TEXT UNIQUE NOT NULL,
          trojan_hash TEXT DEFAULT NULL,
          connection_type TEXT DEFAULT 'vless',
          ips TEXT DEFAULT '',
          port TEXT DEFAULT '443',
          tls TEXT DEFAULT 'tls',
          fingerprint TEXT DEFAULT 'chrome',
          frag_len TEXT DEFAULT '100-200',
          frag_int TEXT DEFAULT '10-20',
          advanced_frag TEXT DEFAULT NULL,
          cipher_suites TEXT DEFAULT NULL,
          tls_mask TEXT DEFAULT NULL,
          ech TEXT DEFAULT NULL,
          block_ads INTEGER DEFAULT 0,
          block_adult INTEGER DEFAULT 0,
          limit_gb REAL DEFAULT NULL,
          used_gb REAL DEFAULT 0,
          lifetime_used_gb REAL DEFAULT 0,
          expiry_days INTEGER DEFAULT NULL,
          start_on_first_connect INTEGER DEFAULT 0,
          first_connection_time INTEGER DEFAULT NULL,
          limit_req INTEGER DEFAULT NULL,
          used_req INTEGER DEFAULT 0,
          ip_limit INTEGER DEFAULT NULL,
          active_ips TEXT DEFAULT NULL,
          auto_reset_vol_days INTEGER DEFAULT 0,
          auto_reset_req_days INTEGER DEFAULT 0,
          last_reset_vol_time INTEGER DEFAULT 0,
          last_reset_req_time INTEGER DEFAULT 0,
          region_iso TEXT DEFAULT NULL,
          is_active INTEGER DEFAULT 1,
          last_active INTEGER DEFAULT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `).run();

      await db.prepare(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`).run();

      try {
        const { results } = await db.prepare("PRAGMA table_info(users)").all();
        const cols = new Set((results || []).map((r) => r.name));
        const migrations = [
          { name: "trojan_hash", def: "TEXT DEFAULT NULL" },
          { name: "region_iso", def: "TEXT DEFAULT NULL" },
          { name: "advanced_frag", def: "TEXT DEFAULT NULL" },
          { name: "cipher_suites", def: "TEXT DEFAULT NULL" },
          { name: "tls_mask", def: "TEXT DEFAULT NULL" },
          { name: "ech", def: "TEXT DEFAULT NULL" },
          { name: "block_ads", def: "INTEGER DEFAULT 0" },
          { name: "block_adult", def: "INTEGER DEFAULT 0" },
          { name: "lifetime_used_gb", def: "REAL DEFAULT 0" },
          { name: "start_on_first_connect", def: "INTEGER DEFAULT 0" },
          { name: "first_connection_time", def: "INTEGER DEFAULT NULL" },
          { name: "auto_reset_vol_days", def: "INTEGER DEFAULT 0" },
          { name: "auto_reset_req_days", def: "INTEGER DEFAULT 0" },
          { name: "last_reset_vol_time", def: "INTEGER DEFAULT 0" },
          { name: "last_reset_req_time", def: "INTEGER DEFAULT 0" },
        ];
        for (const col of migrations) {
          if (!cols.has(col.name)) {
            await db.prepare(`ALTER TABLE users ADD COLUMN ${col.name} ${col.def}`).run().catch(() => {});
          }
        }
      } catch (_) {}
    })();
    await schemaPromise;
    schemaEnsured = true;
  },

  async getSetting(db, key, fallback = null) {
    try {
      const row = await db.prepare("SELECT value FROM settings WHERE key = ?").bind(key).first();
      return row && row.value !== null && row.value !== undefined ? row.value : fallback;
    } catch (_) {
      return fallback;
    }
  },

  async setSetting(db, key, value) {
    await db
      .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)")
      .bind(key, value === null || value === undefined ? "" : String(value))
      .run();
  },

  async getPanelPassword(db, forceRefresh = false) {
    if (!forceRefresh && cachedPanelPassword !== null) return cachedPanelPassword;
    const val = await this.getSetting(db, "panel_password", null);
    cachedPanelPassword = val && val.trim() ? val.trim() : null;
    return cachedPanelPassword;
  },

  async setPanelPassword(db, passwordHash) {
    await this.setSetting(db, "panel_password", passwordHash);
    cachedPanelPassword = passwordHash;
  },

  async verifyAuth(request, env) {
    const storedHash = await this.getPanelPassword(env.DB);
    if (!storedHash) return false;
    const cookieHeader = request.headers.get("Cookie") || "";
    const parts = cookieHeader.split(";").map((c) => c.trim());
    const found = parts.find((c) => c.startsWith("oryvex_session="));
    if (!found) return false;
    const token = found.slice("oryvex_session=".length).trim();
    return token === storedHash;
  },
};

export function getActiveIpCount(activeIpsJson) {
  if (!activeIpsJson) return 0;
  try {
    const parsed = JSON.parse(activeIpsJson);
    const now = Date.now();
    let count = 0;
    for (const val of Object.values(parsed)) {
      const ts = val && typeof val === "object" ? val.timestamp : val;
      if (now - Number(ts || 0) <= 180000) count++;
    }
    return count;
  } catch (_) {
    return 0;
  }
}

export function isUserExpired(user) {
  if (!user) return true;
  if (user.is_active === 0) return true;
  const liveGb = (user.used_gb || 0) + (GLOBAL_TRAFFIC_CACHE.get(user.username) || 0) / 1073741824;
  if (user.limit_gb && liveGb >= user.limit_gb) return true;
  const liveReq = (user.used_req || 0) + (USER_REQ_CACHE.get(user.username) || 0);
  if (user.limit_req && liveReq >= user.limit_req) return true;
  if (user.expiry_days) {
    const now = Date.now();
    if (user.start_on_first_connect === 1) {
      if (user.first_connection_time && now > user.first_connection_time + user.expiry_days * 86400000) {
        return true;
      }
    } else if (user.created_at) {
      const createdTs = new Date(user.created_at).getTime();
      if (Number.isFinite(createdTs) && now > createdTs + user.expiry_days * 86400000) {
        return true;
      }
    }
  }
  return false;
}

export async function checkAutoResets(env) {
  try {
    const now = Date.now();
    const { results } = await env.DB.prepare(
      "SELECT id, username, auto_reset_vol_days, auto_reset_req_days, last_reset_vol_time, last_reset_req_time, created_at FROM users WHERE auto_reset_vol_days > 0 OR auto_reset_req_days > 0"
    ).all();
    for (const u of results || []) {
      const createdTs = u.created_at ? new Date(u.created_at).getTime() : now;
      if (u.auto_reset_vol_days > 0) {
        const lastVol = u.last_reset_vol_time || createdTs;
        if (now - lastVol >= u.auto_reset_vol_days * 86400000) {
          GLOBAL_TRAFFIC_CACHE.set(u.username, 0);
          await env.DB.prepare("UPDATE users SET used_gb = 0, last_reset_vol_time = ? WHERE id = ?")
            .bind(now, u.id)
            .run();
        }
      }
      if (u.auto_reset_req_days > 0) {
        const lastReq = u.last_reset_req_time || createdTs;
        if (now - lastReq >= u.auto_reset_req_days * 86400000) {
          USER_REQ_CACHE.set(u.username, 0);
          await env.DB.prepare("UPDATE users SET used_req = 0, last_reset_req_time = ? WHERE id = ?")
            .bind(now, u.id)
            .run();
        }
      }
    }
  } catch (_) {}
}
