// ============================================================================
// Oryvex Worker Panel — Bundle & ZEUS-Style Startup Obfuscator
// Bundles src/{db,placement,tunnel,ui,index}.js into dist/worker.js and wraps
// it in a Base64 + TextDecoder + Function("connect", ...) loader compatible
// with Cloudflare Workers (`allow_eval_during_startup`) to prevent Error 1101.
// ============================================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = process.cwd();
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");
fs.mkdirSync(DIST, { recursive: true });

function readStripped(filename) {
  let code = fs.readFileSync(path.join(SRC, filename), "utf8");
  // Remove local relative imports & cloudflare:sockets import (injected into Function scope)
  code = code.replace(/^\s*import\s+[\s\S]*?from\s+["'](?:\.\/[^"']+|cloudflare:sockets)["'];?\s*$/gm, "");
  // Convert named exports to plain declarations
  code = code.replace(/^export\s+(async\s+function|function|const|let|var|class)\s+/gm, "$1 ");
  // Convert default export to __ORYVEX_WORKER_EXPORT__
  code = code.replace(/^export\s+default\s+\{/m, "const __ORYVEX_WORKER_EXPORT__ = {");
  return code.trim();
}

const modules = ["clean-ips.js", "db.js", "placement.js", "tunnel.js", "ui.js", "index.js"];
const bundledBody = [
  '"use strict";',
  ...modules.map((m) => `// --- ${m} ---\n${readStripped(m)}`),
  "return __ORYVEX_WORKER_EXPORT__;",
].join("\n\n");

// Write un-obfuscated bundle for local debugging/verification
fs.writeFileSync(path.join(DIST, "worker.raw.js"), bundledBody, "utf8");

// XOR + Base64 encode payload with random per-build key so every deploy has a unique signature
const xorKey = (crypto.randomBytes(1)[0] % 200) + 23;
const utf8 = Buffer.from(bundledBody, "utf8");
const xored = Buffer.allocUnsafe(utf8.length);
for (let i = 0; i < utf8.length; i++) {
  xored[i] = utf8[i] ^ xorKey;
}
const b64 = xored.toString("base64");
const id = crypto.randomBytes(3).toString("hex");

const obfWorker =
  `import { connect } from "cloudflare:sockets";\n` +
  `const _b_${id} = atob("${b64}");\n` +
  `const _u_${id} = new Uint8Array(_b_${id}.length);\n` +
  `for (let _i = 0; _i < _b_${id}.length; _i++) _u_${id}[_i] = _b_${id}.charCodeAt(_i) ^ ${xorKey};\n` +
  `const _s_${id} = new TextDecoder("utf-8").decode(_u_${id});\n` +
  `const _w_${id} = new Function("connect", _s_${id})(connect);\n` +
  `export default _w_${id};\n`;

const outFile = path.join(DIST, "worker.js");
fs.writeFileSync(outFile, obfWorker, "utf8");
console.log(`[build-obf] Built & obfuscated ${outFile} (${obfWorker.length.toLocaleString()} bytes, xorKey=${xorKey})`);
