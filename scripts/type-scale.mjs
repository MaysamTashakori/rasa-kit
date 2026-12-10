// Rasa Kit · scripts/type-scale.mjs — raise every sub-12.5px size onto the readable ladder. MIT.
// Why: Persian (Vazirmatn) loses legibility under ~12.5px; the kit had 500+ declarations
// at 6.5–12px. This tool rewrites `font-size:<n>px` in kit/*.css and every page's <style>
// with a map that is a fixed point (running it twice changes nothing):
//
//    ≤ 10.5px → 11px   (glyphs inside 15–20px badges; the smallest a letter may ever be)
//    < 12.5px → 13px   (every readable label, meta and table cell)
//
// Usage: node scripts/type-scale.mjs           (writes)
//        node scripts/type-scale.mjs --check   (report only, exit 1 if anything is below 11)
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP = new Set(["vendor", "node_modules", ".git", "fonts", "rasa-studio-reel"]);
const FLOOR = 11;

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  if (SKIP.has(f) || f.startsWith("_")) return [];
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const map = (v) => (v >= 12.5 ? null : v <= 10.5 ? 11 : 13);
const num = (n) => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));

const check = process.argv.includes("--check");
const files = walk(ROOT).filter((f) => [".css", ".html"].includes(extname(f)));
const below = [];
let files_ = 0, decls = 0;

for (const file of files) {
  const src = readFileSync(file, "utf8");
  let hits = 0;
  const out = src.replace(/font-size\s*:\s*([0-9.]+)px/g, (all, px) => {
    const v = Number(px);
    if (!Number.isFinite(v)) return all;
    if (v < FLOOR) below.push(`${relative(ROOT, file).replace(/\\/g, "/")}: ${v}px`);
    const to = map(v);
    if (to === null) return all;
    hits++; return `font-size:${num(to)}px`;
  });
  if (hits) {
    decls += hits; files_++;
    if (!check) writeFileSync(file, out);
  }
}

const where = relative(ROOT, ROOT) || ".";
if (check) {
  if (below.length) { console.log(`✗ ${below.length} font-size(s) below ${FLOOR}px\n  · ${below.slice(0, 40).join("\n  · ")}`); process.exit(1); }
  console.log(`✓ type scale: nothing below ${FLOOR}px in ${files.length} files`);
} else {
  console.log(`✓ type scale: ${decls} declaration(s) raised in ${files_} file(s)`);
}
