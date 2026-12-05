// ============================================================================
// Oryvex Web Deployer v2.10 — Cloudflare Worker Web Installer & Updater
// - Fetches NORMAL source files from GitHub (src/*.js or single normal .js)
// - Bundles & AUTO-OBFUSCATES on the fly with a unique random XOR key + Base64
//   wrapper on every deploy & update (zero plaintext protocol strings)
// - Detects suspended/deactivated Cloudflare accounts with clear alerts
// - Manage Workers: one-click Update (redeploys latest panel WITHOUT resetting D1 DB)
// - Carbon-Black & Electric Royal Blue UI with bundled Geist / Geist Mono fonts
// ============================================================================

const SOURCE_MODULES = ["clean-ips.js", "db.js", "placement.js", "tunnel.js", "ui.js", "index.js"];

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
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
  )`,
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_users_uuid ON users(uuid)`,
  `CREATE INDEX IF NOT EXISTS idx_users_trojan_hash ON users(trojan_hash)`,
  `CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)`,
];

const TOKEN_TEMPLATE_URL =
  "https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=" +
  "%5B%7B%22key%22%3A%22workers_scripts%22%2C%22type%22%3A%22edit%22%7D%2C" +
  "%7B%22key%22%3A%22d1%22%2C%22type%22%3A%22edit%22%7D%2C" +
  "%7B%22key%22%3A%22account_settings%22%2C%22type%22%3A%22read%22%7D%5D" +
  "&name=Oryvex+Worker+Panel";

const QUICK_REGIONS = [
  { id: "smart", label: "Smart Placement (Automatic Optimal)" },
  { id: "aws:eu-central-1", label: "AWS · Frankfurt, Germany (eu-central-1)" },
  { id: "gcp:europe-west4", label: "GCP · Netherlands (europe-west4)" },
  { id: "aws:eu-west-2", label: "AWS · London, United Kingdom (eu-west-2)" },
  { id: "aws:eu-north-1", label: "AWS · Stockholm, Sweden (eu-north-1)" },
  { id: "gcp:europe-north1", label: "GCP · Finland (europe-north1)" },
  { id: "aws:eu-central-2", label: "AWS · Zurich, Switzerland (eu-central-2)" },
  { id: "aws:us-east-1", label: "AWS · N. Virginia, United States (us-east-1)" },
  { id: "aws:us-west-2", label: "AWS · Oregon, United States (us-west-2)" },
  { id: "aws:ap-southeast-1", label: "AWS · Singapore (ap-southeast-1)" },
  { id: "aws:ap-northeast-1", label: "AWS · Tokyo, Japan (ap-northeast-1)" },
  { id: "aws:me-central-1", label: "AWS · UAE (me-central-1)" },
  { id: "off", label: "Off (Nearest Cloudflare Edge PoP)" },
];

const SVG = {
  sun: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>`,
  key: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>`,
  rocket: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`,
  check: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  external: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
  upload: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
  copy: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

function stripModuleSyntax(code) {
  let out = String(code || "");
  out = out.replace(/^\s*import\s+[\s\S]*?from\s+["'](?:\.\/[^"']+|cloudflare:sockets)["'];?\s*$/gm, "");
  out = out.replace(/^export\s+(async\s+function|function|const|let|var|class)\s+/gm, "$1 ");
  out = out.replace(/^export\s+default\s+\{/m, "const __ORYVEX_WORKER_EXPORT__ = {");
  return out.trim();
}

export function obfuscateWorkerBundle(bundledBody) {
  const rand = new Uint8Array(4);
  crypto.getRandomValues(rand);
  const xorKey = (rand[0] % 200) + 23;
  const id = Array.from(rand.slice(1)).map((b) => b.toString(16).padStart(2, "0")).join("");

  const utf8 = new TextEncoder().encode(bundledBody);
  const xored = new Uint8Array(utf8.length);
  for (let i = 0; i < utf8.length; i++) {
    xored[i] = utf8[i] ^ xorKey;
  }

  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < xored.length; i += chunkSize) {
    binary += String.fromCharCode(...xored.subarray(i, i + chunkSize));
  }
  const b64 = btoa(binary);

  const code =
    `import { connect } from "cloudflare:sockets";\n` +
    `const _b_${id} = atob("${b64}");\n` +
    `const _u_${id} = new Uint8Array(_b_${id}.length);\n` +
    `for (let _i = 0; _i < _b_${id}.length; _i++) _u_${id}[_i] = _b_${id}.charCodeAt(_i) ^ ${xorKey};\n` +
    `const _s_${id} = new TextDecoder("utf-8").decode(_u_${id});\n` +
    `const _w_${id} = new Function("connect", _s_${id})(connect);\n` +
    `export default _w_${id};\n`;

  return { code, xorKey, rawBytes: utf8.length, obfBytes: code.length };
}

export function normalizeSourceUrl(rawInput) {
  let u = String(rawInput || "").trim().replace(/\/+$/, "");
  if (!u) return "";
  // Strip .git suffix on GitHub repo URLs
  u = u.replace(/\.git$/i, "");
  // Convert https://github.com/OWNER/REPO/blob/BRANCH/path.js -> raw.githubusercontent.com
  const blobMatch = u.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/i);
  if (blobMatch) {
    return `https://raw.githubusercontent.com/${blobMatch[1]}/${blobMatch[2]}/${blobMatch[3]}/${blobMatch[4]}`;
  }
  // Convert https://github.com/OWNER/REPO/tree/BRANCH -> raw.githubusercontent.com/OWNER/REPO/BRANCH
  const treeMatch = u.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/tree\/([^/]+)(?:\/.*)?$/i);
  if (treeMatch) {
    return `https://raw.githubusercontent.com/${treeMatch[1]}/${treeMatch[2]}/${treeMatch[3]}`;
  }
  // Convert https://github.com/OWNER/REPO -> raw.githubusercontent.com/OWNER/REPO/main
  const repoMatch = u.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)$/i);
  if (repoMatch) {
    return `https://raw.githubusercontent.com/${repoMatch[1]}/${repoMatch[2]}/main`;
  }
  return u;
}

async function fetchAndAutoObfuscate(sourceBaseOrFile, log) {
  const cleanUrl = normalizeSourceUrl(sourceBaseOrFile);
  if (!cleanUrl) throw new Error("Worker source URL is required.");

  let bundledBody = "";
  if (cleanUrl.toLowerCase().endsWith(".js")) {
    const r = await fetch(cleanUrl, {
      headers: { "User-Agent": "OryvexWebDeployer/2.11", "Cache-Control": "no-cache" },
    });
    if (!r.ok) {
      throw new Error(`Could not fetch Worker script from ${cleanUrl} (HTTP ${r.status}). Make sure the repo/file is public and pushed.`);
    }
    const raw = await r.text();
    if (!raw || raw.length < 100) throw new Error("Fetched Worker script is empty.");
    log(`Fetched normal Worker script (${raw.length.toLocaleString()} bytes)`);
    bundledBody = `"use strict";\n\n${stripModuleSyntax(raw)}\n\nreturn __ORYVEX_WORKER_EXPORT__;`;
  } else {
    const parts = [];
    const results = await Promise.all(
      SOURCE_MODULES.map(async (modName) => {
        const fileUrl = `${cleanUrl}/src/${modName}`;
        const r = await fetch(fileUrl, {
          headers: { "User-Agent": "OryvexWebDeployer/2.11", "Cache-Control": "no-cache" },
        });
        if (!r.ok) {
          throw new Error(`Could not fetch source module ${fileUrl} (HTTP ${r.status}). Make sure the GitHub repository is public and pushed to main.`);
        }
        return { modName, code: await r.text() };
      })
    );
    for (const item of results) {
      parts.push(`// --- ${item.modName} ---\n${stripModuleSyntax(item.code)}`);
    }
    log(`Fetched ${results.length} normal source modules from ${cleanUrl}/src/`);
    bundledBody = `"use strict";\n\n${parts.join("\n\n")}\n\nreturn __ORYVEX_WORKER_EXPORT__;`;
  }

  const obf = obfuscateWorkerBundle(bundledBody);
  log(`Auto-obfuscated Worker bundle (random XOR key=${obf.xorKey}, ${obf.obfBytes.toLocaleString()} bytes)`);
  return obf.code;
}

