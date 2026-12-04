-- Oryvex Worker Panel D1 Schema (Direct Configs + Region Changer, Zero Proxies)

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
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_uuid ON users(uuid);
CREATE INDEX IF NOT EXISTS idx_users_trojan_hash ON users(trojan_hash);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
