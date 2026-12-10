// Rasa Kit · scripts/build-offline.mjs — one page → one self-contained HTML file. MIT.
//
//   node scripts/build-offline.mjs pages/deck.html dist/deck.html
//   node scripts/build-offline.mjs pages/deck.html dist/deck.html --password "1234"
//   node scripts/build-offline.mjs pages/deck.html dist/deck.html --password "1234" --title "گزارش هیئت‌مدیره"
//
// Inlines every local stylesheet (fonts, images as data URIs), every classic script, and bundles the
// ES-module graph with blob URLs, so the output opens from a flash drive with no network.
// With --password the whole page is encrypted with AES-256-GCM (PBKDF2-SHA256, 210k) and wrapped in
// a small Persian gate; the password never leaves the machine.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { pbkdf2Sync, randomBytes, createCipheriv } from "node:crypto";

const argv = process.argv.slice(2);
const input = argv[0], output = argv[1];
if (!input || !output) {
  console.error("usage: node scripts/build-offline.mjs <page.html> <out.html> [--password p] [--title t]");
  process.exit(1);
}
const opt = (name, fallback = null) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] ?? true : fallback; };
const password = opt("--password");
const title = opt("--title", "");
const base = dirname(resolve(input));
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const MIME = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp", ico: "image/x-icon", json: "application/json", mp4: "video/mp4" };
const dataURI = (file) => `data:${MIME[extname(file).slice(1).toLowerCase()] || "application/octet-stream"};base64,${readFileSync(file).toString("base64")}`;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

let html = readFileSync(resolve(input), "utf8");