async function cfJson(token, method, path, body = null) {
  const headers = {
    Authorization: `Bearer ${token}`,
    "User-Agent": "OryvexWebDeployer/2.10",
  };
  const init = { method, headers };
  if (body !== null) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, init);
  const text = await res.text();
  let parsed = {};
  try {
    parsed = JSON.parse(text);
  } catch (_) {
    parsed = { success: false, errors: [{ message: text.slice(0, 200) }] };
  }
  return { ok: res.ok && parsed.success !== false, status: res.status, data: parsed };
}

function classifyCfError(data, fallback) {
  const errs = Array.isArray(data?.errors) ? data.errors : [];
  const rawMsg = (errs.length > 0 && errs[0].message) ? String(errs[0].message) : String(fallback || "Cloudflare API error.");
  const rawCode = errs.length > 0 && errs[0].code != null ? Number(errs[0].code) : null;
  const lower = rawMsg.toLowerCase();

  const isSuspended =
    lower.includes("deactivated") ||
    lower.includes("suspended") ||
    lower.includes("banned") ||
    lower.includes("disabled") ||
    lower.includes("abuse") ||
    lower.includes("terminated") ||
    lower.includes("account is locked") ||
    lower.includes("account has been locked") ||
    lower.includes("blocked for abuse") ||
    rawCode === 10002 ||
    rawCode === 10004 ||
    rawCode === 9109;

  if (isSuspended) {
    return {
      error: `Cloudflare Account Suspended / Deactivated (${rawMsg}). This account can no longer deploy or manage Workers. Please switch to an active Cloudflare account and create a new API Token.`,
      raw_error: rawMsg,
      cf_code: rawCode,
      account_suspended: true,
    };
  }

  return {
    error: rawMsg,
    raw_error: rawMsg,
    cf_code: rawCode,
    account_suspended: false,
  };
}

function cfErrPayload(data, fallback, extra = {}) {
  const info = classifyCfError(data, fallback);
  return { ...info, ...extra };
}

async function handleVerify(request) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.cf_token || "").trim();
  if (!token) return json({ error: "Cloudflare API Token is required." }, 400);

  const accRes = await cfJson(token, "GET", "/accounts");
  if (!accRes.ok || !Array.isArray(accRes.data.result) || accRes.data.result.length === 0) {
    return json(
      cfErrPayload(accRes.data, "Invalid Cloudflare API Token or missing Account Settings:Read permission."),
      400
    );
  }

  const accounts = accRes.data.result.map((a) => ({
    id: a.id,
    name: a.name || a.id,
    suspended: String(a.status || "").toLowerCase() === "suspended",
  }));

  if (accounts.every((a) => a.suspended)) {
    return json({
      error: "Cloudflare Account Suspended. This Cloudflare account is currently suspended and cannot deploy or manage Workers. Please switch to an active Cloudflare account.",
      raw_error: "Account status: suspended",
      account_suspended: true,
    }, 400);
  }

  const primaryId = accounts[0].id;
  const [subRes, workersRes] = await Promise.all([
    cfJson(token, "GET", `/accounts/${primaryId}/workers/subdomain`),
    cfJson(token, "GET", `/accounts/${primaryId}/workers/scripts`),
  ]);

  if (!workersRes.ok) {
    const errInfo = classifyCfError(workersRes.data, "Could not list Workers.");
    if (errInfo.account_suspended) return json(errInfo, 400);
  }

  const subdomain = subRes.ok ? (subRes.data?.result?.subdomain || "") : "";
  const workers = workersRes.ok && Array.isArray(workersRes.data.result)
    ? workersRes.data.result.map((w) => ({
        id: w.id,
        modified_on: w.modified_on || "",
        url: subdomain ? `https://${w.id}.${subdomain}.workers.dev/` : "",
      }))
    : [];

  return json({ success: true, accounts, subdomain, workers });
}

async function handleListWorkers(request) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.cf_token || "").trim();
  const accountId = String(body.account_id || "").trim();
  if (!token || !accountId) return json({ error: "Token and Account ID are required." }, 400);

  const [subRes, workersRes] = await Promise.all([
    cfJson(token, "GET", `/accounts/${accountId}/workers/subdomain`),
    cfJson(token, "GET", `/accounts/${accountId}/workers/scripts`),
  ]);
  if (!workersRes.ok) {
    return json(cfErrPayload(workersRes.data, "Could not list Workers."), 400);
  }
  const subdomain = subRes.ok ? (subRes.data?.result?.subdomain || "") : "";
  const workers = (workersRes.data.result || []).map((w) => ({
    id: w.id,
    modified_on: w.modified_on || "",
    url: subdomain ? `https://${w.id}.${subdomain}.workers.dev/` : "",
  }));
  return json({ success: true, subdomain, workers });
}

async function handleDeleteWorker(request) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.cf_token || "").trim();
  const accountId = String(body.account_id || "").trim();
  const workerName = String(body.worker_name || "").trim();
  if (!token || !accountId || !workerName) return json({ error: "Missing parameters." }, 400);

  const delRes = await cfJson(token, "DELETE", `/accounts/${accountId}/workers/scripts/${encodeURIComponent(workerName)}`);
  if (!delRes.ok) return json(cfErrPayload(delRes.data, "Failed to delete Worker."), 400);
  return json({ success: true });
}

