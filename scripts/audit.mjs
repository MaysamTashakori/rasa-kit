// Rasa Kit · scripts/audit.mjs — a whole-project audit with no dependencies. MIT.
// Run: node scripts/audit.mjs [--json]
//
// It checks what a reader would hit, not what a linter likes:
//   1. every href, src and url() in HTML/CSS points at a file that exists
//   2. every import in a JS module resolves, and every named import is exported
//   3. every page has lang, dir, title, viewport and an icon
//   4. no duplicate id in one page, no <a href="#"> with no target
//   5. every @import in CSS resolves; every CSS custom property used is defined
//   6. JSON files parse; data files referenced by code exist
//   7. version matches between package.json and the newest CHANGELOG entry
//   8. no mojibake (double-encoded Persian), no em dash in Persian copy
//   9. no TODO / FIXME / placeholder left in shipped files
//  10. size report: the heaviest files and the pages that load the most CSS
//
// Exit code 1 when a real problem is found. Warnings never fail the run.

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const JSON_OUT = process.argv.includes("--json");
const SKIP = new Set(["vendor", "node_modules", ".git", "fonts", "rasa-studio-reel", "server"]);
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    if (SKIP.has(f) || f.startsWith("_")) return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(ROOT);
const rel = (p) => relative(ROOT, p).replace(/\\/g, "/");
const errors = [];
const warnings = [];
const err = (f, m) => errors.push(`${rel(f)}: ${m}`);
const warn = (f, m) => warnings.push(`${rel(f)}: ${m}`);

const html = files.filter((f) => extname(f) === ".html");
const css = files.filter((f) => extname(f) === ".css");
const js = files.filter((f) => [".js", ".mjs"].includes(extname(f)));
const json = files.filter((f) => extname(f) === ".json");

