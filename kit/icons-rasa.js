// Rasa Kit · icons-rasa.js — the Rasa icon set: Iranian motifs and product icons on one 24×24 grid. MIT.
// Stroke-only, currentColor, 1.7 weight, round joins — matches layout.js icons but wider coverage.
//   rasaIcon("toranj", { size: 20, cls: "" }) → SVG string
//   RASA_ICONS → [{ name, fa, en, group }]
import { lang } from "./i18n.js";

const P = {
  /* ---------- Iranian motifs ---------- */
  toranj: '<path d="M12 2.5c2.6 2.7 3.4 5.3 3.4 7.3 0 1.5-.9 2.8-2.2 3.7 1.9 1 3.1 2.4 3.1 4.2 0 2.4-1.9 4-4.3 4s-4.3-1.6-4.3-4c0-1.8 1.2-3.2 3.1-4.2-1.3-.9-2.2-2.2-2.2-3.7 0-2 .8-4.6 3.4-7.3z"/><circle cx="12" cy="12" r="1.2"/>',
  shamseh: '<path d="M12 2l1.9 5.6L19.5 5l-1.5 5.5L23 12l-5 1.5L19.5 19l-5.6-1.5L12 23l-1.9-5.5L4.5 19 6 13.5 1 12l5-1.5L4.5 5l5.6 2.6z"/><circle cx="12" cy="12" r="3"/>',
  boteh: '<path d="M15.5 20.5c-4.5 1-9-2-9.5-7-.5-6 4.5-11 10-11 3 0 5 2 5 5 0 3.5-2.6 5.5-5 5.5s-3.6-1.6-3.6-3.4c0-1.5 1-2.6 2.4-2.6"/><path d="M8 18c1.5-3.5 1.5-7 1-10"/>',
  eslimi: '<path d="M3 20c0-7 5-14 13-15"/><path d="M16 5c0 4.5-3.5 8-8 8"/><path d="M8 13c0 3.5 2.5 6 6 6"/><circle cx="17" cy="5" r="1.4"/>',
  girih: '<path d="M12 2.5L21.5 12 12 21.5 2.5 12z"/><path d="M7 12h10M12 7v10"/><path d="M5.2 5.2l13.6 13.6M18.8 5.2L5.2 18.8"/>',
  khataei: '<circle cx="12" cy="12" r="2.3"/><path d="M12 9.7C12 6.6 13.2 4.8 12 3.5c-1.3 1.3 0 3.1 0 6.2M14.9 11c2.9-.8 4.7.2 5.5-1.3-1.5-1-3 .4-5.5 1.3M14 14.2c2.4 1.8 3.1 3.6 4.9 3.4.1-1.8-1.8-2.4-4.9-3.4M10 14.2c-2.4 1.8-3.1 3.6-4.9 3.4-.1-1.8 1.8-2.4 4.9-3.4M9.1 11C6.2 10.2 4.4 11.2 3.6 9.7c1.5-1 3 .4 5.5 1.3"/>',
  arch: '<path d="M5 21V11a7 7 0 0114 0v10M4 21h16M9.5 21v-7.5a2.5 2.5 0 015 0V21"/>',
  dome: '<path d="M4 21h16M5.5 21c0-7 2.8-11 6.5-14 3.7 3 6.5 7 6.5 14M12 7V3.5M9 21v-6a3 3 0 016 0v6"/><path d="M12 10.5a2 2 0 010 4"/>',
  windcatcher: '<path d="M7 21V8h3.5V4h3v4H17v13M6 21h12M10 21v-4h4v4M10.5 12h3"/>',
  carpet: '<rect x="4" y="3.5" width="16" height="16" rx="1"/><rect x="7" y="6.5" width="10" height="10" rx="1"/><path d="M7 11.5h10M12 6.5v10"/><path d="M4 19.5v2M8 19.5v2M12 19.5v2M16 19.5v2M20 19.5v2"/>',
  pomegranate: '<path d="M12 7.2c-3.7 0-6.6 2.7-6.6 6.3 0 4 2.9 6.5 6.6 6.5s6.6-2.5 6.6-6.5c0-3.6-2.9-6.3-6.6-6.3z"/><path d="M12 7.2c-.4-1.4-1.3-2.3-2.6-2.8M12 7.2c.4-1.4 1.3-2.3 2.6-2.8"/><path d="M9.4 12h.01M12 12h.01M14.6 12h.01M10.7 15h.01M13.3 15h.01"/>',
  nightingale: '<path d="M3.5 17.5c4-.6 6.8-3.2 8-7.2 1 2 3 3.2 5.3 3.2-.8 2.1-1 4.1-3 5.3-2 1.2-6.5 2.1-10.3-1.3z"/><path d="M16.8 13.5c1.8.2 3.3 1.5 3.7 3.6-2 .3-3.5-.6-4.3-2.2"/><circle cx="9.4" cy="13.4" r=".8"/><path d="M11.5 10.3 13 8l1 2.4"/>',
  saffron: '<path d="M12 21c0-5 2.5-9 6-11M12 21c0-5-2.5-9-6-11"/><path d="M12 16c-1.8-2.6-1.4-6.4.8-9.5 2.1 3 2.4 6.9.6 9.5"/><path d="M8.5 8.2c.6-1.6 2-3 3.5-3.8 1.5.8 2.9 2.2 3.5 3.8"/>',
  chai: '<path d="M4 9h12v5a6 6 0 01-6 6H10a6 6 0 01-6-6z"/><path d="M16 10h2.5a2.5 2.5 0 010 5H16M6.5 3.5c-.8 1-.8 2 0 3M10 3.5c-.8 1-.8 2 0 3"/>',
  fish: '<path d="M3 12c3-4 7-6 11-6 3 0 5.5 2 7 6-1.5 4-4 6-7 6-4 0-8-2-11-6z"/><circle cx="7.5" cy="11.5" r="1"/><path d="M15 9.5c1 .8 1.6 1.6 1.6 2.5s-.6 1.7-1.6 2.5"/>',

  /* ---------- product ---------- */
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5M3 16l9 5 9-5"/>',
  chart: '<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="5" rx=".6"/><rect x="12" y="8" width="3" height="9" rx=".6"/><rect x="17" y="5" width="3" height="12" rx=".6"/>',
  "chart-up": '<path d="M3 17l5-5 4 3 7-8"/><path d="M15 7h5v5"/>',
  "chart-down": '<path d="M3 7l5 5 4-3 7 8"/><path d="M15 17h5v-5"/>',
  trend: '<path d="M22 7l-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  wallet: '<rect x="2.5" y="6" width="19" height="13" rx="2.5"/><path d="M2.5 10h19M16 14.5h2"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2M3 12h18M10 12v2h4v-2"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  shield: '<path d="M12 21.5s8-4 8-10V5.5L12 2.5l-8 3V11.5c0 6 8 10 8 10z"/><path d="M8.5 11.5l2.5 2.5 4.5-5"/>',
  flag: '<path d="M5 21V4M5 4c4-1.5 7 1.5 11 0v9c-4 1.5-7-1.5-11 0"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M18 5l2 2"/>',
  rocket: '<path d="M12 3c3.5 2 5.5 5.5 5.5 9.5L15 18H9l-2.5-5.5C6.5 8.5 8.5 5 12 3z"/><circle cx="12" cy="9.5" r="1.8"/><path d="M9 18l-2.5 3M15 18l2.5 3M9.5 21h5"/>',
  puzzle: '<path d="M9 4h6v3a2 2 0 002 2h3v6h-3a2 2 0 00-2 2v3H9v-3a2 2 0 00-2-2H4V9h3a2 2 0 002-2z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',

  /* ---------- AI ---------- */
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z"/>',
  brain: '<path d="M9.5 4.5A3.5 3.5 0 006 8v.5A3.5 3.5 0 004 12a3.5 3.5 0 002 3.2V16a3.5 3.5 0 003.5 3.5c1 0 1.9-.4 2.5-1V5.5a2 2 0 00-2.5-1z"/><path d="M14.5 4.5A3.5 3.5 0 0118 8v.5a3.5 3.5 0 012 3.5 3.5 3.5 0 01-2 3.2V16a3.5 3.5 0 01-3.5 3.5c-1 0-1.9-.4-2.5-1"/><path d="M8.5 9.5h2M13.5 9.5h2M8.5 14h2M13.5 14h2"/>',
  bot: '<rect x="4" y="7" width="16" height="12" rx="4"/><circle cx="9" cy="13" r="1.2"/><circle cx="15" cy="13" r="1.2"/><path d="M12 3v4M9 17h6M2 12h2M20 12h2"/>',
  chat: '<path d="M21 12a8 8 0 01-8 8H8l-5 2 1.5-4.5A8 8 0 1121 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
  "chat-check": '<path d="M21 11.5a8 8 0 01-8 8H8L3 21.5l1.5-4.5A8 8 0 1121 11.5z"/><path d="M8.5 11.5l2.3 2.3 4.7-5"/>',
  flow: '<rect x="2.5" y="3.5" width="6" height="5" rx="1.2"/><rect x="15.5" y="15.5" width="6" height="5" rx="1.2"/><rect x="2.5" y="15.5" width="6" height="5" rx="1.2"/><path d="M8.5 6h3.5a3 3 0 013 3v3.5M5.5 8.5v7M9 18h6.5"/>',
  node: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
  wand: '<path d="M4 20l10-10M13 5l1.2 2.8L17 9l-2.8 1.2L13 13l-1.2-2.8L9 9l2.8-1.2z"/><path d="M18 2l.7 1.8L20.5 4.5l-1.8.7L18 7l-.7-1.8L15.5 4.5l1.8-.7z"/>',
  code: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M6.5 9l3 3-3 3M12.5 15h5"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 2.5v3M14 2.5v3M10 18.5v3M14 18.5v3M2.5 10h3M2.5 14h3M18.5 10h3M18.5 14h3"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  mic: '<rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21M8.5 21h7"/>',
  translate: '<path d="M3 5h9M7.5 3v2M5 5c0 4 3 7 7 8M10 5c0 4-3 7-7 8"/><path d="M13 21l4-11 4 11M14.5 17h5"/>',

  /* ---------- media + content ---------- */
  image: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="9.5" r="1.8"/><path d="M3.5 17l5-5 4 4 3-3 5 5"/>',
  gallery: '<rect x="2.5" y="5" width="14" height="12" rx="2"/><path d="M6.5 17v1.5a2 2 0 002 2h11a2 2 0 002-2V9a2 2 0 00-2-2H19"/><circle cx="7" cy="9" r="1.2"/>',
  video: '<rect x="2.5" y="5.5" width="14" height="13" rx="2.5"/><path d="M16.5 10l5-3v10l-5-3z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
  camera: '<path d="M21.5 18.5a2 2 0 01-2 2h-15a2 2 0 01-2-2v-9a2 2 0 012-2h3l1.5-3h6l1.5 3h3a2 2 0 012 2z"/><circle cx="12" cy="13.5" r="3.5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  book: '<path d="M4 4.5h6a2 2 0 012 2V20a2 2 0 00-2-1.5H4z"/><path d="M20 4.5h-6a2 2 0 00-2 2V20a2 2 0 012-1.5h6z"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
  quote: '<path d="M7.5 7H11v4.5c0 3-1.8 5-4.5 6M15.5 7H19v4.5c0 3-1.8 5-4.5 6"/>',
  megaphone: '<path d="M3 10.5v3a2 2 0 002 2h2l5 5V3.5l-5 5H5a2 2 0 00-2 2zM16 8c1.6 1 2.5 2.4 2.5 4S17.6 15 16 16M19 5c2.4 1.6 3.8 4 3.8 7S21.4 17.4 19 19"/>',

  /* ---------- people ---------- */
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 5.2a3.5 3.5 0 010 6.6M17.5 14.5a6.5 6.5 0 014 5.5"/>',
  "user-check": '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0114 0M16 12l2.5 2.5L23 10"/>',
  heart: '<path d="M20.8 4.7a5.5 5.5 0 00-7.8 0L12 5.8l-1-1.1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.5 1-1a5.5 5.5 0 000-7.8z"/>',
  star: '<path d="M12 2l3 6.5 7 .9-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.9z"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M21 16.5v3a2 2 0 01-2.2 2A18.5 18.5 0 012.5 5.2 2 2 0 014.5 3h3a2 2 0 012 1.7c.1 1 .4 2 .7 2.9a2 2 0 01-.5 2.1L8.5 11a15 15 0 004.5 4.5l1.3-1.2a2 2 0 012.1-.5c1 .3 1.9.6 2.9.7a2 2 0 011.7 2z"/>',
  pin: '<path d="M21 10c0 7-9 12-9 12S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  "calendar-check": '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M16 3v4M8 3v4M3 11h18M8.5 15.5l2.5 2.5 4.5-4.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  "check-badge": '<path d="M12 2l2.4 2.1 3.1-.4 1.1 3 2.8 1.5-1 3 1 3-2.8 1.5-1.1 3-3.1-.4L12 22l-2.4-2.1-3.1.4-1.1-3L2.6 15l1-3-1-3 2.8-1.5 1.1-3 3.1.4z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 010-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 010 5"/>',

  /* ---------- data + ui ---------- */
  table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M9 9.5V20M15 9.5V20"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
  download: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 8l5-5 5 5M12 3v12"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
  link: '<path d="M9.5 14.5l5-5"/><path d="M7 10.5L4.5 13a3.5 3.5 0 005 5L12 15.5M12 8.5L14.5 6a3.5 3.5 0 015 5L17 13.5"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 01-2.8 2.8l-.1-.1a1.6 1.6 0 00-1.8-.3 1.6 1.6 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.6 1.6 0 00-1-1.5 1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 01-2.8-2.8l.1-.1a1.6 1.6 0 00.3-1.8 1.6 1.6 0 00-1.5-1H3a2 2 0 010-4h.1a1.6 1.6 0 001.5-1 1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 012.8-2.8l.1.1a1.6 1.6 0 001.8.3H9a1.6 1.6 0 001-1.5V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 012.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9z"/>',
  lock: '<rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7a4 4 0 018 0v3.5M12 15v2"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  leaf: '<path d="M20 4c0 9-5.5 15-14 15 0-9 5.5-15 14-15z"/><path d="M4 20L14 10"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  "arrow-right": '<path d="M5 12h14"/><path d="M13 5l7 7-7 7"/>',
  "arrow-left": '<path d="M19 12H5"/><path d="M11 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  "chevron-down": '<path d="M6 9l6 6 6-6"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.5 15.5M14.5 14.5L20 20"/>',
};