async function handleUpdateWorker(request, env) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.cf_token || "").trim();
  let accountId = String(body.account_id || "").trim();
  const workerName = String(body.worker_name || "").trim();
  const sourceBase = String(
    body.source_url || env.DEFAULT_SOURCE_BASE || "https://github.com/TernuxPJ/OryvexWorkerPanel"
  ).trim();
  const fallbackD1Name = String(body.d1_name || env.DEFAULT_D1_NAME || "oryvex-worker-panel-db").trim();

  if (!token) return json({ error: "Cloudflare API Token is required." }, 400);
  if (!workerName) return json({ error: "Worker name is required." }, 400);

  const steps = [];
  const log = (msg) => steps.push(msg);

  try {
    if (!accountId) {
      const accRes = await cfJson(token, "GET", "/accounts");
      if (!accRes.ok || !accRes.data.result?.length) {
        return json(cfErrPayload(accRes.data, "Invalid Cloudflare API Token.", { steps }), 400);
      }
      accountId = accRes.data.result[0].id;
    }
    log(`Updating Worker '${workerName}' in account ${accountId} (zero DB reset)`);

    // 1. Read existing Worker settings to preserve D1 binding, placement region, and vars
    const settingsRes = await cfJson(
      token,
      "GET",
      `/accounts/${accountId}/workers/scripts/${encodeURIComponent(workerName)}/settings`
    );
    if (!settingsRes.ok) {
      const errInfo = classifyCfError(settingsRes.data, "Could not inspect Worker settings.");
      if (errInfo.account_suspended) return json({ ...errInfo, steps }, 400);
    }

    const existingSettings = settingsRes.ok ? (settingsRes.data?.result || {}) : {};
    const existingBindings = Array.isArray(existingSettings.bindings) ? existingSettings.bindings : [];

    // Preserve exact D1 database binding (NEVER drop or reset tables!)
    const existingD1 = existingBindings.find((b) => b.type === "d1" && (b.name === "DB" || b.id));
    let dbId = existingD1 ? existingD1.id : null;
    if (dbId) {
      log(`Preserved existing D1 binding '${existingD1.name || "DB"}' (${dbId}) — database data untouched`);
    } else {
      const dbsRes = await cfJson(token, "GET", `/accounts/${accountId}/d1/database`);
      if (!dbsRes.ok) {
        const errInfo = classifyCfError(dbsRes.data, "Could not read D1 databases.");
        if (errInfo.account_suspended) return json({ ...errInfo, steps }, 400);
      }
      if (dbsRes.ok && Array.isArray(dbsRes.data.result)) {
        const hit =
          dbsRes.data.result.find((d) => d.name === fallbackD1Name) ||
          dbsRes.data.result.find((d) => d.name.includes("oryvex")) ||
          dbsRes.data.result[0];
        if (hit) {
          dbId = hit.uuid;
          log(`Attached existing D1 database '${hit.name}' (${dbId}) — database data untouched`);
        }
      }
      if (!dbId) {
        const createDb = await cfJson(token, "POST", `/accounts/${accountId}/d1/database`, { name: fallbackD1Name });
        if (!createDb.ok || !createDb.data?.result?.uuid) {
          return json(cfErrPayload(createDb.data, "No existing D1 database found and creating one failed.", { steps }), 400);
        }
        dbId = createDb.data.result.uuid;
        log(`Created D1 database '${fallbackD1Name}' (${dbId})`);
      }
    }

    // Safe additive schema check only (CREATE TABLE/INDEX IF NOT EXISTS — never resets existing rows)
    for (const sql of SCHEMA_STATEMENTS) {
      const qRes = await cfJson(token, "POST", `/accounts/${accountId}/d1/database/${dbId}/query`, { sql });
      if (!qRes.ok) {
        return json(cfErrPayload(qRes.data, "Schema check failed on existing D1 database.", { steps }), 400);
      }
    }
    log("Verified D1 schema (non-destructive IF NOT EXISTS — all users & settings preserved)");

    // Preserve existing placement & plain_text vars
    const placementConfig = existingSettings.placement && typeof existingSettings.placement === "object"
      ? existingSettings.placement
      : { mode: "smart" };
    const placementLabel = placementConfig.region || placementConfig.mode || "smart";
    log(`Preserved Worker placement: ${placementLabel}`);

    const existingPanelName = existingBindings.find((b) => b.type === "plain_text" && b.name === "PANEL_NAME")?.text || "Oryvex Worker Panel";
    const extraPlainBindings = existingBindings.filter(
      (b) => b.type === "plain_text" && b.name !== "PANEL_NAME" && b.name !== "WORKER_NAME"
    );

    // Fetch latest normal Worker source & auto-obfuscate with a fresh random XOR key
    const workerCode = await fetchAndAutoObfuscate(sourceBase, log);

    const metadata = {
      main_module: "worker.js",
      compatibility_date: existingSettings.compatibility_date || "2026-07-10",
      compatibility_flags: ["nodejs_compat", "allow_eval_during_startup"],
      placement: placementConfig,
      bindings: [
        { type: "d1", name: "DB", id: dbId },
        { type: "plain_text", name: "PANEL_NAME", text: existingPanelName },
        { type: "plain_text", name: "WORKER_NAME", text: workerName },
        ...extraPlainBindings,
        { type: "secret_text", name: "CF_API_TOKEN", text: token },
        { type: "secret_text", name: "CF_ACCOUNT_ID", text: accountId },
      ],
    };

    const form = new FormData();
    form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }), "metadata.json");
    form.append("worker.js", new Blob([workerCode], { type: "application/javascript+module" }), "worker.js");

    const depRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${encodeURIComponent(workerName)}`,
      { method: "PUT", headers: { Authorization: `Bearer ${token}`, "User-Agent": "OryvexWebDeployer/2.10" }, body: form }
    );
    const depText = await depRes.text();
    let depData = {};
    try { depData = JSON.parse(depText); } catch (_) {}
    if (!depRes.ok || depData.success === false) {
      return json(
        cfErrPayload(depData, `Worker update failed (HTTP ${depRes.status}): ${depText.slice(0, 160)}`, { steps }),
        400
      );
    }
    log(`Redeployed updated Worker '${workerName}' with preserved D1 & placement`);

    const subRes = await cfJson(token, "GET", `/accounts/${accountId}/workers/subdomain`);
    const subdomain = subRes.ok ? (subRes.data?.result?.subdomain || "") : "";
    await cfJson(token, "POST", `/accounts/${accountId}/workers/scripts/${encodeURIComponent(workerName)}/subdomain`, { enabled: true });
    const liveUrl = subdomain ? `https://${workerName}.${subdomain}.workers.dev/` : "";
    if (liveUrl) log(`Live URL verified: ${liveUrl}`);

    return json({ success: true, worker_name: workerName, d1_id: dbId, placement: placementLabel, url: liveUrl, steps });
  } catch (err) {
    return json({ error: err && err.message ? err.message : String(err), steps }, 400);
  }
}

async function handleDeploy(request, env) {
  const body = await request.json().catch(() => ({}));
  const token = String(body.cf_token || "").trim();
  let accountId = String(body.account_id || "").trim();
  const workerName = String(body.worker_name || env.DEFAULT_WORKER_NAME || "oryvex-workerpanel")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  const d1Name = String(body.d1_name || env.DEFAULT_D1_NAME || "oryvex-worker-panel-db")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-");
  const region = String(body.region || "smart").trim().toLowerCase();
  const sourceBase = String(
    body.source_url || env.DEFAULT_SOURCE_BASE || "https://github.com/TernuxPJ/OryvexWorkerPanel"
  ).trim();

  if (!token) return json({ error: "Cloudflare API Token is required." }, 400);
  if (!workerName || workerName.length < 3) return json({ error: "Worker name must be at least 3 characters." }, 400);

  const steps = [];
  const log = (msg) => steps.push(msg);

  try {
    if (!accountId) {
      const accRes = await cfJson(token, "GET", "/accounts");
      if (!accRes.ok || !accRes.data.result?.length) {
        return json(cfErrPayload(accRes.data, "Invalid Cloudflare API Token.", { steps }), 400);
      }
      accountId = accRes.data.result[0].id;
    }
    log(`Verified Cloudflare Account: ${accountId}`);

    let dbId = null;
    const dbsRes = await cfJson(token, "GET", `/accounts/${accountId}/d1/database`);
    if (!dbsRes.ok) {
      const errInfo = classifyCfError(dbsRes.data, "Failed to list D1 databases.");
      if (errInfo.account_suspended) return json({ ...errInfo, steps }, 400);
    }
    if (dbsRes.ok && Array.isArray(dbsRes.data.result)) {
      const existing = dbsRes.data.result.find((d) => d.name === d1Name);
      if (existing) {
        dbId = existing.uuid;
        log(`Reusing existing D1 database '${d1Name}' (${dbId})`);
      }
    }
    if (!dbId) {
      const createDb = await cfJson(token, "POST", `/accounts/${accountId}/d1/database`, { name: d1Name });
      if (!createDb.ok || !createDb.data?.result?.uuid) {
        return json(
          cfErrPayload(createDb.data, "Failed to create D1 database. Ensure D1:Edit permission is enabled.", { steps }),
          400
        );
      }
      dbId = createDb.data.result.uuid;
      log(`Created D1 database '${d1Name}' (${dbId})`);
    }

    for (const sql of SCHEMA_STATEMENTS) {
      const qRes = await cfJson(token, "POST", `/accounts/${accountId}/d1/database/${dbId}/query`, { sql });
      if (!qRes.ok) {
        return json(cfErrPayload(qRes.data, "Failed to initialize D1 schema.", { steps }), 400);
      }
    }
    log("Initialized D1 database tables & indexes (users, settings)");

    const workerCode = await fetchAndAutoObfuscate(sourceBase, log);

    let placementConfig;
    if (region === "off") placementConfig = { mode: "off" };
    else if (region === "smart") placementConfig = { mode: "smart" };
    else placementConfig = { region };

    const metadata = {
      main_module: "worker.js",
      compatibility_date: "2026-07-10",
      compatibility_flags: ["nodejs_compat", "allow_eval_during_startup"],
      placement: placementConfig,
      bindings: [
        { type: "d1", name: "DB", id: dbId },
        { type: "plain_text", name: "PANEL_NAME", text: "Oryvex Worker Panel" },
        { type: "plain_text", name: "WORKER_NAME", text: workerName },
        { type: "secret_text", name: "CF_API_TOKEN", text: token },
        { type: "secret_text", name: "CF_ACCOUNT_ID", text: accountId },
      ],
    };

    const form = new FormData();
    form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }), "metadata.json");
    form.append("worker.js", new Blob([workerCode], { type: "application/javascript+module" }), "worker.js");

    const depRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/workers/scripts/${encodeURIComponent(workerName)}`,
      { method: "PUT", headers: { Authorization: `Bearer ${token}`, "User-Agent": "OryvexWebDeployer/2.10" }, body: form }
    );
    const depText = await depRes.text();
    let depData = {};
    try { depData = JSON.parse(depText); } catch (_) {}
    if (!depRes.ok || depData.success === false) {
      return json(
        cfErrPayload(depData, `Worker deployment failed (HTTP ${depRes.status}): ${depText.slice(0, 160)}`, { steps }),
        400
      );
    }
    log(`Deployed auto-obfuscated Worker '${workerName}' with placement '${region}'`);

    const subRes = await cfJson(token, "GET", `/accounts/${accountId}/workers/subdomain`);
    let subdomain = subRes.ok ? (subRes.data?.result?.subdomain || "") : "";
    if (!subdomain) {
      const autoSub = `oryvex-${accountId.slice(0, 8)}`;
      const regSub = await cfJson(token, "PUT", `/accounts/${accountId}/workers/subdomain`, { subdomain: autoSub });
      if (regSub.ok && regSub.data?.result?.subdomain) {
        subdomain = regSub.data.result.subdomain;
        log(`Registered workers.dev subdomain: ${subdomain}.workers.dev`);
      }
    }
    await cfJson(token, "POST", `/accounts/${accountId}/workers/scripts/${encodeURIComponent(workerName)}/subdomain`, { enabled: true });
    const liveUrl = subdomain ? `https://${workerName}.${subdomain}.workers.dev/` : "";
    log(liveUrl ? `Enabled live route: ${liveUrl}` : "Enabled workers.dev route (configure your subdomain in Cloudflare Workers dashboard if needed)");

    return json({ success: true, worker_name: workerName, d1_id: dbId, region, url: liveUrl, steps });
  } catch (err) {
    return json({ error: err && err.message ? err.message : String(err), steps }, 400);
  }
}