// ---------- import map (so bare "three" resolves before bundling) ----------
const bare = new Map();
for (const m of html.matchAll(/<script\b[^>]*type=["']importmap["'][^>]*>([\s\S]*?)<\/script>/gi)) {
  try {
    const map = JSON.parse(m[1]);
    for (const [k, v] of Object.entries(map.imports || {})) bare.set(k, resolve(base, v));
  } catch { /* invalid import map is ignored */ }
}
html = html.replace(/<script\b[^>]*type=["']importmap["'][^>]*>[\s\S]*?<\/script>/gi, "");

// ---------- CSS: @import and url() resolved; fonts embedded ----------
const cssSeen = new Set();
const cssText = (file) => {
  if (cssSeen.has(file) || !existsSync(file)) return "";
  cssSeen.add(file);
  let s = readFileSync(file, "utf8");
  s = s.replace(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?\s*;/gi, (m, spec) =>
    /^https?:/i.test(spec) ? "" : cssText(resolve(dirname(file), spec)));
  s = s.replace(/url\(([^)]+)\)/gi, (m, raw) => {
    const u = raw.trim().replace(/^["']|["']$/g, "").split(/[?#]/)[0];
    if (!u || /^(data:|https?:|blob:|#)/i.test(u)) return m;
    const p = resolve(dirname(file), u);
    return existsSync(p) ? `url(${dataURI(p)})` : m;
  });
  return s;
};
html = html.replace(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi, (tag) => {
  const href = /href=["']([^"']+)["']/i.exec(tag)?.[1];
  if (!href || /^(https?:|data:)/i.test(href)) return tag;
  const file = resolve(base, href);
  return existsSync(file) ? `<style>\n${cssText(file)}\n</style>` : tag;
});
html = html.replace(/<link\b[^>]*rel=["'](?:icon|shortcut icon)["'][^>]*>/gi, (tag) => {
  const href = /href=["']([^"']+)["']/i.exec(tag)?.[1];
  if (!href || /^(https?:|data:)/i.test(href)) return tag;
  const file = resolve(base, href);
  return existsSync(file) ? tag.replace(href, dataURI(file)) : tag;
});

// ---------- images and media ----------
html = html.replace(/<(img|source|video|audio)\b([^>]*?)\bsrc=["']([^"']+)["']/gi, (m, tagName, attrs, src) => {
  if (/^(https?:|data:)/i.test(src)) return m;
  const file = resolve(base, src.split(/[?#]/)[0]);
  return existsSync(file) ? `<${tagName}${attrs}src="${dataURI(file)}"` : m;
});

// ---------- ES modules: bundle the graph, load through blob URLs ----------
const mods = [];
const byPath = new Map();
const loadCode = (code, file, stack = new Set()) => {
  const SPEC = /(\bfrom\s*|\bimport\s*)(["'])([^"']+)\2/g;
  const resolved = [...code.matchAll(SPEC)].map((m) => {
    const spec = m[3];
    let p = null;
    if (spec.startsWith(".") || spec.startsWith("/")) p = resolve(spec.startsWith("/") ? base : dirname(file), spec);
    else if (bare.has(spec)) p = bare.get(spec);
    return { spec, p };
  });
  for (const r of resolved) if (r.p) {
    if (stack.has(r.p)) throw new Error(`import cycle at ${r.p}`);
    loadModule(r.p, new Set([...stack, file]));
  }
  code = code.replace(SPEC, (m, kw, q, spec) => {
    const r = resolved.find((x) => x.spec === spec);
    return r?.p ? `${kw}${q}__RKMOD_${byPath.get(r.p)}__${q}` : m;
  });
  const id = mods.length;
  mods.push(code);
  return id;
};
const loadModule = (file, stack = new Set()) => {
  if (byPath.has(file)) return byPath.get(file);
  if (!existsSync(file)) throw new Error(`missing module: ${file}`);
  const id = loadCode(readFileSync(file, "utf8"), file, stack);
  byPath.set(file, id);
  return id;
};

const entries = [];
html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (tag, attrs, code) => {
  const isModule = /type=["']module["']/i.test(attrs);
  const src = /src=["']([^"']+)["']/i.exec(attrs)?.[1];
  if (isModule) {
    if (src && !/^(https?:|data:)/i.test(src)) { entries.push(loadModule(resolve(base, src))); return `<script type="module" data-rk-bundle></script>`; }
    if (code.trim()) { entries.push(loadCode(code, resolve(input))); return `<script type="module" data-rk-bundle></script>`; }
    return tag;
  }
  if (src && !/^(https?:|data:)/i.test(src)) {
    const file = resolve(base, src);
    return existsSync(file) ? `<script>${readFileSync(file, "utf8").replace(/<\/script/gi, "<\\/script")}</script>` : tag;
  }
  return tag;
});

if (entries.length) {
  const payload = JSON.stringify(mods).replace(/<\/script/gi, "<\\/script");
  const boot = `<script type="module">
const RKSRC=${payload};
const rkUrl=[];
for(let i=0;i<RKSRC.length;i++){
  const code=RKSRC[i].replace(/__RKMOD_(\\d+)__/g,(_,j)=>rkUrl[+j]);
  rkUrl[i]=URL.createObjectURL(new Blob([code],{type:"text/javascript"}));
}
for(const i of ${JSON.stringify(entries)}){ try { await import(rkUrl[i]); } catch (e) { console.error(e); } }
</script>`;
  html = html.replace(/<script type="module" data-rk-bundle><\/script>/, boot);
}

// ---------- password gate ----------
const loader = (payload) => {
  const font = (() => {
    const f = resolve(ROOT, "fonts/Vazirmatn-Variable.woff2");
    return existsSync(f) ? readFileSync(f).toString("base64") : "";
  })();
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(payload.title || "گزارش محافظت‌شده")}</title>
<style>
@font-face{font-family:"Vazirmatn";src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900;font-display:swap}
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{
  font-family:"Vazirmatn",system-ui,sans-serif;background:#0a0d0c;color:#eef1ef;
  display:grid;place-items:center;padding:24px;
  background-image:radial-gradient(90% 70% at 50% 0%,#123a2b 0%,#07110d 55%,#050706 100%);
}
.card{
  width:min(380px,100%);background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);
  border-radius:20px;padding:28px 24px 22px;text-align:center;backdrop-filter:blur(8px);
  box-shadow:0 30px 80px rgba(0,0,0,.45)
}
.seal{width:52px;height:52px;margin:0 auto 16px;transform:rotate(45deg);border-radius:12px;
  border:1.5px solid #d8b25a;background:linear-gradient(135deg,rgba(216,178,90,.22),transparent)}
.seal i{display:block;width:22px;height:22px;margin:13px;border-radius:6px;background:linear-gradient(135deg,#f6e2a2,#d8b25a)}
h1{font-size:17px;font-weight:800;margin:0 0 6px;letter-spacing:-.01em}
p{font-size:12.5px;color:#9aa39c;margin:0 0 18px;line-height:1.7}
label{display:block;text-align:start;font-size:11.5px;color:#9aa39c;margin:0 0 6px}
.pw{display:flex;gap:8px}
input{
  flex:1;min-width:0;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.13);
  background:rgba(0,0,0,.28);color:#fff;font:inherit;font-size:16px;padding:0 14px;letter-spacing:.12em
}
input:focus{outline:none;border-color:#d8b25a;box-shadow:0 0 0 3px rgba(216,178,90,.16)}
button{
  width:100%;height:46px;margin-top:12px;border:0;border-radius:12px;cursor:pointer;
  background:linear-gradient(135deg,#f6e2a2,#d8b25a);color:#141008;font:inherit;font-weight:800;font-size:14px
}
button:disabled{opacity:.55;cursor:progress}
.msg{min-height:20px;margin-top:10px;font-size:12px;color:#e58f7f}
.msg.ok{color:#7dd8a8}
.hint{margin-top:14px;font-size:11px;color:#6f7a72}
.card.shake{animation:sh .32s ease}
@keyframes sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@media (prefers-reduced-motion:reduce){.card.shake{animation:none}}
</style></head><body>
<main class="card" id="card">
  <div class="seal" aria-hidden="true"><i></i></div>
  <h1>${esc(payload.title || "گزارش محافظت‌شده")}</h1>
  <p>برای دیدن گزارش، رمز را وارد کنید.</p>
  <form id="form" autocomplete="off">
    <label for="pw">رمز</label>
    <div class="pw"><input id="pw" type="password" inputmode="text" autocomplete="current-password" required aria-describedby="msg"></div>
    <button type="submit" id="go">باز کردن</button>
  </form>
  <div class="msg" id="msg" role="status" aria-live="polite"></div>
  <div class="hint">این فایل آفلاین است؛ محتوا با AES-۲۵۶ رمز شده.</div>
</main>
<script>
const P=${JSON.stringify(payload)};
const b64=(s)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const form=document.getElementById("form"),pw=document.getElementById("pw"),msg=document.getElementById("msg"),go=document.getElementById("go"),card=document.getElementById("card");
async function unlock(text){
  const enc=new TextEncoder();
  const km=await crypto.subtle.importKey("raw",enc.encode(text),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(P.salt),iterations:P.iter,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"]);
  const pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(P.iv)},key,b64(P.ct));
  return new TextDecoder().decode(pt);
}
form.addEventListener("submit",async(e)=>{
  e.preventDefault();
  go.disabled=true;msg.className="msg";msg.textContent="در حال باز کردن…";
  try{
    const html=await unlock(pw.value);
    msg.className="msg ok";msg.textContent="باز شد";
    document.open();document.write(html);document.close();
  }catch(err){
    go.disabled=false;msg.className="msg";msg.textContent="رمز درست نیست.";
    card.classList.add("shake");setTimeout(()=>card.classList.remove("shake"),340);
    pw.select();
  }
});
pw.focus();
</script></body></html>`;
};

mkdirSync(dirname(resolve(output)), { recursive: true });
if (password) {
  const salt = randomBytes(16), iv = randomBytes(12), iter = 210000;
  const key = pbkdf2Sync(String(password), salt, iter, 32, "sha256");
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(Buffer.from(html, "utf8")), cipher.final(), cipher.getAuthTag()]);
  const payload = { v: 1, iter, salt: salt.toString("base64"), iv: iv.toString("base64"), ct: ct.toString("base64"), title };
  writeFileSync(resolve(output), loader(payload), "utf8");
  console.log(`✓ ${output} · encrypted · ${(Buffer.byteLength(loader(payload)) / 1024).toFixed(0)} KB`);
} else {
  writeFileSync(resolve(output), html, "utf8");
  console.log(`✓ ${output} · single file · ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB · ${mods.length} modules`);
}
