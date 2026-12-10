// Rasa Kit · export.js — take data out: CSV (Excel-safe), real .xlsx, PNG and print. MIT.
// No dependency: the XLSX writer builds the OOXML package and a stored ZIP itself.
//
// exportCSV("reservations", cols, rows)
// exportXLSX("report", [{ name:"خلاصه", cols, rows, rtl:true }])
// exportPNG(canvas | echartsInstance, "chart")
// printBlock(el, "گزارش")
//
// cols: [{ key, label, type:"text|number|money|date|status", fmt?(v,row) }]

import { dateFmt } from "./i18n.js";

/** RFC 4180 cell: quotes doubled, always quoted when needed */
const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV text with a UTF-8 BOM so Excel shows Persian correctly */
export function csvText(cols, rows) {
  const head = cols.map((c) => csvCell(c.label ?? c.key)).join(",");
  const body = rows.map((r) => cols.map((c) => csvCell(c.fmt ? c.fmt(r[c.key], r) : r[c.key])).join(","));
  return "\uFEFF" + [head, ...body].join("\r\n");
}

/** trigger a download for a Blob */
function save(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** download a CSV file */
export function exportCSV(name, cols, rows) {
  save(new Blob([csvText(cols, rows)], { type: "text/csv;charset=utf-8" }), name.endsWith(".csv") ? name : `${name}.csv`);
}

// ---------- XLSX ----------
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const enc = new TextEncoder();
const DOS_TIME = 0, DOS_DATE = ((2020 - 1980) << 9) | (1 << 5) | 1;

/** stored (no compression) ZIP package; Excel accepts it and it keeps this file dependency-free */
function zip(files) {
  const local = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), data = f.data, crc = crc32(data);
    const lh = new Uint8Array(30 + name.length), lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0, true); lv.setUint16(8, 0, true);
    lv.setUint16(10, DOS_TIME, true); lv.setUint16(12, DOS_DATE, true);
    lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true);
    lv.setUint16(26, name.length, true); lv.setUint16(28, 0, true);
    lh.set(name, 30);
    local.push(lh, data);
    const cd = new Uint8Array(46 + name.length), cv = new DataView(cd.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
    cv.setUint16(8, 0, true); cv.setUint16(10, 0, true); cv.setUint16(12, DOS_TIME, true); cv.setUint16(14, DOS_DATE, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true);
    cv.setUint16(28, name.length, true); cv.setUint32(42, offset, true);
    cd.set(name, 46);
    central.push(cd);
    offset += lh.length + data.length;
  }
  const csize = central.reduce((n, c) => n + c.length, 0);
  const eocd = new Uint8Array(22), ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
  ev.setUint32(12, csize, true); ev.setUint32(16, offset, true);
  return new Blob([...local, ...central, eocd], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

const xml = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
const letters = (n) => {
  let s = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};
const sheetName = (s, i) => xml(String(s || `Sheet${i + 1}`).replace(/[[\]:*?/\\]/g, " ").slice(0, 31));

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="2"><font><sz val="11"/><name val="Vazirmatn"/></font><font><b/><sz val="11"/><name val="Vazirmatn"/></font></fonts>
<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

/** one worksheet XML; numbers stay numeric, everything else inline text */
function sheetXML(sheet) {
  const cols = sheet.cols || [], rows = sheet.rows || [];
  const headers = `<row r="1">${cols.map((c, i) => `<c r="${letters(i + 1)}1" t="inlineStr" s="1"><is><t>${xml(c.label ?? c.key)}</t></is></c>`).join("")}</row>`;
  const body = rows.map((r, ri) => {
    const cells = cols.map((c, ci) => {
      const ref = `${letters(ci + 1)}${ri + 2}`;
      let v = c.fmt ? c.fmt(r[c.key], r) : r[c.key];
      if (v == null || v === "") return "";
      if (v instanceof Date) v = dateFmt({ year: "numeric", month: "2-digit", day: "2-digit" }).format(v);
      const numeric = typeof v === "number" && Number.isFinite(v);
      if (numeric) return `<c r="${ref}"><v>${v}</v></c>`;
      if (typeof v === "boolean") return `<c r="${ref}" t="b"><v>${v ? 1 : 0}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
    }).join("");
    return `<row r="${ri + 2}">${cells}</row>`;
  }).join("");
  const widths = cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.min(48, Math.max(12, String(c.label ?? c.key).length + 4))}" customWidth="1"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetViews><sheetView${sheet.rtl === false ? "" : ' rightToLeft="1"'} workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="18"/><cols>${widths}</cols><sheetData>${headers}${body}</sheetData></worksheet>`;
}

/** build the .xlsx Blob from one or more sheets */
export function workbook(sheets) {
  const list = sheets.map((s, i) => ({ ...s, name: sheetName(s.name, i), cols: s.cols || [], rows: s.rows || [] }));
  const files = [];
  const overrides = list.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
  files.push({ name: "[Content_Types].xml", data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${overrides}</Types>`) });
  files.push({ name: "_rels/.rels", data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`) });
  files.push({ name: "xl/workbook.xml", data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${list.map((s, i) => `<sheet name="${s.name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`) });
  const rels = list.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("");
  files.push({ name: "xl/_rels/workbook.xml.rels", data: enc.encode(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}<Relationship Id="rId${list.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`) });
  files.push({ name: "xl/styles.xml", data: enc.encode(STYLES) });
  list.forEach((s, i) => files.push({ name: `xl/worksheets/sheet${i + 1}.xml`, data: enc.encode(sheetXML(s)) }));
  return zip(files);
}

/** download a real .xlsx workbook; sheets: [{ name, cols, rows, rtl? }] */
export function exportXLSX(name, sheets) {
  save(workbook(sheets), name.endsWith(".xlsx") ? name : `${name}.xlsx`);
}

/** save a canvas or an ECharts instance as PNG */
export function exportPNG(source, name = "chart", { scale = 2, background = "#fff" } = {}) {
  const url = typeof source?.getDataURL === "function"
    ? source.getDataURL({ type: "png", pixelRatio: scale, backgroundColor: background })
    : source?.toDataURL?.("image/png");
  if (!url) throw new Error("exportPNG: pass a <canvas> or an ECharts instance");
  const a = document.createElement("a");
  a.href = url; a.download = name.endsWith(".png") ? name : `${name}.png`;
  document.body.append(a); a.click(); a.remove();
}

/** print just one block: opens a clean A4 page with the kit's colours */
export function printBlock(el, title = "") {
  const css = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => `<link rel="stylesheet" href="${l.href}">`).join("");
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(`<!doctype html><html lang="${document.documentElement.lang}" dir="${document.documentElement.dir}" data-theme="${document.documentElement.dataset.theme || "light"}" data-palette="${document.documentElement.dataset.palette || "rasa"}"><head><meta charset="utf-8"><title>${xml(title)}</title>${css}
    <style>@page{size:A4;margin:14mm}body{background:#fff;padding:0}.rk-gantt,.rk-mx,.rk-card{break-inside:avoid}</style></head><body>${el.outerHTML}</body></html>`);
  w.document.close();
  w.addEventListener("load", () => { w.focus(); w.print(); });
}

/** save as PDF through the browser's print dialog («Save as PDF»); the same clean A4 page */
export const exportPDF = (el, title = "") => printBlock(el, title);