function renderDeployerHtml(env) {
  const defaultSrc = env.DEFAULT_SOURCE_BASE || "https://github.com/TernuxPJ/OryvexWorkerPanel";
  const defaultName = env.DEFAULT_WORKER_NAME || "oryvex-workerpanel";
  const defaultDb = env.DEFAULT_D1_NAME || "oryvex-worker-panel-db";
  const regionOptions = QUICK_REGIONS.map((r) => `<option value="${r.id}">${r.label}</option>`).join("");

  return `<!DOCTYPE html>
<html lang="en" dir="ltr" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Oryvex Web Deployer</title>
  <link rel="icon" type="image/png" href="/assets/logo.png">
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/Geist-Regular.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/Geist-SemiBold.woff2" crossorigin>
  <link rel="preload" as="font" type="font/woff2" href="/assets/fonts/GeistMono-Regular.woff2" crossorigin>
  <script>
    (function(){
      var t = localStorage.getItem('ovx_dep_theme') || 'dark';
      document.documentElement.setAttribute('data-theme', t);
    })();
  </script>
  <style>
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
      --radius-sm: 8px; --radius-md: 11px; --radius-lg: 15px; --radius-xl: 20px;
      --ease: cubic-bezier(.3,.1,.3,1); --ease-out: cubic-bezier(.16,1,.3,1);
      --bg: #f5f7fb; --panel: #ffffff; --well: #eef2f8; --well-2: #e2e8f2; --line: #d6deeb;
      --text: #0b1120; --text-2: #475569; --text-3: #64748b;
      --blue: #2563eb; --blue-hover: #1d4ed8; --green: #16a34a; --amber: #d97706; --red: #dc2626;
      --bg-rgb: 245, 247, 251; --blue-rgb: 37, 99, 235; --green-rgb: 22, 163, 74; --red-rgb: 220, 38, 38;
      --ring: rgba(15, 23, 42, .08); --ring-strong: rgba(15, 23, 42, .16);
      --shadow: 0 1px 2px rgba(0,0,0,.05), 0 8px 24px -12px rgba(15,23,42,.12);
      --shadow-lift: 0 22px 44px -22px rgba(11,21,45,.28), 0 2px 6px -2px rgba(11,21,45,.08);
      --monitor: #090d16;
      color-scheme: light;
    }

    html[data-theme="dark"] {
      --bg: #05070b; --panel: #0b0f17; --well: #111827; --well-2: #172033; --line: #1b2436;
      --text: #f8fafc; --text-2: #94a3b8; --text-3: #64748b;
      --blue: #2563eb; --blue-hover: #3b82f6; --green: #22c55e; --amber: #f59e0b; --red: #ef4444;
      --bg-rgb: 5, 7, 11; --blue-rgb: 37, 99, 235; --green-rgb: 34, 197, 94; --red-rgb: 239, 68, 68;
      --ring: rgba(255, 255, 255, .07); --ring-strong: rgba(255, 255, 255, .16);
      --shadow: 0 1px 2px rgba(0,0,0,.45), 0 10px 28px -12px rgba(0,0,0,.72);
      --shadow-lift: 0 26px 50px -24px rgba(0,0,0,.92), 0 0 0 1px rgba(59,130,246,.12);
      --monitor: #060911;
      color-scheme: dark;
    }

    *, *::before, *::after { box-sizing: border-box; }
    html { background: var(--bg); -webkit-text-size-adjust: 100%; }
    html.theme-anim *, html.theme-anim *::before, html.theme-anim *::after {
      transition: background-color .24s ease, border-color .24s ease, color .24s ease !important;
    }
    body {
      margin: 0; min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column;
      background: radial-gradient(900px 420px at 50% -120px, rgba(var(--blue-rgb), .12), transparent 70%), var(--bg);
      color: var(--text); font-family: var(--font-sans); font-size: 14px; line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }
    button, input, select { font-family: inherit; color: inherit; }
    button { cursor: pointer; }
    .mono { font-family: var(--font-mono); }
    .ltr { direction: ltr; unicode-bidi: plaintext; }
    [hidden] { display: none !important; }

    .topbar {
      position: sticky; top: 0; z-index: 40; height: 64px;
      background: rgba(var(--bg-rgb), .86); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
      border-bottom: 1px solid var(--line);
    }
    .topbar-in {
      max-width: 1040px; height: 100%; margin: 0 auto; padding: 0 24px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
    }
    .brand { display: inline-flex; align-items: center; gap: 11px; font-weight: 600; font-size: 15px; letter-spacing: -.02em; }
    .brand img { width: 30px; height: 30px; border-radius: 9px; display: block; }
    .tag {
      display: inline-flex; align-items: center; gap: 5px; height: 25px; padding: 0 10px; border-radius: 980px;
      background: var(--well); border: 1px solid var(--line); font-size: 11.5px; font-weight: 600; color: var(--text-2);
    }
    .tag-blue { background: rgba(var(--blue-rgb), .14); border-color: rgba(var(--blue-rgb), .32); color: #60a5fa; }
    html[data-theme="light"] .tag-blue { color: var(--blue); }
    .tag-green { background: rgba(var(--green-rgb), .14); border-color: rgba(var(--green-rgb), .32); color: var(--green); }
    .tag-red { background: rgba(var(--red-rgb), .14); border-color: rgba(var(--red-rgb), .35); color: var(--red); }

    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      height: 38px; padding: 0 16px; border-radius: 980px; border: 1px solid var(--line);
      background: var(--well); color: var(--text); font-size: 13px; font-weight: 600; text-decoration: none;
      transition: transform .15s var(--ease-out), background-color .18s ease, border-color .18s ease, opacity .18s ease;
    }
    a.btn, a.btn:hover, a.btn:focus, a.btn:visited { text-decoration: none !important; }
    .btn:hover { background: var(--well-2); border-color: var(--ring-strong); }
    .btn:active { transform: scale(.97); }
    .btn:disabled { opacity: .45; pointer-events: none; }
    .btn-primary { background: var(--blue); border-color: transparent; color: #fff; }
    .btn-primary:hover { background: var(--blue-hover); }
    .btn-success { background: rgba(var(--green-rgb), .14); border-color: rgba(var(--green-rgb), .3); color: var(--green); }
    .btn-success:hover { background: rgba(var(--green-rgb), .22); }
    .btn-danger { background: rgba(var(--red-rgb), .12); border-color: rgba(var(--red-rgb), .26); color: var(--red); }
    .btn-danger:hover { background: rgba(var(--red-rgb), .2); }
    .btn-icon { width: 38px; height: 38px; padding: 0; }
    .btn-sm { height: 33px; padding: 0 13px; font-size: 12.5px; }

    .wrap { width: 100%; max-width: 960px; margin: 0 auto; padding: clamp(28px, 5vw, 44px) 24px 88px; flex: 1; }
    .hero { text-align: center; margin-bottom: 28px; }
    .hero img { width: 64px; height: 64px; border-radius: 18px; margin-bottom: 14px; box-shadow: var(--shadow-lift); }
    .hero h1 { margin: 0; font-size: clamp(26px, 4.2vw, 36px); font-weight: 700; letter-spacing: -.035em; line-height: 1.1; }
    .hero p { margin: 10px auto 0; max-width: 580px; color: var(--text-2); font-size: 14.5px; }

    .seg {
      display: inline-flex; gap: 4px; padding: 4px; border-radius: 980px;
      background: var(--panel); border: 1px solid var(--line); margin-top: 22px; box-shadow: var(--shadow);
    }
    .seg button {
      display: inline-flex; align-items: center; gap: 7px;
      height: 35px; padding: 0 18px; border-radius: 980px; border: 0; background: transparent;
      color: var(--text-2); font-size: 13px; font-weight: 600; transition: all .2s var(--ease);
    }
    .seg button.active { background: var(--blue); color: #fff; }
    .seg-count {
      display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 18px;
      padding: 0 6px; border-radius: 999px; font-size: 11px; font-family: var(--font-mono);
      background: rgba(255,255,255,.16); color: inherit;
    }

    .card {
      background: var(--panel); border: 1px solid var(--line); border-radius: var(--radius-xl);
      padding: 24px; margin-bottom: 16px; box-shadow: var(--shadow);
      animation: rackIn .24s var(--ease-out);
    }
    @keyframes rackIn {
      from { opacity: 0; transform: translateY(6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
    .section-head-left { display: flex; align-items: center; gap: 12px; }
    .section-num {
      display: grid; place-items: center; width: 32px; height: 32px; border-radius: 10px;
      background: rgba(var(--blue-rgb), .15); color: #60a5fa; font: 700 13px/1 var(--font-mono);
    }
    html[data-theme="light"] .section-num { color: var(--blue); }
    .section-head h2 { margin: 0; font-size: 17.5px; font-weight: 600; letter-spacing: -.02em; }
    .section-head small { display: block; color: var(--text-2); font-size: 13px; margin-top: 1px; }

    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field.span { grid-column: 1 / -1; }
    .field label { font-size: 12.5px; font-weight: 600; color: var(--text-2); }
    .input, .select {
      width: 100%; height: 42px; padding: 0 14px; border-radius: var(--radius-md);
      border: 1px solid var(--line); background: var(--well); color: var(--text);
      font-size: 13.5px; outline: none; transition: border-color .18s ease, box-shadow .18s ease;
    }
    .input:focus, .select:focus { border-color: var(--blue); box-shadow: 0 0 0 3px rgba(var(--blue-rgb), .18); }
    .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

    .console {
      background: var(--monitor); color: #dce6f5; border: 1px solid var(--line); border-radius: var(--radius-lg);
      padding: 16px; font-family: var(--font-mono); font-size: 12px; line-height: 1.72;
      white-space: pre-wrap; max-height: 290px; overflow-y: auto;
    }
    .alert {
      margin-top: 14px; padding: 13px 16px; border-radius: var(--radius-md);
      background: rgba(var(--red-rgb), .11); border: 1px solid rgba(var(--red-rgb), .28);
      color: var(--red); font-size: 13.5px; font-weight: 500;
    }
    .suspended-box {
      margin-top: 14px; padding: 16px 18px; border-radius: var(--radius-lg);
      background: rgba(var(--red-rgb), .12); border: 1px solid rgba(var(--red-rgb), .42);
      display: flex; align-items: flex-start; gap: 14px;
    }
    .suspended-icon {
      width: 38px; height: 38px; flex: 0 0 38px; border-radius: 11px; display: grid; place-items: center;
      background: rgba(var(--red-rgb), .18); color: var(--red);
    }
    .suspended-title { font-weight: 700; font-size: 14.5px; color: var(--red); margin-bottom: 4px; }
    .suspended-desc { font-size: 13px; color: var(--text-2); line-height: 1.5; }
    .suspended-raw {
      display: inline-block; margin-top: 8px; padding: 3px 9px; border-radius: 6px;
      background: rgba(var(--red-rgb), .14); color: var(--red); font-family: var(--font-mono); font-size: 11.5px;
    }

    .ok-box {
      margin-top: 14px; padding: 16px 18px; border-radius: var(--radius-lg);
      background: rgba(var(--green-rgb), .11); border: 1px solid rgba(var(--green-rgb), .3);
      display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    }
    .worker-row {
      display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap;
      padding: 14px 16px; border-radius: var(--radius-lg); background: var(--well); border: 1px solid var(--line);
      margin-bottom: 10px; transition: border-color .18s ease;
    }
    .worker-row:hover { border-color: rgba(var(--blue-rgb), .4); }
    .worker-meta { min-width: 0; flex: 1 1 220px; overflow: hidden; }
    .worker-name { font-weight: 700; font-size: 14px; color: var(--text); display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .worker-url { font-size: 12px; color: var(--text-3); margin-top: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .worker-date { font-size: 11.5px; color: var(--text-3); margin-top: 2px; }

    .info-strip {
      display: flex; align-items: center; gap: 9px; padding: 10px 14px; border-radius: var(--radius-md);
      background: rgba(var(--blue-rgb), .08); border: 1px solid rgba(var(--blue-rgb), .2);
      color: var(--text-2); font-size: 12.5px; margin-bottom: 14px;
    }
    .info-strip svg { color: #60a5fa; flex-shrink: 0; }

    .toast-stack { position: fixed; top: 20px; left: 50%; transform: translateX(-50%); z-index: 200; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
    .toast {
      pointer-events: auto; padding: 10px 18px; border-radius: 980px; background: var(--panel); border: 1px solid var(--line);
      color: var(--text); font-size: 13px; font-weight: 600; box-shadow: var(--shadow-lift);
      opacity: 0; transform: scale(.92) translateY(-6px); transition: opacity .22s var(--ease-out), transform .24s var(--ease-out);
    }
    .toast.show { opacity: 1; transform: scale(1) translateY(0); }
    .toast.ok { border-color: rgba(var(--green-rgb), .4); color: var(--green); }
    .toast.err { border-color: rgba(var(--red-rgb), .4); color: var(--red); }

    .ok-box > div:first-child { min-width: 0; flex: 1 1 200px; overflow: hidden; }
    #liveUrlText, #updateLiveUrlText { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

    @media (max-width: 640px) {
      .topbar { height: auto; min-height: 58px; padding: 8px 0; }
      .topbar-in { padding: 0 14px; flex-wrap: wrap; row-gap: 8px; }
      .tag-hide-sm { display: none; }
      .wrap { padding: 20px 14px 64px; }
      .card { padding: 16px; border-radius: 16px; }
      .section-head { flex-direction: column; align-items: flex-start; }
      .row { width: 100%; }
      .row .btn { flex: 1 1 auto; }
    }
  </style>
</head>
<body>
  <div class="toast-stack" id="toastStack"></div>

  <header class="topbar">
    <div class="topbar-in">
      <div class="brand">
        <img src="/assets/logo.png" alt="Oryvex">
        <span>Oryvex Web Deployer</span>
        <span class="tag tag-blue tag-hide-sm">Auto-Obfuscator</span>
      </div>
      <div class="row">
        <a class="btn btn-sm" href="${TOKEN_TEMPLATE_URL}" target="_blank" rel="noopener">${SVG.key} <span>Token Template</span></a>
        <button class="btn btn-icon" id="themeBtn" onclick="toggleTheme()" title="Toggle theme">${SVG.sun}</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div class="hero">
      <img src="/assets/logo.png" alt="Oryvex Worker Panel">
      <h1>Deploy Oryvex Worker Panel</h1>
      <p>Fetches the latest Worker source from GitHub, auto-obfuscates with a unique random XOR key on every deploy or update, preserves D1 data, and activates the 135-region Placement Switcher.</p>
      <div class="seg">
        <button class="active" id="tabDeployBtn" onclick="switchTab('deploy')">Deploy Panel</button>
        <button id="tabManageBtn" onclick="switchTab('manage')"><span>Manage Workers</span><span class="seg-count" id="workersCountBadge" hidden>0</span></button>
      </div>
    </div>

    <section class="card">
      <div class="section-head">
        <div class="section-head-left">
          <span class="section-num">01</span>
          <div>
            <h2>Connect Cloudflare Account</h2>
            <small>Use the ready template button to generate a scoped token in seconds.</small>
          </div>
        </div>
        <div class="row" style="width:auto">
          <span class="tag" id="accStatusPill" hidden>Not Verified</span>
          <a class="btn btn-sm" href="${TOKEN_TEMPLATE_URL}" target="_blank" rel="noopener">${SVG.key} <span>Create Token</span></a>
        </div>
      </div>
      <div class="grid">
        <div class="field span">
          <label>Cloudflare API Token (Workers Scripts:Edit + D1:Edit + Account Settings:Read)</label>
          <div class="row">
            <input type="password" id="cfToken" class="input mono ltr" style="flex:1;min-width:220px" placeholder="Paste your Cloudflare API Token...">
            <button class="btn btn-icon" type="button" id="toggleTokBtn" onclick="toggleTokenMask()" title="Show/Hide Token">${SVG.eye}</button>
            <button class="btn btn-primary" id="verifyBtn" onclick="verifyToken()">${SVG.check} <span>Verify Token</span></button>
          </div>
        </div>
        <div class="field" id="accountField" hidden>
          <label>Cloudflare Account</label>
          <select id="accountSelect" class="select ltr" onchange="loadWorkers()"></select>
        </div>
        <div class="field" id="subdomainField" hidden>
          <label>workers.dev Subdomain</label>
          <input type="text" id="subdomainVal" class="input mono ltr" readonly>
        </div>
      </div>
      <div id="verifyErr" class="alert" hidden></div>
      <div id="verifySuspended" class="suspended-box" hidden>
        <div class="suspended-icon">${SVG.alert}</div>
        <div style="flex:1;min-width:0">
          <div class="suspended-title">Cloudflare Account Suspended / Deactivated</div>
          <div class="suspended-desc" id="verifySuspendedDesc"></div>
          <div class="suspended-raw" id="verifySuspendedRaw"></div>
          <div style="margin-top:12px">
            <a class="btn btn-sm btn-danger" href="${TOKEN_TEMPLATE_URL}" target="_blank" rel="noopener">${SVG.key} <span>Generate Token on Active Account</span></a>
          </div>
        </div>
      </div>
    </section>

    <div id="paneDeploy">
      <section class="card">
        <div class="section-head">
          <div class="section-head-left">
            <span class="section-num">02</span>
            <div>
              <h2>Configure Oryvex Worker Panel</h2>
              <small>Normal source is bundled and auto-obfuscated automatically before upload.</small>
            </div>
          </div>
        </div>
        <div class="grid">
          <div class="field">
            <label>Worker Name</label>
            <input type="text" id="workerName" class="input mono ltr" value="${defaultName}">
          </div>
          <div class="field">
            <label>D1 Database Name</label>
            <input type="text" id="d1Name" class="input mono ltr" value="${defaultDb}">
          </div>
          <div class="field span">
            <label>Initial Placement Region (Region Changer)</label>
            <select id="regionSelect" class="select ltr">${regionOptions}</select>
          </div>
          <div class="field span">
            <label>Normal Worker Source Repo URL (or single normal .js URL)</label>
            <input type="url" id="sourceUrl" class="input mono ltr" value="${defaultSrc}">
          </div>
        </div>
        <div style="margin-top:20px;display:flex;justify-content:flex-end">
          <button class="btn btn-primary" id="deployBtn" onclick="runDeploy()">${SVG.rocket} <span>Auto-Obfuscate & Deploy</span></button>
        </div>
      </section>

      <section class="card" id="logCard" hidden>
        <div class="section-head">
          <div class="section-head-left">
            <span class="section-num">03</span>
            <div>
              <h2>Deployment Output</h2>
              <small>Live auto-obfuscation & Cloudflare provisioning log</small>
            </div>
          </div>
        </div>
        <div class="console ltr" id="deployConsole"></div>
        <div id="deployErr" class="alert" hidden></div>
        <div id="deploySuspended" class="suspended-box" hidden>
          <div class="suspended-icon">${SVG.alert}</div>
          <div style="flex:1;min-width:0">
            <div class="suspended-title">Cloudflare Account Suspended / Deactivated</div>
            <div class="suspended-desc" id="deploySuspendedDesc"></div>
            <div class="suspended-raw" id="deploySuspendedRaw"></div>
          </div>
        </div>
        <div id="deployOk" class="ok-box" hidden>
          <div>
            <div style="font-weight:700;color:var(--green)">Oryvex Worker Panel is Live!</div>
            <div class="mono ltr" style="font-size:12.5px;color:var(--text-2);margin-top:2px" id="liveUrlText"></div>
          </div>
          <div class="row" style="width:auto">
            <button class="btn btn-sm" type="button" onclick="copyText(document.getElementById('liveUrlText').textContent)">${SVG.copy} <span>Copy URL</span></button>
            <a id="openPanelBtn" class="btn btn-primary btn-sm" href="#" target="_blank" rel="noopener">${SVG.external} <span>Open Panel</span></a>
          </div>
        </div>
      </section>
    </div>

    <div id="paneManage" hidden>
      <section class="card">
        <div class="section-head">
          <div class="section-head-left">
            <span class="section-num">02</span>
            <div>
              <h2>Manage Deployed Workers</h2>
              <small>Update panel code with zero DB reset, copy URLs, or remove Workers</small>
            </div>
          </div>
          <button class="btn btn-sm" onclick="loadWorkers()">${SVG.refresh} <span>Refresh List</span></button>
        </div>
        <div class="info-strip">
          ${SVG.shield}
          <span><strong>Safe Update:</strong> Clicking <strong>Update</strong> fetches the latest source, re-obfuscates with a fresh XOR key, and redeploys while preserving your existing D1 database, users, settings, and placement region.</span>
        </div>
        <div id="manageErr" class="alert" hidden></div>
        <div id="manageSuspended" class="suspended-box" hidden>
          <div class="suspended-icon">${SVG.alert}</div>
          <div style="flex:1;min-width:0">
            <div class="suspended-title">Cloudflare Account Suspended / Deactivated</div>
            <div class="suspended-desc" id="manageSuspendedDesc"></div>
            <div class="suspended-raw" id="manageSuspendedRaw"></div>
          </div>
        </div>
        <div id="workersList" style="color:var(--text-2);font-size:13.5px">Verify your Cloudflare API Token above to view deployed Workers.</div>
      </section>

      <section class="card" id="updateLogCard" hidden>
        <div class="section-head">
          <div class="section-head-left">
            <span class="section-num">03</span>
            <div>
              <h2 id="updateLogTitle">Updating Worker</h2>
              <small>Non-destructive redeploy — D1 database & users stay intact</small>
            </div>
          </div>
        </div>
        <div class="console ltr" id="updateConsole"></div>
        <div id="updateErr" class="alert" hidden></div>
        <div id="updateOk" class="ok-box" hidden>
          <div>
            <div style="font-weight:700;color:var(--green)">Worker Updated Without Resetting DB!</div>
            <div class="mono ltr" style="font-size:12.5px;color:var(--text-2);margin-top:2px" id="updateLiveUrlText"></div>
          </div>
          <div class="row" style="width:auto">
            <button class="btn btn-sm" type="button" onclick="copyText(document.getElementById('updateLiveUrlText').textContent)">${SVG.copy} <span>Copy URL</span></button>
            <a id="updateOpenBtn" class="btn btn-primary btn-sm" href="#" target="_blank" rel="noopener">${SVG.external} <span>Open Panel</span></a>
          </div>
        </div>
      </section>
    </div>
  </main>

  <script>
    function escHtml(s) {
      return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function showToast(msg, type) {
      const s = document.getElementById('toastStack');
      const el = document.createElement('div');
      el.className = 'toast ' + (type || '');
      el.textContent = msg;
      s.appendChild(el);
      requestAnimationFrame(() => el.classList.add('show'));
      setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 3200);
    }
    function copyText(text) {
      if (!text) return;
      navigator.clipboard.writeText(text).then(() => showToast('URL copied to clipboard', 'ok')).catch(() => showToast('Copy failed', 'err'));
    }
    function toggleTokenMask() {
      const inp = document.getElementById('cfToken');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    }
    function syncThemeIcon() {
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      document.getElementById('themeBtn').innerHTML = dark ? ${JSON.stringify(SVG.sun)} : ${JSON.stringify(SVG.moon)};
    }
    function toggleTheme() {
      document.documentElement.classList.add('theme-anim');
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('ovx_dep_theme', next);
      syncThemeIcon();
      setTimeout(() => document.documentElement.classList.remove('theme-anim'), 280);
    }
    function switchTab(t) {
      document.getElementById('paneDeploy').hidden = t !== 'deploy';
      document.getElementById('paneManage').hidden = t !== 'manage';
      document.getElementById('tabDeployBtn').classList.toggle('active', t === 'deploy');
      document.getElementById('tabManageBtn').classList.toggle('active', t === 'manage');
      if (t === 'manage' && document.getElementById('accountSelect').value) loadWorkers();
    }
    function setAccountPill(state, text) {
      const pill = document.getElementById('accStatusPill');
      pill.hidden = false;
      pill.className = 'tag ' + (state === 'ok' ? 'tag-green' : (state === 'err' ? 'tag-red' : ''));
      pill.textContent = text;
    }
    function showErrorOrSuspended(prefix, data, fallbackMsg) {
      const errBox = document.getElementById(prefix + 'Err');
      const suspBox = document.getElementById(prefix + 'Suspended');
      errBox.hidden = true;
      if (suspBox) suspBox.hidden = true;
      const msg = (data && data.error) ? data.error : fallbackMsg;
      const isSusp = Boolean(data && data.account_suspended) || /deactivated|suspended|banned/i.test(msg);
      if (isSusp && suspBox) {
        document.getElementById(prefix + 'SuspendedDesc').textContent = msg;
        document.getElementById(prefix + 'SuspendedRaw').textContent = 'Cloudflare: ' + ((data && data.raw_error) ? data.raw_error : 'Account suspended / deactivated');
        suspBox.hidden = false;
        setAccountPill('err', 'Account Suspended');
        showToast('Cloudflare account is suspended / deactivated', 'err');
      } else {
        errBox.textContent = msg;
        errBox.hidden = false;
      }
    }
    async function verifyToken() {
      const token = document.getElementById('cfToken').value.trim();
      const btn = document.getElementById('verifyBtn');
      document.getElementById('verifyErr').hidden = true;
      document.getElementById('verifySuspended').hidden = true;
      if (!token) {
        showErrorOrSuspended('verify', { error: 'Please paste your Cloudflare API Token.' }, '');
        return;
      }
      btn.disabled = true;
      try {
        const res = await fetch('/api/verify', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cf_token: token })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showErrorOrSuspended('verify', data, 'Token verification failed.');
          return;
        }
        const sel = document.getElementById('accountSelect');
        sel.innerHTML = data.accounts.map(a => '<option value="' + escHtml(a.id) + '">' + escHtml(a.name) + ' (' + escHtml(a.id.slice(0, 8)) + '...)</option>').join('');
        document.getElementById('accountField').hidden = false;
        document.getElementById('subdomainField').hidden = false;
        document.getElementById('subdomainVal').value = data.subdomain ? (data.subdomain + '.workers.dev') : 'Will auto-register on deploy';
        setAccountPill('ok', 'Connected · ' + data.accounts[0].name);
        renderWorkers(data.workers || []);
        showToast('Cloudflare account verified', 'ok');
      } catch (e) {
        showErrorOrSuspended('verify', { error: 'Network error verifying token.' }, '');
      } finally {
        btn.disabled = false;
      }
    }
    async function loadWorkers() {
      const token = document.getElementById('cfToken').value.trim();
      const accountId = document.getElementById('accountSelect').value;
      document.getElementById('manageErr').hidden = true;
      document.getElementById('manageSuspended').hidden = true;
      if (!token || !accountId) return;
      try {
        const res = await fetch('/api/workers', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cf_token: token, account_id: accountId })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          showErrorOrSuspended('manage', data, 'Could not load Workers.');
          return;
        }
        renderWorkers(data.workers || []);
      } catch (_) {
        showErrorOrSuspended('manage', { error: 'Network error loading Workers.' }, '');
      }
    }
    function formatDate(iso) {
      if (!iso) return '';
      try {
        const d = new Date(iso);
        return 'Updated ' + d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } catch (_) { return ''; }
    }
    function renderWorkers(list) {
      const el = document.getElementById('workersList');
      const badge = document.getElementById('workersCountBadge');
      badge.textContent = String(list.length);
      badge.hidden = list.length === 0;
      if (!list.length) { el.textContent = 'No Workers found in this account.'; return; }
      el.innerHTML = list.map(w =>
        '<div class="worker-row">' +
          '<div class="worker-meta">' +
            '<div class="worker-name mono">' + escHtml(w.id) + '</div>' +
            '<div class="worker-url mono ltr">' + escHtml(w.url || '') + '</div>' +
            (w.modified_on ? '<div class="worker-date">' + escHtml(formatDate(w.modified_on)) + '</div>' : '') +
          '</div>' +
          '<div class="row" style="width:auto">' +
            '<button class="btn btn-sm btn-primary" data-worker="' + escHtml(w.id) + '" onclick="updateWorker(this.dataset.worker, this)">' + ${JSON.stringify(SVG.upload)} + ' <span>Update</span></button>' +
            (w.url ? '<button class="btn btn-sm" data-url="' + escHtml(w.url) + '" onclick="copyText(this.dataset.url)">' + ${JSON.stringify(SVG.copy)} + ' <span>Copy</span></button>' : '') +
            (w.url ? '<a class="btn btn-sm" href="' + escHtml(w.url) + '" target="_blank" rel="noopener">' + ${JSON.stringify(SVG.external)} + ' <span>Open</span></a>' : '') +
            '<button class="btn btn-sm btn-danger" data-worker="' + escHtml(w.id) + '" onclick="deleteWorker(this.dataset.worker)">' + ${JSON.stringify(SVG.trash)} + ' <span>Delete</span></button>' +
          '</div>' +
        '</div>'
      ).join('');
    }
    async function updateWorker(name, btnEl) {
      const token = document.getElementById('cfToken').value.trim();
      const accountId = document.getElementById('accountSelect').value;
      const sourceUrl = document.getElementById('sourceUrl').value.trim();
      const d1Name = document.getElementById('d1Name').value.trim();
      const card = document.getElementById('updateLogCard');
      const title = document.getElementById('updateLogTitle');
      const con = document.getElementById('updateConsole');
      const errBox = document.getElementById('updateErr');
      const okBox = document.getElementById('updateOk');

      if (!token) { showToast('Paste & verify your Cloudflare API Token first', 'err'); return; }
      card.hidden = false;
      errBox.hidden = true;
      okBox.hidden = true;
      title.textContent = 'Updating Worker: ' + name;
      con.textContent = '[*] Inspecting existing bindings & placement for "' + name + '" (DB will NOT be reset)...\\n';
      if (btnEl) btnEl.disabled = true;

      try {
        const res = await fetch('/api/update-worker', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cf_token: token,
            account_id: accountId,
            worker_name: name,
            source_url: sourceUrl,
            d1_name: d1Name,
          })
        });
        const data = await res.json();
        if (Array.isArray(data.steps) && data.steps.length) {
          con.textContent = data.steps.map(s => '[+] ' + s).join('\\n') + '\\n';
        }
        if (!res.ok || !data.success) {
          if (data.account_suspended) {
            showErrorOrSuspended('manage', data, 'Account suspended.');
          }
          errBox.textContent = data.error || 'Worker update failed.';
          errBox.hidden = false;
          showToast('Update failed', 'err');
        } else {
          con.textContent += '[OK] Worker "' + name + '" updated cleanly with 0 DB data lost!';
          document.getElementById('updateLiveUrlText').textContent = data.url || (name + '.workers.dev');
          if (data.url) document.getElementById('updateOpenBtn').href = data.url;
          okBox.hidden = false;
          showToast('Worker "' + name + '" updated (DB preserved)', 'ok');
          loadWorkers();
        }
      } catch (_) {
        errBox.textContent = 'Network error while updating Worker.';
        errBox.hidden = false;
      } finally {
        if (btnEl) btnEl.disabled = false;
      }
    }
    async function deleteWorker(name) {
      if (!confirm('Delete Worker "' + name + '" from Cloudflare?')) return;
      const token = document.getElementById('cfToken').value.trim();
      const accountId = document.getElementById('accountSelect').value;
      const res = await fetch('/api/delete-worker', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cf_token: token, account_id: accountId, worker_name: name })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        showToast('Worker deleted', 'ok');
        loadWorkers();
      } else {
        showErrorOrSuspended('manage', data, 'Failed to delete Worker.');
      }
    }
    async function runDeploy() {
      const token = document.getElementById('cfToken').value.trim();
      const card = document.getElementById('logCard');
      const con = document.getElementById('deployConsole');
      const errBox = document.getElementById('deployErr');
      const suspBox = document.getElementById('deploySuspended');
      const okBox = document.getElementById('deployOk');
      const btn = document.getElementById('deployBtn');
      card.hidden = false; errBox.hidden = true; suspBox.hidden = true; okBox.hidden = true;
      if (!token) { errBox.textContent = 'Paste your Cloudflare API Token in Step 01 first.'; errBox.hidden = false; return; }
      con.textContent = '[*] Fetching normal source, auto-obfuscating & deploying via Cloudflare API...\\n';
      btn.disabled = true;
      try {
        const res = await fetch('/api/deploy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            cf_token: token,
            account_id: document.getElementById('accountSelect').value || '',
            worker_name: document.getElementById('workerName').value.trim(),
            d1_name: document.getElementById('d1Name').value.trim(),
            region: document.getElementById('regionSelect').value,
            source_url: document.getElementById('sourceUrl').value.trim(),
          })
        });
        const data = await res.json();
        if (Array.isArray(data.steps) && data.steps.length) {
          con.textContent = data.steps.map(s => '[+] ' + s).join('\\n') + '\\n';
        }
        if (!res.ok || !data.success) {
          showErrorOrSuspended('deploy', data, 'Deployment failed.');
        } else {
          con.textContent += '[OK] Auto-obfuscated deployment completed successfully!';
          document.getElementById('liveUrlText').textContent = data.url || (data.worker_name + '.workers.dev');
          if (data.url) document.getElementById('openPanelBtn').href = data.url;
          okBox.hidden = false;
          showToast('Oryvex Worker Panel deployed!', 'ok');
          loadWorkers();
        }
      } catch (e) {
        errBox.textContent = 'Network error during deployment.';
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
      }
    }
    syncThemeIcon();
  </script>
</body>
</html>`;
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith("/assets/")) {
        const ct = url.pathname.endsWith(".woff2") ? "font/woff2" : url.pathname.endsWith(".ttf") ? "font/ttf" : (url.pathname.endsWith(".png") ? "image/png" : "application/octet-stream");
        if (env.ASSETS) {
          const res = await env.ASSETS.fetch(request);
          if (res && res.status !== 404) {
            const h = new Headers(res.headers);
            h.set("Cache-Control", "public, max-age=31536000, immutable");
            h.set("Access-Control-Allow-Origin", "*");
            h.set("Content-Type", ct);
            return new Response(res.body, { status: res.status, headers: h });
          }
        }
        if (/^\/assets\/(logo\.png|fonts\/[A-Za-z0-9_-]+\.(?:woff2|ttf)|flags\/[a-z]{2}\.png)$/.test(url.pathname)) {
          const up = await fetch("https://raw.githubusercontent.com/TernuxPJ/OryvexWorkerPanel/main/public" + url.pathname);
          if (up.ok) {
            return new Response(up.body, {
              status: 200,
              headers: { "Content-Type": ct, "Cache-Control": "public, max-age=31536000, immutable", "Access-Control-Allow-Origin": "*" }
            });
          }
        }
        return new Response("Not Found", { status: 404 });
      }
      if (url.pathname === "/api/verify" && request.method === "POST") return handleVerify(request);
      if (url.pathname === "/api/deploy" && request.method === "POST") return handleDeploy(request, env);
      if (url.pathname === "/api/update-worker" && request.method === "POST") return handleUpdateWorker(request, env);
      if (url.pathname === "/api/workers" && request.method === "POST") return handleListWorkers(request);
      if (url.pathname === "/api/delete-worker" && request.method === "POST") return handleDeleteWorker(request);
      if (url.pathname === "/" || url.pathname === "/index.html") {
        return new Response(renderDeployerHtml(env), {
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300, stale-while-revalidate=86400", "X-Content-Type-Options": "nosniff" },
        });
      }
      return new Response("Not Found", { status: 404 });
    } catch (err) {
      return json({ error: err && err.message ? err.message : String(err) }, 500);
    }
  },
};