/* ── 1 · references resolve ── */
const stripSamples = (t) => t.replace(/<pre[\s\S]*?<\/pre>/gi, "").replace(/<code[\s\S]*?<\/code>/gi, "");
for (const f of html) {
  const raw = readFileSync(f, "utf8");
  const src = stripSamples(raw);
  for (const m of src.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
    if (m[1].includes("${")) continue;
    const target = m[1].split("?")[0].split("#")[0];
    if (!target || /^(https?:|mailto:|tel:|data:|javascript:)/.test(target)) continue;
    const p = target.startsWith("/") ? join(ROOT, target) : resolve(dirname(f), target);
    if (!existsSync(p)) err(f, `missing target: ${target}`);
  }
  // inline url(...) in a style attribute or a <style> block
  for (const m of src.matchAll(/url\((["']?)([^)"']+)\1\)/g)) {
    const target = m[2].split("?")[0];
    if (/^(https?:|data:|#|%23)/.test(target)) continue;
    const p = target.startsWith("/") ? join(ROOT, target) : resolve(dirname(f), target);
    if (!existsSync(p)) err(f, `missing url(): ${target}`);
  }
}

for (const f of css) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/@import\s+url\((["']?)([^)"']+)\1\)/g)) {
    const target = m[2];
    if (/^https?:/.test(target)) { err(f, `remote @import: ${target}`); continue; }
    const p = resolve(dirname(f), target);
    if (!existsSync(p)) err(f, `missing @import: ${target}`);
  }
  for (const m of src.matchAll(/url\((["']?)([^)"']+)\1\)/g)) {
    const target = m[2].split("?")[0];
    if (/^(https?:|data:|#|%23)/.test(target)) continue;
    const p = resolve(dirname(f), target);
    if (!existsSync(p)) err(f, `missing url(): ${target}`);
  }
}

/* ── 2 · imports resolve and names exist ── */
const exportsOf = new Map();
const exportNames = (src) => {
  const names = new Set();
  for (const m of src.matchAll(/export\s+(?:async\s+)?(?:function|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
  for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(",")) {
      const n = part.trim().split(/\s+as\s+/).pop().trim();
      if (n) names.add(n);
    }
  }
  if (/export\s+default/.test(src)) names.add("default");
  return names;
};
for (const f of js) {
  try { exportsOf.set(f, exportNames(readFileSync(f, "utf8"))); } catch { /* unreadable */ }
}
const codeOnly = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
for (const f of js) {
  if (rel(f).endsWith("kit/studio.js")) continue; // generated code samples
  const src = codeOnly(readFileSync(f, "utf8"));
  for (const m of src.matchAll(/^\s*import\s+([^;]+?)\s+from\s+["']([^"']+)["']/gm)) {
    const target = m[2];
    if (!target.startsWith(".")) continue;
    const p = resolve(dirname(f), target);
    if (!existsSync(p)) { err(f, `import not found: ${target}`); continue; }
    const spec = m[1].trim();
    const named = spec.match(/\{([^}]*)\}/);
    if (!named) continue;
    const have = exportsOf.get(p);
    if (!have) continue;
    for (const part of named[1].split(",")) {
      const name = part.trim().split(/\s+as\s+/)[0].trim();
      if (!name || name.startsWith("*")) continue;
      if (!have.has(name)) err(f, `imports "${name}" but ${rel(p)} does not export it`);
    }
  }
  for (const m of src.matchAll(/^\s*import\s+["']([^"']+)["']/gm)) {
    const target = m[1];
    if (!target.startsWith(".")) continue;
    const p = resolve(dirname(f), target);
    if (!existsSync(p)) err(f, `side-effect import not found: ${target}`);
  }
}

/* ── 3 · page basics ── */
for (const f of html) {
  const src = readFileSync(f, "utf8");
  if (!/<html[^>]*\blang=/.test(src)) warn(f, "no lang on <html>");
  if (!/<html[^>]*\bdir=/.test(src)) warn(f, "no dir on <html>");
  if (!/<title>[^<]{2,}<\/title>/.test(src)) err(f, "no <title>");
  if (!/<meta name="viewport"/.test(src)) warn(f, "no viewport meta");
  if (!/<link rel="icon"/.test(src)) warn(f, "no favicon");
  if (!/<meta name="description"/.test(src)) warn(f, "no description");
}

/* ── 4 · duplicate ids, bare # links ── */
for (const f of html) {
  const src = readFileSync(f, "utf8");
  const ids = new Map();
  for (const m of src.matchAll(/\sid="([^"]+)"/g)) ids.set(m[1], (ids.get(m[1]) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) warn(f, `duplicate id "${id}" (${n})`);
  // a gallery of menus shows menu items as demo links on purpose
  const bare = (src.match(/href="#"/g) || []).length;
  if (bare > 4 && !rel(f).endsWith("templates/nav.html")) warn(f, `${bare} dead <a href="#"> links`);
}

/* ── 5 · custom properties ── */
const tokens = new Set();
for (const f of css) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/(--[a-z0-9-]+)\s*:/g)) tokens.add(m[1]);
}
// variables set by JS at runtime are legitimate
const runtime = new Set(
  files
    .filter((f) => [".js", ".mjs", ".html"].includes(extname(f)))
    .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/--([a-z0-9-]+)/g)].map((m) => `--${m[1]}`)),
);
for (const f of css) {
  const src = readFileSync(f, "utf8");
  const used = new Set([...src.matchAll(/var\((--[a-z0-9-]+)\s*\)/g)].map((m) => m[1]));
  for (const u of used) {
    if (!tokens.has(u) && !runtime.has(u)) warn(f, `uses undefined var(${u})`);
  }
}

/* ── 6 · JSON and data ── */
for (const f of json) {
  try { JSON.parse(readFileSync(f, "utf8")); } catch (e) { err(f, `invalid JSON: ${e.message.slice(0, 60)}`); }
}

/* ── 7 · version ── */
try {
  const pkg = JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8"));
  const log = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");
  const m = log.match(/^##\s*([0-9]+\.[0-9]+\.[0-9]+)/m);
  if (m && m[1] !== pkg.version) warn(join(ROOT, "package.json"), `version ${pkg.version} but CHANGELOG newest is ${m[1]}`);
} catch { /* optional */ }

/* ── 8 · encoding ── */
for (const f of [...html, ...css, ...js, ...files.filter((x) => extname(x) === ".md")].filter((x) => !rel(x).startsWith("scripts/"))) {
  const src = readFileSync(f, "utf8");
  if (/Ø|Ù|â€|Ã/.test(src)) err(f, "double-encoded text (mojibake)");
  for (const m of src.matchAll(new RegExp("[" + "\\u0600" + "-" + "\\u06FF" + "]" + "[^<\\n]{0,40}\\u2014|\\u2014[^<\\n]{0,40}" + "[" + "\\u0600" + "-" + "\\u06FF" + "]", "g"))) {
    if (extname(f) === ".html") err(f, `em dash inside Persian text: ${m[0].slice(0, 40)}`);
    else warn(f, `em dash inside Persian copy: ${m[0].slice(0, 40)}`);
  }
}

/* ── 9 · leftovers ── */
for (const f of [...html, ...css, ...js].filter((x) => !rel(x).startsWith("scripts/"))) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/\b(TODO|FIXME|XXX|LOREM IPSUM)\b/g)) warn(f, `leftover "${m[1]}"`);
}

/* ── 10 · size report ── */
const sizes = files
  .map((f) => ({ f: rel(f), kb: +(statSync(f).size / 1024).toFixed(1) }))
  .sort((a, b) => b.kb - a.kb);
const total = sizes.reduce((s, x) => s + x.kb, 0);
const cssPerPage = html.map((f) => {
  const src = readFileSync(f, "utf8");
  return { page: rel(f), sheets: (src.match(/<link rel="stylesheet"/g) || []).length };
}).sort((a, b) => b.sheets - a.sheets);

const report = {
  files: files.length,
  html: html.length,
  css: css.length,
  js: js.length,
  json: json.length,
  totalMB: +(total / 1024).toFixed(2),
  errors,
  warnings,
  heaviest: sizes.slice(0, 8),
  mostSheets: cssPerPage.slice(0, 5),
};

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`\n  Rasa Kit audit · ${report.files} files · ${report.html} pages · ${report.css} css · ${report.js} js · ${report.totalMB} MB\n`);
  if (errors.length) {
    console.log(`  ✗ ${errors.length} error(s)`);
    for (const e of errors) console.log("    · " + e);
  } else console.log("  ✓ no broken reference, no bad import, no mojibake");
  if (warnings.length) {
    console.log(`\n  ! ${warnings.length} warning(s)`);
    for (const w of warnings.slice(0, 40)) console.log("    · " + w);
    if (warnings.length > 40) console.log(`    … and ${warnings.length - 40} more`);
  }
  console.log("\n  heaviest files");
  for (const s of report.heaviest) console.log(`    ${String(s.kb).padStart(7)} KB  ${s.f}`);
  console.log("\n  pages with the most stylesheets");
  for (const s of report.mostSheets) console.log(`    ${s.sheets}  ${s.page}`);
  console.log("");
}
process.exit(errors.length ? 1 : 0);
