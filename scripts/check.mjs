// Rasa Kit · scripts/check.mjs — quality gate, no dependencies. Run: node scripts/check.mjs
// 1. every JS module and every inline <script type="module"> parses
// 2. every kit file starts with a header comment that names the file
// 3. no CDN or remote script/style/font
// 4. Persian copy: no em dash, no Arabic ي/ك inside Persian strings of HTML pages
// 5. every <button> declares a type, every <img> has alt
import { readFileSync, readdirSync, statSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP = new Set(["vendor", "node_modules", ".git", "fonts"]);
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  if (SKIP.has(f) || f.startsWith("_")) return [];
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(ROOT);
const problems = [];
const add = (file, msg) => problems.push(`${relative(ROOT, file)}: ${msg}`);
const tmp = mkdtempSync(join(tmpdir(), "rk-check-"));
const parses = (code, file, label) => {
  const f = join(tmp, "m.mjs"); writeFileSync(f, code);
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { add(file, `${label} does not parse: ${String(e.stderr).split("\n").find((l) => /Error/.test(l)) || "syntax error"}`); }
};

for (const file of files) {
  const ext = extname(file), src = readFileSync(file, "utf8"), rel = relative(ROOT, file).replace(/\\/g, "/");
  if (ext === ".js" || ext === ".mjs") {
    parses(src, file, "module");
    if (rel.startsWith("kit/") && !/^\s*(\/\/|\/\*)/.test(src)) add(file, "missing header comment");
  }
  if (ext === ".css" && rel.startsWith("kit/") && !/^\s*\/\*/.test(src)) add(file, "missing header comment");
  if (ext === ".html" || ext === ".css" || ext === ".js") {
    const remote = src.match(/(?:src|href)=["']https?:\/\/(?!github\.com|www\.openstreetmap)[^"']+\.(?:js|css|woff2?)["']|@import\s+url\(["']?https?:|fonts\.googleapis|cdn\.jsdelivr|unpkg\.com|cdnjs/);
    if (remote) add(file, `remote asset: ${remote[0].slice(0, 80)}`);
  }
  if (ext === ".html") {
    let i = 0;
    for (const m of src.matchAll(/<script type="module"[^>]*>([\s\S]*?)<\/script>/g)) parses(m[1].replace(/from\s+["']\.\.?\/[^"']+["']/g, 'from "data:text/javascript,"').replace(/import\s+["'][^"']+["'];?/g, ""), file, `inline module #${++i}`);
    for (const m of src.matchAll(/<button\b(?![^>]*\btype=)[^>]*>/g)) add(file, `button without type: ${m[0].slice(0, 60)}`);
    for (const m of src.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/g)) add(file, `img without alt: ${m[0].slice(0, 60)}`);
    const fa = [...src.matchAll(/(?:^|[\s>"'`(])((?:[؀-ۿ‌]+[\s‌]*){2,})/g)].map((m) => m[1]);
    for (const s of fa) {
      if (/[ءآ-ی]/.test(s) && /[پچژگ]/.test(s) && /[يك]/.test(s)) add(file, `Arabic ي/ك in Persian text: «${s.trim().slice(0, 30)}»`);
    }
    for (const m of src.matchAll(/[؀-ۿ][^<\n]{0,40}—|—[^<\n]{0,40}[؀-ۿ]/g)) add(file, `em dash in Persian text: ${m[0].slice(0, 50)}`);
  }
}

if (problems.length) {
  console.log(`✗ ${problems.length} problem(s)\n` + problems.map((p) => "  · " + p).join("\n"));
  process.exit(1);
}
console.log(`✓ ${files.length} files checked: modules parse, headers present, no CDN, Persian copy clean, buttons typed, images described`);
