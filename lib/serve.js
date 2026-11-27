"use strict";
/* منطق تقديم ملفات مجلد web عبر البروتوكول app:// (منفصل ليسهل اختباره بدون Electron) */
const path = require("path");

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf"
};
const mimeFor = f => MIME[path.extname(f).toLowerCase()] || "application/octet-stream";

/* يحوّل عنوان app://exam/مسار إلى مسار ملف داخل root، أو null إن حاول الخروج منه */
function resolveWebPath(root, url) {
  let p;
  try { p = decodeURIComponent(new URL(url).pathname); } catch (e) { return null; }
  if (p === "/" || p === "") p = "/index.html";
  const file = path.normalize(path.join(root, p));
  const rel = path.relative(root, file);
  if (!rel || rel.startsWith("..") || path.isAbsolute(rel)) return null;
  return file;
}
module.exports = { resolveWebPath, mimeFor };