const FA = {
  toranj: "ترنج", shamseh: "شمسه", boteh: "بته‌جقه", eslimi: "اسلیمی", girih: "گره‌چینی", khataei: "گل ختایی", arch: "طاق", dome: "گنبد", windcatcher: "بادگیر", carpet: "فرش", pomegranate: "انار", nightingale: "بلبل", saffron: "زعفران", chai: "چای", fish: "ماهی",
  grid: "شبکه", layers: "لایه‌ها", chart: "نمودار", "chart-up": "رشد", "chart-down": "افت", trend: "روند", wallet: "کیف پول", card: "کارت", briefcase: "کیف کار", target: "هدف", shield: "سپر", flag: "پرچم", key: "کلید", rocket: "موشک", puzzle: "پازل", compass: "قطب‌نما",
  spark: "جرقه", brain: "مغز", bot: "ربات", chat: "گفت‌وگو", "chat-check": "گفت‌وگوی تأیید", flow: "جریان", node: "گره", wand: "عصای جادو", code: "کد", terminal: "ترمینال", cpu: "پردازنده", database: "داده", mic: "میکروفون", translate: "ترجمه",
  image: "تصویر", gallery: "گالری", video: "ویدیو", play: "پخش", camera: "دوربین", music: "موسیقی", book: "کتاب", pen: "قلم", quote: "نقل", megaphone: "بلندگو",
  user: "کاربر", users: "کاربران", "user-check": "کاربر تأیید", heart: "قلب", star: "ستاره", mail: "ایمیل", phone: "تلفن", pin: "نشان", calendar: "تقویم", "calendar-check": "تقویم تأیید", clock: "ساعت", "check-badge": "نشان تأیید", gift: "هدیه",
  table: "جدول", filter: "فیلتر", search: "جست‌وجو", download: "دریافت", upload: "ارسال", print: "چاپ", link: "پیوند", qr: "کد QR", settings: "تنظیمات", globe: "جهان", lock: "قفل", bolt: "صاعقه", leaf: "برگ",
};
const EN = Object.fromEntries(Object.keys(P).map((k) => [k, k.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")]));
const GROUPS = {
  motif: ["toranj", "shamseh", "boteh", "eslimi", "girih", "khataei", "arch", "dome", "windcatcher", "carpet", "pomegranate", "nightingale", "saffron", "chai", "fish"],
  product: ["grid", "layers", "chart", "chart-up", "chart-down", "trend", "wallet", "card", "briefcase", "target", "shield", "flag", "key", "rocket", "puzzle", "compass"],
  ai: ["spark", "brain", "bot", "chat", "chat-check", "flow", "node", "wand", "code", "terminal", "cpu", "database", "mic", "translate"],
  media: ["image", "gallery", "video", "play", "camera", "music", "book", "pen", "quote", "megaphone"],
  people: ["user", "users", "user-check", "heart", "star", "mail", "phone", "pin", "calendar", "calendar-check", "clock", "check-badge", "gift"],
  ui: ["table", "filter", "search", "download", "upload", "print", "link", "qr", "settings", "globe", "lock", "bolt", "leaf"],
};
/** every icon with its group and names */
export const RASA_ICONS = Object.entries(GROUPS).flatMap(([group, names]) =>
  names.map((name) => ({ name, group, fa: FA[name] || name, en: EN[name] || name })));

/** one icon as inline SVG; colour follows currentColor */
export function rasaIcon(name, { size = 20, cls = "" } = {}) {
  const d = P[name] || P.spark;
  return `<svg class="rk-ic${cls ? " " + cls : ""}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}
/** the localized label of an icon */
export const rasaIconName = (name) => {
  const x = RASA_ICONS.find((i) => i.name === name);
  return lang() === "en" ? x?.en || name : x?.fa || name;
};
