// Logica JS per l'HTML di export di un viaggio.
//
// Il guscio HTML/CSS vive in src/lib/exportTemplateHtml.js (come stringa, perché la
// funzione serverless è impacchettata da esbuild che include solo i moduli importati)
// e può essere modificato liberamente: qui restano solo i dati condivisi
// e le funzioni che generano le parti dinamiche del documento.
//
// Uso:
//   - client (App.jsx): importa solo i dati (CATEGORIES, EXTRA_META, date, ecc.).
//   - serverless (netlify/functions/export.js): buildParts() + renderExportTemplate().
//
// Deve restare JS puro (niente React/DOM): gira anche dentro la funzione Netlify.

import { routePointsFromList, buildTravelMapSvg } from "./travelMap.js";

export const CATEGORIES = [
  { id: "citta", label: "Città", color: "#2F6F6B" },
  { id: "mare", label: "Mare", color: "#1F86A8" },
  { id: "cultura", label: "Cultura", color: "#6B4F8A" },
  { id: "animali", label: "Animali", color: "#6B8E4E" },
  { id: "trasferimento", label: "Trasferimento", color: "#7A7566" },
  { id: "avventura", label: "Avventura", color: "#C1503C" },
];

export const EXTRA_META = [
  { id: "flight", label: "Volo", color: "#2E6F8E" },
  { id: "security", label: "Sicurezza", color: "#C1503C" },
  { id: "vaccines", label: "Vaccinazioni", color: "#3F7D4A" },
  { id: "packing", label: "Cosa portare", color: "#B98B3E" },
  { id: "costs", label: "Costi", color: "#4A7A5E" },
  { id: "notes", label: "Note", color: "#7C6FDB" },
  { id: "map", label: "Mappa", color: "#3A7D6E" },
];
export const DEFAULT_EXTRA_META = { label: "Scheda", color: "#7A7566" };

export const MONTHS = ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"];
export const WEEKDAYS = ["Lun","Mar","Mer","Gio","Ven","Sab","Dom"];
export const WEEKDAYS_SHORT = ["lun","mar","mer","gio","ven","sab","dom"];
export const WEEKDAYS_LONG = ["Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"];

export function pad(n) { return String(n).padStart(2, "0"); }
export function toISO(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function fromISO(iso) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); }
export function escapeHtml(s) { return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

// ---------- helper condivisi dai template editoriali ----------
const SEASONS = ["Inverno","Inverno","Primavera","Primavera","Primavera","Estate","Estate","Estate","Autunno","Autunno","Autunno","Inverno"];
const NUMBER_WORDS = ["", "una", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci"];

function luxuryShortDate(d) {
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
}

function luxuryMonthYearRange(fd, ld) {
  const m1 = MONTHS[fd.getMonth()], y1 = fd.getFullYear();
  const m2 = MONTHS[ld.getMonth()], y2 = ld.getFullYear();
  if (m1 === m2 && y1 === y2) return `${m1} ${y1}`;
  if (y1 === y2) return `${m1} — ${m2} ${y1}`;
  return `${m1} ${y1} — ${m2} ${y2}`;
}

function luxuryTitleMarkup(raw) {
  const title = String(raw || "").trim() || "Il mio viaggio";
  const dash = title.match(/^(.+?)\s+[–—]\s+(.+)$/);
  if (dash) return `${escapeHtml(dash[1])}<br><i>${escapeHtml(dash[2])}</i>`;
  const amp = title.match(/^(.+?)\s*&\s*(.+)$/);
  if (amp) return `${escapeHtml(amp[1])}<br><i>&amp;</i> ${escapeHtml(amp[2])}`;
  const colon = title.match(/^(.+?):\s*(.+)$/);
  if (colon) return `${escapeHtml(colon[1])}<br><i>${escapeHtml(colon[2])}</i>`;
  return escapeHtml(title);
}

function euroNumber(value) {
  const match = String(value || "").match(/-?\d[\d.,]*/);
  if (!match) return 0;
  const normalized = match[0]
    .replace(/\.(?=\d{3}(?:\D|$))/g, "")
    .replace(/,/g, ".");
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function euroFormat(n) {
  return new Intl.NumberFormat("it-IT", { maximumFractionDigits: 2, useGrouping: true }).format(n);
}

function luxuryCoordLabel(p) {
  return `${Math.abs(p.lat).toFixed(2)}° ${p.lat >= 0 ? "N" : "S"} · ${Math.abs(p.lon).toFixed(2)}° ${p.lon >= 0 ? "E" : "O"}`;
}

function normalizeLocation(loc) {
  if (!loc) return null;
  const lat = Number(loc.lat);
  const lon = Number(loc.lon ?? loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { ...loc, lat, lon };
}

// Estrae le tappe principali dalle giornate, saltando partenze, ritorni,
// località ripetute consecutive e giornate contrassegnate come Trasferimento.
// Usato dai template luxury, fun e red.
function routeStopsFromEntries(entries) {
  const isTransferDay = (entry) =>
    Array.isArray(entry?.categories) && entry.categories.includes("trasferimento");

  const stopName = (entry) => {
    const rawPlace = String(entry.place || "").trim();
    if (!rawPlace) return "";
    return rawPlace.split(/\s*(?:->|→)\s*/).pop().trim().replace(/^Arrivo\s+/i, "");
  };
  const skipStop = (stop) => !stop || /partenza|^casa$|ritorno/i.test(stop);

  // Prima raccolta: per ogni destinazione, la prima foto disponibile tra tutte
  // le giornate che la condividono. Serve quando il primo giorno della tappa
  // non ha un'immagine ma un giorno successivo con la stessa destinazione sì.
  const imageByStop = new Map();
  for (const [, entry] of entries) {
    if (isTransferDay(entry)) continue;
    const stop = stopName(entry);
    const image = String(entry.image || "").trim();
    if (skipStop(stop) || !image) continue;
    const key = stop.toLowerCase();
    if (!imageByStop.has(key)) imageByStop.set(key, image);
  }

  const stops = [];
  let last = "";
  for (const [iso, entry] of entries) {
    if (isTransferDay(entry)) continue;
    const stop = stopName(entry);
    if (skipStop(stop) || stop === last) continue;
    const image = String(entry.image || "").trim() || imageByStop.get(stop.toLowerCase()) || "";
    stops.push({ name: stop, date: iso, image });
    last = stop;
  }
  return stops;
}

function costRowsFromExtras(extras) {
  const rows = [];
  (extras || []).filter((e) => e.type === "costs").forEach((e) => {
    (e.lines || []).forEach((l) => {
      const desc = String(l.desc || "").trim();
      const value = String(l.value || "").trim();
      if (desc || value) rows.push({ desc: desc || "Voce", value: value || "—" });
    });
  });
  return rows;
}

function flightItemsFromExtras(extras) {
  const items = [];
  (extras || []).filter((e) => e.type === "flight").forEach((e) => {
    (e.flights || []).forEach((f) => {
      if (f.number || f.airline || f.depCity || f.arrCity) items.push(f);
    });
  });
  return items;
}

function flightEntriesFromExtras(extras) {
  const out = [];
  (extras || []).filter((e) => e.type === "flight").forEach((e) => {
    const title = String(e.title || "").trim();
    (e.flights || []).forEach((f) => {
      if (f.number || f.airline || f.depCity || f.arrCity) out.push({ f, title });
    });
  });
  return out;
}

function noteEntriesFromExtras(extras) {
  return (extras || [])
    .filter((e) => e.type !== "costs" && e.type !== "map" && e.type !== "flight")
    .map((e) => {
      const meta = EXTRA_META.find((t) => t.id === e.type) || DEFAULT_EXTRA_META;
      const items = (e.lines || []).filter((l) => String(l.text || "").trim());
      if (!items.length) return null;
      return { title: String(e.title || meta.label).trim(), type: e.type, items };
    })
    .filter(Boolean);
}

// Biglietti staccabili, condivisi da tutti i template e personalizzati via classi CSS.
function ticketCards(entries) {
  return entries.map(({ f, title }) => {
    const extraTitle = title && title.toLowerCase() !== "volo" && title.toLowerCase() !== "voli" ? title : "";
    const tag = [f.number, extraTitle].filter(Boolean).join(" · ") || "Volo";
    const big = escapeHtml(f.depTime || f.number || "Volo");
    const route = `${escapeHtml(f.depCity) || "—"} → ${escapeHtml(f.arrCity) || "—"}`;
    const arr = [f.airline, f.arrTime ? `Arrivo ${f.arrTime}` : ""].filter(Boolean).map((v) => escapeHtml(v)).join(" · ");
    const time = [f.depTime, f.arrTime].filter(Boolean).map((v) => escapeHtml(v)).join(" → ");
    return `<article class="tk"><div class="top"><div class="tag">${escapeHtml(tag)}</div><div class="date">${big}</div><div class="route">${route}</div>${arr ? `<p class="arr">${arr}</p>` : ""}</div><div class="perf"></div><div class="bot"><div class="kv"><span>Compagnia</span><b>${escapeHtml(f.airline) || "Da definire"}</b></div><div class="kv"><span>Orario</span><b>${time || "Da definire"}</b></div></div></article>`;
  }).join("");
}

function numberedNotes(entries, ulClass = "") {
  return entries.map((n, i) => {
    const list = n.items.length
      ? `<ul${ulClass ? ` class="${ulClass}"` : ""}>${n.items.map((l) => `<li>${escapeHtml(l.text)}</li>`).join("")}</ul>`
      : "";
    return `<li><i>${pad(i + 1)}</i><div><h3>${escapeHtml(n.title)}</h3>${list}</div></li>`;
  }).join("");
}

// Mappa geografica in stile luxury: carta naturale (Natural Earth), tracciato
// dorato sottile e tappe numerate con etichette in corsivo.
function luxuryMapSvg(locations) {
  const points = routePointsFromList((locations || []).map(normalizeLocation).filter(Boolean));
  if (!points.markers.length) return "";

  return buildTravelMapSvg(points, {
    size: 400,
    seaFill: "var(--deep)",
    landFill: "var(--bg)",
    coastStroke: "rgba(156,127,77,.5)",
    lakeFill: "rgba(156,127,77,.18)",
    lakeLabelFill: "var(--gold)",
    borderStroke: "rgba(122,114,102,.4)",
    borderDisputedStroke: "rgba(156,127,77,.4)",
    cityDotFill: "#b39b6e",
    cityLabelFill: "var(--mute)",
    routeStroke: "var(--gold)",
    routeCasing: "rgba(156,127,77,.16)",
    routeWidth: 1.6,
    routeDash: "1 7",
    markerRing: "var(--gold)",
    markerBg: "var(--bg)",
    markerText: "var(--gold)",
    markerRadius: 10,
    markerStrokeWidth: 1.4,
    markerTextSize: 9,
    markerTextWeight: 500,
    labelFill: "var(--ink)",
    labelSize: 17,
    labelWeight: 400,
    labelFont: "'Cormorant Garamond',Georgia,serif",
    labelTransform: "none",
    labelLetterSpacing: ".01em",
    labelStroke: "var(--bg)",
    labelStrokeWidth: 4,
  });
}

// ---------- helper del template "fun" ----------

// Etichette di riserva per le categorie usate dal design fun ma non presenti
// necessariamente in CATEGORIES (es. "natura" nel file originale).
const FUN_CATEGORY_LABELS = {
  cultura: "Cultura",
  natura: "Natura",
  mare: "Mare",
  citta: "Città",
  trasferimento: "Trasferimento",
  animali: "Animali",
  avventura: "Avventura",
};

function funTitleMarkup(raw) {
  const title = String(raw || "").trim() || "Il mio viaggio";
  const amp = title.match(/^(.+?)\s*&\s*(.+)$/);
  if (amp) {
    return `${escapeHtml(amp[1])}<br><em>&amp;</em><span class="o">${escapeHtml(amp[2])}</span>`;
  }
  const dash = title.match(/^(.+?)\s+[–—]\s+(.+)$/);
  if (dash) return `${escapeHtml(dash[1])}<br><em>${escapeHtml(dash[2])}</em>`;
  const colon = title.match(/^(.+?):\s*(.+)$/);
  if (colon) return `${escapeHtml(colon[1])}<br><em>${escapeHtml(colon[2])}</em>`;
  return escapeHtml(title);
}

function funDateChip(d) {
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toUpperCase()}`;
}

function funRangeLabel(fd, ld) {
  if (!fd || !ld) return "Date da definire";
  const left = funDateChip(fd);
  const right = funDateChip(ld);
  if (toISO(fd) === toISO(ld)) return left;
  if (fd.getFullYear() === ld.getFullYear()) return `${left} — ${right}`;
  return `${left} ${fd.getFullYear()} — ${right} ${ld.getFullYear()}`;
}

function funDayShort(d) {
  return `${WEEKDAYS_SHORT[(d.getDay() + 6) % 7]} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
}

function funDayLong(d) {
  return `${WEEKDAYS_LONG[d.getDay()].toLowerCase()} ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`;
}

function funGoogleMaps(p) {
  const lat = Number(p.lat);
  const lon = Number(p.lon ?? p.lng);
  if (Number.isFinite(lat) && Number.isFinite(lon)) {
    return `https://www.google.com/maps?q=${lat},${lon}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name || "")}`;
}

// Mappa geografica in stile fun: mari colorati (Natural Earth), confini marcati
// e tappe numerate con i colori pastello del template.
function funMapSvg(locations) {
  const points = routePointsFromList((locations || []).map(normalizeLocation).filter(Boolean));
  if (!points.markers.length) return "";

  return buildTravelMapSvg(points, {
    size: 400,
    seaFill: "var(--sea)",
    landFill: "var(--card)",
    coastStroke: "rgba(27,26,23,.55)",
    lakeFill: "var(--sea)",
    lakeLabelFill: "var(--teal)",
    borderStroke: "rgba(27,26,23,.35)",
    borderDisputedStroke: "rgba(27,26,23,.25)",
    cityDotFill: "var(--pap)",
    cityLabelFill: "var(--mute)",
    routeStroke: "var(--ink)",
    routeCasing: "rgba(255,250,240,.9)",
    routeWidth: 3,
    routeDash: "2 9",
    markerRing: "var(--ink)",
    markerBgs: ["#ffc531", "#ff6b35", "#d6ef5c", "#ffb3c7", "#cdbcff"],
    markerText: "#1b1a17",
    markerRadius: 14,
    markerStrokeWidth: 2.5,
    markerTextSize: 13,
    markerTextWeight: 800,
    labelFill: "var(--ink)",
    labelSize: 16,
    labelWeight: 800,
    labelFont: "'Bricolage Grotesque',system-ui,sans-serif",
    labelTransform: "none",
    labelLetterSpacing: ".01em",
    labelStroke: "var(--card)",
    labelStrokeWidth: 4,
  });
}

const EXPORT_ICON_DEFAULT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4V3z"/></svg>';

// Icone dedicate per le categorie di viaggio, usate nell'infografica "Stile del viaggio" dell'export.
const CATEGORY_ICON_SVGS = {
  citta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 21v-4h6v4"/><path d="M9 7h.01M9 11h.01M15 7h.01M15 11h.01"/></svg>',
  mare: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"/><path d="M2 15c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0"/></svg>',
  cultura: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V10M9 21V10M15 21V10M19 21V10"/><path d="M2 10l10-6 10 6"/></svg>',
  animali: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="9" r="1.6"/><circle cx="12" cy="6.5" r="1.6"/><circle cx="17" cy="9" r="1.6"/><path d="M12 12c-3 0-5 2-5 4.2 0 1.6 1.3 2.8 2.9 2.6.9-.1 1.4-.6 2.1-.6s1.2.5 2.1.6c1.6.2 2.9-1 2.9-2.6 0-2.2-2-4.2-5-4.2z"/></svg>',
  trasferimento: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a4 4 0 0 0 4-4 4 4 0 0 0-4-4H9a4 4 0 0 1-4-4 4 4 0 0 1 4-4h7"/></svg>',
  avventura: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15 9l-2 6-6 2 2-6z"/></svg>',
};

// Frecce di navigazione del template Red: stesso tracciato, speculari.
const RED_ARROW_RIGHT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>';
const RED_ARROW_LEFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6"/></svg>';

// Genera le parti dinamiche del documento. Il guscio HTML/CSS resta in
// src/lib/exportTemplateHtml.js: le parti restituite vengono sostituite ai
// segnaposto {{...}} dal renderExportTemplate.
//
// Parametri waves-specific (opzionali, usati solo dal template waves):
//   country, continent, description, difficulty, budget, bestPeriod, transport, sourceUrl
export function buildParts({
  tripTitle,
  days,
  extras,
  coverImageUrl,
  categories = CATEGORIES,
  country = "",
  continent = "",
  description = "",
  difficulty = "",
  budget = "",
  bestPeriod = "",
  transport = "",
  sourceUrl = "",
  brandName = "Tucano Travel",
}) {
  const brand = String(brandName || "Tucano Travel").trim() || "Tucano Travel";
  const brandEsc = escapeHtml(brand);
  const brandUpper = escapeHtml(brand.toUpperCase());
  const brandWords = brand.split(/\s+/).filter(Boolean);
  const brandLogo = brandWords.length > 1
    ? `${escapeHtml(brandWords[0].toLowerCase())}<i>${escapeHtml(brandWords.slice(1).join(" ").toLowerCase())}</i>`
    : `<i>${escapeHtml(brand.toLowerCase())}</i>`;
  const brandFooterTitle = brandWords.length > 1
    ? `${escapeHtml(brandWords[0])}<br><em>${escapeHtml(brandWords.slice(1).join(" "))}.</em>`
    : `<em>${brandEsc}.</em>`;
  const brandCoverFallback = brandWords.length > 1
    ? `${escapeHtml(brandWords[0])}<br><em>${escapeHtml(brandWords.slice(1).join(" "))}</em>`
    : `<em>${brandEsc}</em>`;
  const sortedDayEntries = Object.entries(days || {}).sort(([a], [b]) => (a < b ? -1 : 1));
  const sharedFlightEntries = flightEntriesFromExtras(extras);
  const sharedNoteEntries = noteEntriesFromExtras(extras);

  let dateRangeLabel = "";
  if (sortedDayEntries.length) {
    const firstIso = sortedDayEntries[0][0];
    const lastIso = sortedDayEntries[sortedDayEntries.length - 1][0];
    const fd = fromISO(firstIso), ld = fromISO(lastIso);
    const nDays = sortedDayEntries.length;
    const dayLabel = nDays === 1 ? "1 giorno" : `${nDays} giorni`;
    const sameMonth = fd.getMonth() === ld.getMonth() && fd.getFullYear() === ld.getFullYear();
    if (firstIso === lastIso) {
      dateRangeLabel = `${fd.getDate()} ${MONTHS[fd.getMonth()].toLowerCase()} ${fd.getFullYear()} · ${dayLabel}`;
    } else if (sameMonth) {
      dateRangeLabel = `${fd.getDate()} – ${ld.getDate()} ${MONTHS[fd.getMonth()].toLowerCase()} ${fd.getFullYear()} · ${dayLabel}`;
    } else {
      dateRangeLabel = `${fd.getDate()} ${MONTHS[fd.getMonth()].slice(0, 3).toLowerCase()} – ${ld.getDate()} ${MONTHS[ld.getMonth()].slice(0, 3).toLowerCase()} ${ld.getFullYear()} · ${dayLabel}`;
    }
  }

  const dayBlocks = sortedDayEntries.map(([iso, entry], i) => {
    const d = fromISO(iso);
    const cats = (entry.categories || []).map((cid) => categories.find((c) => c.id === cid)).filter(Boolean);
    const accent = cats[0] ? cats[0].color : "#2E6F8E";
    const activities = entry.activities.filter((a) => a.trim());
    const hasImage = !!entry.image;
    const imgSide = i % 2 === 0 ? "img-right" : "img-left";
    return `
      <div class="tl-item">
        <div class="tl-rail">
          <div class="tl-node" style="background:${accent}"></div>
          <div class="tl-line"></div>
        </div>
        <div class="tl-content ${hasImage ? `has-image ${imgSide}` : ""}">
          <div class="tl-text">
            <p class="tl-date" style="color:${accent}">${WEEKDAYS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()} · Giorno ${i + 1}</p>
            ${entry.place ? `<h3>${escapeHtml(entry.place)}</h3>` : ""}
            ${cats.length ? `<div class="tags">${cats.map((c) => `<span class="tag" style="background:${c.color}1A;color:${c.color}">${escapeHtml(c.label)}</span>`).join("")}</div>` : ""}
            ${activities.length ? `<ul class="acts">${activities.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>` : `<p class="muted">Nessuna attività in programma</p>`}
            ${entry.accommodation ? `<p class="stay">🌙&nbsp; ${escapeHtml(entry.accommodation)}</p>` : ""}
          </div>
          ${hasImage ? `<div class="tl-image"><img src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.place || "")}" onerror="this.parentElement.style.display='none'"></div>` : ""}
        </div>
      </div>`;
  }).join("");

  // "Trasferimento" è un dato logistico, non uno stile di viaggio: non entra
  // nell'infografica "Stile del viaggio" e non influenza le percentuali.
  const EXCLUDED_FROM_BREAKDOWN = new Set(["trasferimento"]);
  const categoryCounts = {};
  sortedDayEntries.forEach(([, entry]) => {
    (entry.categories || []).forEach((cid) => {
      if (EXCLUDED_FROM_BREAKDOWN.has(cid)) return;
      categoryCounts[cid] = (categoryCounts[cid] || 0) + 1;
    });
  });

  const categoryTotals = Object.entries(categoryCounts)
    .map(([cid, count]) => {
      const cat = categories.find((c) => c.id === cid);
      if (!cat) return null;
      return { id: cid, label: cat.label, color: cat.color, count };
    })
    .filter(Boolean);
  const totalCategoryTags = categoryTotals.reduce((sum, c) => sum + c.count, 0);

  // Percentuali intere che sommano sempre esattamente 100: si arrotondano per
  // difetto e i punti mancanti vanno alle categorie con il resto maggiore.
  const categoryBreakdown = totalCategoryTags
    ? (() => {
        const rows = categoryTotals.map((c) => {
          const exact = (c.count / totalCategoryTags) * 100;
          return { ...c, pct: Math.floor(exact), remainder: exact - Math.floor(exact) };
        });
        let missing = 100 - rows.reduce((sum, c) => sum + c.pct, 0);
        [...rows]
          .sort((a, b) => b.remainder - a.remainder)
          .forEach((row) => {
            if (missing <= 0) return;
            row.pct += 1;
            missing -= 1;
          });
        return rows.sort((a, b) => b.pct - a.pct);
      })()
    : [];

  const categoryBreakdownBlock = categoryBreakdown.length
    ? `
  <p class="section-label">Stile del viaggio</p>
  <div class="cat-breakdown">
    ${categoryBreakdown.map((c) => `
      <div class="cat-row-item">
        <span class="cat-row-icon" style="color:${c.color}">${CATEGORY_ICON_SVGS[c.id] || EXPORT_ICON_DEFAULT}</span>
        <span class="cat-row-label">${escapeHtml(c.label)}</span>
        <div class="cat-row-bar"><span style="width:${c.pct}%;background:${c.color}"></span></div>
        <span class="cat-row-pct">${c.pct}%</span>
      </div>`).join("")}
  </div>`
    : "";

  const classicVoloSection = sharedFlightEntries.length
    ? `\n      <p class="section-label" id="volo">Volo</p>\n      <p class="classic-h">Il volo</p>\n      <p class="classic-sub">Riepilogo dei voli di andata e ritorno</p>\n      <div class="vfly">${ticketCards(sharedFlightEntries)}</div>`
    : "";

  const classicNoteSection = sharedNoteEntries.length
    ? `\n      <p class="section-label" id="note">Note</p>\n      <p class="classic-h">Le note</p>\n      <ol class="cnlist">${numberedNotes(sharedNoteEntries, "acts")}</ol>`
    : "";

  const classicCostCards = (extras || []).filter((extra) => extra.type === "costs").map((extra) => {
    const rows = (extra.lines || []).filter((l) => (l.desc || "").trim() || (l.value || "").trim());
    const total = rows.reduce((sum, l) => sum + (parseFloat(String(l.value).replace(",", ".")) || 0), 0);
    const fmt = (n) => new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" }).format(n);
    return `
        <div class="info-card cost-card">
          <div class="info-card-head">
            <p class="info-card-title">${escapeHtml(extra.title || "Costi")}</p>
          </div>
          ${rows.length ? `<table class="cost-table">${rows.map((l) => `<tr><td>${escapeHtml(l.desc)}</td><td class="val">${fmt(parseFloat(String(l.value).replace(",", ".")) || 0)}</td></tr>`).join("")}</table>` : `<p class="muted">Nessuna voce</p>`}
          <div class="cost-total"><span>Totale</span><span>${fmt(total)}</span></div>
        </div>`;
  }).join("");
  const classicCostsSection = classicCostCards
    ? `\n      <p class="section-label" id="costi">Costi</p>\n      <p class="classic-h">Il budget</p>\n      ${classicCostCards}`
    : "";

  const coverStyle = coverImageUrl
    ? `background: linear-gradient(180deg, rgba(28,67,63,.15) 0%, rgba(28,67,63,.82) 100%), url('${escapeHtml(coverImageUrl)}') center/cover no-repeat;`
    : `background: linear-gradient(135deg, #1F3A4D 0%, #2E6F8E 100%);`;

  // Sezione "Percorso": presente solo quando l'utente ha aggiunto la scheda Mappa.
  // La mappa è SVG inline generato dai luoghi della scheda: nessuna richiesta
  // esterna quando l'HTML viene aperto.
  const mapExtra = (extras || []).find((extra) => extra.type === "map");
  const mapSection = mapExtra
    ? (() => {
        const points = routePointsFromList(mapExtra.locations || []);
        if (!points.markers.length) return "";
        const svg = buildTravelMapSvg(points, { title: tripTitle || "" });
        return `<p class="section-label">Percorso</p><div class="map-frame">${svg}</div>`;
      })()
    : "";

  // Full map section for waves template (wraps SVG + route stops in a section)
  // Only rendered when a map extra exists AND has at least one valid location.
  let mapSectionFull = "";
  if (mapExtra) {
    const points = routePointsFromList(mapExtra.locations || []);
    if (points.markers.length > 0) {
      const svg = buildTravelMapSvg(points, { title: tripTitle || "" });
      mapSectionFull = `
<section id="map">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Itinerario sulla mappa</div>
      <h2 class="section-title serif">Rotta del viaggio</h2>
    </div>
    <div class="map-frame">${svg}</div>
    <p class="lede" style="text-align:left">Schema indicativo delle tappe, in ordine di visita.</p>
  </div>
</section>`;
    }
  }

  // --- Waves-specific parts ---

  const heroEyebrow = [continent, country].filter(Boolean).join(" · ") || "Itinerario di viaggio";

  const titleParts = (tripTitle || "Il mio viaggio").split("–").map((s) => s.trim());
  const heroSub = titleParts[1] || "";

  const nDays = sortedDayEntries.length;
  const heroNavRight = `${nDays} giorni · Itinerario`;

  const overviewTitle = heroSub ? `${titleParts[0]} — ${heroSub}` : tripTitle || "Il mio viaggio";

  const overviewFacts = [
    ["Durata", `${nDays} giorni`],
    ["Difficoltà", difficulty],
    ["Budget", budget],
    ["Periodo ideale", bestPeriod],
  ]
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<div class="fact"><div class="fkey">${escapeHtml(k)}</div><div class="fval">${escapeHtml(v)}</div></div>`
    )
    .join("");

  const overviewTransport = transport
    ? `<b>Trasporti — </b>${escapeHtml(transport)}`
    : "";

  const daystrip = sortedDayEntries
    .map(([, entry], i) => {
      const dayName = entry.place || "";
      return `<div class="daychip"><div class="dn">${String(i + 1).padStart(2, "0")}</div><div class="dp">${escapeHtml(dayName)}</div></div>`;
    })
    .join("");

  // --- Waves: volo, costi e note in sezioni dedicate ---
  const wavesVoloSection = sharedFlightEntries.length
    ? `
<section id="volo">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Volo</div>
      <h2 class="section-title serif">Il <i>volo</i></h2>
      <p class="lede">Riepilogo dei voli di andata e ritorno</p>
    </div>
    <div class="vfly">${ticketCards(sharedFlightEntries)}</div>
  </div>
</section>`
    : "";

  const costsHtml = (extras || [])
    .filter((e) => e.type === "costs")
    .map((e) => {
      const rows = (e.lines || [])
        .filter((l) => (l.desc || "").trim() || (l.value || "").trim())
        .map(
          (l) =>
            `<tr><td class="desc">${escapeHtml(l.desc)}</td><td class="val">${escapeHtml(l.value)}</td></tr>`
        )
        .join("");
      return `<div class="extra-block"><h3 class="extra-title serif">${escapeHtml(e.title || "Costi")}</h3><table class="costs">${rows}</table></div>`;
    })
    .join("");

  const wavesExtrasSection = costsHtml
    ? `
<section id="extras">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Costi</div>
      <h2 class="section-title serif">Costi del <i>viaggio</i></h2>
    </div>
    <div class="extras-stack">${costsHtml}</div>
  </div>
</section>`
    : "";

  const wavesNoteSection = sharedNoteEntries.length
    ? `
<section id="note">
  <div class="wrap">
    <div class="section-head">
      <div class="label">Note</div>
      <h2 class="section-title serif">Le <i>note</i></h2>
    </div>
    <ol class="nlist">${numberedNotes(sharedNoteEntries)}</ol>
  </div>
</section>`
    : "";

  const footerSrc = sourceUrl
    ? `Fonte itinerario · <a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener">${escapeHtml(sourceUrl.replace("https://", ""))}</a>`
    : "";

  // --- Luxury-specific parts ---

  const firstDay = sortedDayEntries.length ? fromISO(sortedDayEntries[0][0]) : null;
  const lastDay = sortedDayEntries.length ? fromISO(sortedDayEntries[sortedDayEntries.length - 1][0]) : null;

  let luxuryMetaDates = "Da definire";
  if (firstDay && lastDay) {
    if (toISO(firstDay) === toISO(lastDay)) {
      luxuryMetaDates = luxuryShortDate(firstDay);
    } else if (firstDay.getFullYear() === lastDay.getFullYear()) {
      luxuryMetaDates = `${luxuryShortDate(firstDay)} — ${luxuryShortDate(lastDay)}`;
    } else {
      luxuryMetaDates = `${luxuryShortDate(firstDay)} ${firstDay.getFullYear()} — ${luxuryShortDate(lastDay)} ${lastDay.getFullYear()}`;
    }
  }

  const luxuryYear = firstDay ? firstDay.getFullYear() : "";
  const luxurySeason = firstDay ? SEASONS[firstDay.getMonth()] : "";
  const luxuryBarRight = luxurySeason ? `Travel journal · ${luxurySeason} ${luxuryYear}` : "Travel journal";
  const luxuryEyebrow = luxuryYear
    ? `${brandEsc} ${luxuryYear}`
    : escapeHtml(continent || country || "Itinerario di viaggio");
  const luxuryMetaDuration = nDays ? `${nDays} ${nDays === 1 ? "giorno" : "giorni"}` : "—";
  const luxuryMetaCountry = escapeHtml(country || continent || "Il viaggio");
  const luxuryMetaCountryLabel = country ? "La destinazione" : continent ? "Il continente" : "Un solo viaggio";

  const luxuryLead = description ? `<p class="lead">${escapeHtml(description)}</p>` : "";

  // La copertina riempie l'arco della testata; la forma a cupola è affidata al
  // ritaglio CSS (border-radius + overflow:hidden), così resta identica a ogni larghezza.
  const luxuryCover = String(coverImageUrl || "").trim();
  const luxuryHeroArt = `<figure class="art-arch">
 ${luxuryCover ? `<img src="${escapeHtml(luxuryCover)}" alt="${escapeHtml(tripTitle || "Copertina del viaggio")}" onerror="this.style.display='none'">` : ""}
 <span class="art-fallback" aria-hidden="true">${brandCoverFallback}</span>
</figure>`;

  const luxuryStops = routeStopsFromEntries(sortedDayEntries);

  const luxuryRouteStops = luxuryStops.map((s, i) => {
    const d = fromISO(s.date);
    return `<article class="stop"><div class="n">${pad(i + 1)}</div><h3>${escapeHtml(s.name)}</h3><p>${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}</p></article>`;
  }).join("");
  const luxuryStopWord = luxuryStops.length === 1 ? "tappa" : "tappe";
  const luxuryStopCount = NUMBER_WORDS[luxuryStops.length] || String(luxuryStops.length);
  const luxuryRouteSection = luxuryStops.length
    ? `
 <section>
  <div class="sh"><div><span class="lbl">Il percorso</span><h2>Un viaggio, <i>${luxuryStopCount} ${luxuryStopWord}</i></h2></div><p>Le tappe che compongono l'itinerario, nell'ordine in cui le vivremo.</p></div>
  <div class="route">${luxuryRouteStops}</div>
 </section>`
    : "";

  const luxuryDays = sortedDayEntries.map(([iso, entry]) => {
    const d = fromISO(iso);
    const place = String(entry.place || "").trim().replace(/\s*(?:->|→)\s*/g, " → ");
    const activities = (entry.activities || []).filter((a) => String(a || "").trim());
    const cats = (entry.categories || [])
      .map((cid) => (categories.find((c) => c.id === cid) || {}).label)
      .filter(Boolean);
    return `<article class="day">
 <div class="dl"><div class="no">${pad(d.getDate())}</div><small>${WEEKDAYS_LONG[d.getDay()]} · ${MONTHS[d.getMonth()].toLowerCase()}</small></div>
 <div class="dr">
  ${place ? `<h3>${escapeHtml(place)}</h3>` : ""}
  ${activities.length ? `<ul>${activities.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>` : `<p class="muted">Nessuna attività in programma</p>`}
  ${cats.length ? `<div class="cat">${cats.map((c) => escapeHtml(c)).join(" · ")}</div>` : ""}
  ${entry.accommodation ? `<div class="stay"><span>Alloggio</span>${escapeHtml(entry.accommodation)}</div>` : ""}
 </div>
</article>`;
  }).join("") || `<p class="muted">Nessuna giornata pianificata.</p>`;

  const luxuryMapExtra = (extras || []).find((extra) => extra.type === "map");
  const luxuryLocations = luxuryMapExtra
    ? (luxuryMapExtra.locations || []).map(normalizeLocation).filter(Boolean)
    : [];
  let luxuryMapSection = "";
  if (luxuryLocations.length) {
    const placeList = luxuryLocations.map((l, i) => {
      return `<div class="p"><i>${pad(i + 1)}</i><div><strong>${escapeHtml(l.name || "Tappa")}</strong><small>${luxuryCoordLabel(l)}</small></div></div>`;
    }).join("");
    luxuryMapSection = `
 <section>
  <div class="sh"><div><span class="lbl">Geografia</span><h2>Sulla <i>mappa</i></h2></div><p>La sequenza mostra le tappe principali del percorso.</p></div>
  <div class="mapgrid"><div class="mapbox">${luxuryMapSvg(luxuryLocations)}</div><div class="pl">${placeList}</div></div>
 </section>`;
  }

  const luxuryCostRows = costRowsFromExtras(extras);
  let luxuryBudgetSection = "";
  if (luxuryCostRows.length) {
    const total = luxuryCostRows.reduce((sum, l) => sum + euroNumber(l.value), 0);
    const totalText = total > 0 ? `<sup>€</sup>${euroFormat(total)}` : "—";
    const budgetRows = luxuryCostRows
      .map((l) => `<div><span>${escapeHtml(l.desc)}</span><b>${escapeHtml(l.value)}</b></div>`)
      .join("") + (total > 0 ? `<div><span>Stima complessiva</span><b>€ ${euroFormat(total)}</b></div>` : "");
    luxuryBudgetSection = `
 <section>
  <div class="sh" style="margin-bottom:40px"><div><span class="lbl">Investimento</span><h2>Il <i>budget</i></h2></div></div>
  <div class="bud">
   <div><span class="lbl">Budget indicativo a persona</span><div class="fig">${totalText}</div><p>Stima indicativa a persona. Il costo effettivo dipenderà da prenotazioni, stagione e scelte delle strutture.</p></div>
   <div class="tb">${budgetRows}</div>
  </div>
  <p class="note">Le voci riprendono la scheda Costi dell'itinerario.</p>
 </section>`;
  }

  const luxuryVoloSection = sharedFlightEntries.length
    ? `
 <section id="volo">
  <div class="sh"><div><span class="lbl">Trasferimenti</span><h2>Il <i>volo</i></h2></div><p>Riepilogo dei voli di andata e ritorno</p></div>
  <div class="vfly">${ticketCards(sharedFlightEntries)}</div>
 </section>`
    : "";

  const luxuryNoteSection = sharedNoteEntries.length
    ? `
 <section id="note">
  <div class="sh"><div><span class="lbl">Da tenere a mente</span><h2>Le <i>note</i></h2></div><p>Indicazioni pratiche per affrontare il viaggio con serenità.</p></div>
  <ol class="nlist">${numberedNotes(sharedNoteEntries)}</ol>
 </section>`
    : "";
  const luxuryFooterRange = firstDay && lastDay ? luxuryMonthYearRange(firstDay, lastDay) : "";
  const luxuryFooterLine = [escapeHtml(tripTitle || "Il mio viaggio"), brandEsc, escapeHtml(luxuryFooterRange)].filter(Boolean).join(" · ");

  // --- Fun-specific parts ---

  const funStops = routeStopsFromEntries(sortedDayEntries);
  const funYear = firstDay ? firstDay.getFullYear() : "";
  const funSeason = firstDay ? SEASONS[firstDay.getMonth()] : "";
  const funKicker = funSeason ? `✦ Travel journal · ${funSeason} ${funYear}` : "✦ Travel journal";
  const funTitle = funTitleMarkup(tripTitle);
  const funDateRange = funRangeLabel(firstDay, lastDay);
  const funDuration = nDays ? `${nDays} ${nDays === 1 ? "giorno" : "giorni"}` : "—";

  const funMapLocations = mapExtra
    ? (mapExtra.locations || []).filter((l) => l && String(l.name || "").trim())
    : [];
  const funGeoLocations = funMapLocations.map(normalizeLocation).filter(Boolean);
  const funCountries = funStops.length ? `${funStops.length} ${funStops.length === 1 ? "tappa" : "tappe"}` : "—";

  let funLeadText = String(description || "").trim();
  if (!funLeadText && funStops.length && nDays) {
    const names = [...new Set(funStops.map((s) => s.name).filter(Boolean))];
    let where = "";
    if (names.length === 1) {
      where = `a ${names[0]}`;
    } else if (names.length > 1) {
      // Scegli 2 o 3 destinazioni a caso (tutte se sono solo 2), mantenendo
      // l'ordine in cui compaiono nell'itinerario.
      const count = names.length >= 3 ? 2 + Math.floor(Math.random() * 2) : names.length;
      const indices = names.map((_, i) => i);
      for (let i = indices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      const picked = indices.slice(0, count).sort((a, b) => a - b).map((i) => names[i]);
      const list = picked.length === 2
        ? `${picked[0]} e ${picked[1]}`
        : `${picked.slice(0, -1).join(", ")} e ${picked[picked.length - 1]}`;
      where = `tra ${list}`;
    }
    if (where) funLeadText = `Un itinerario di ${nDays} ${nDays === 1 ? "giorno" : "giorni"} ${where}.`;
  }
  const funLead = funLeadText ? `<p class="lead">${escapeHtml(funLeadText)}</p>` : "";

  // La copertina riempie l'arco della testata; la forma a cupola è affidata al
  // ritaglio CSS (border-radius + overflow:hidden), così resta identica a ogni larghezza.
  const funCover = String(coverImageUrl || "").trim();
  const funArch = `<div class="arch">
 ${funCover ? `<img src="${escapeHtml(funCover)}" alt="${escapeHtml(tripTitle || "Copertina del viaggio")}" onerror="this.style.display='none'">` : ""}
 <span class="arch-fallback" aria-hidden="true">${brandCoverFallback}</span>
</div>`;

  const funBadgeText = `${brandUpper}${funYear ? ` ${funYear}` : ""} · ${brandUpper}${funYear ? ` ${funYear}` : ""} ·`;
  const funHeroArt = `${funArch}
<svg class="badge" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="fun-badge-circle" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"/></defs><circle cx="60" cy="60" r="58" fill="#d6ef5c" stroke="#1b1a17" stroke-width="3"/><text font-family="Bricolage Grotesque,sans-serif" font-weight="800" font-size="13.5" letter-spacing="2" fill="#1b1a17"><textPath href="#fun-badge-circle">${funBadgeText}</textPath></text><text x="60" y="70" text-anchor="middle" font-size="30">🌴</text></svg>
<span class="sticker" style="right:20px;bottom:-14px;transform:rotate(-10deg)">✈️</span>`;

  const funMarqueeBits = `${funStops.map((s) => `${escapeHtml(s.name)}<span>✦</span>`).join("")}${brandEsc}${funYear ? ` ${funYear}` : ""}<span>✦</span>`;
  const funMarquee = funMarqueeBits.repeat(2);

  const funStopWord = funStops.length === 1 ? "tappa" : "tappe";
  const funStopCount = NUMBER_WORDS[funStops.length] || String(funStops.length);
  const funRouteStops = funStops.map((s, i) => {
    const d = fromISO(s.date);
    const hasPhoto = !!s.image;
    const photoStyle = hasPhoto
      ? ` style="background-image:linear-gradient(to top, rgba(27,26,23,.72) 0%, rgba(27,26,23,.18) 55%, rgba(27,26,23,.08) 100%), url('${escapeHtml(s.image)}'); background-size:cover; background-position:center;"`
      : "";
    return `<article class="stop${hasPhoto ? " has-photo" : ""}"${photoStyle}><div class="n">${pad(i + 1)}</div><h3>${escapeHtml(s.name)}</h3><p>${funDayLong(d)}</p></article>`;
  }).join("");
  const funRouteSection = funStops.length
    ? `
 <section id="route">
  <div class="sh"><h2>Un viaggio,<br><em>${funStopCount} ${funStopWord}</em></h2><p>Le tappe principali, nell'ordine in cui le vivremo.</p></div>
  <div class="rail">${funRouteStops}</div>
 </section>`
    : "";

  const funDays = sortedDayEntries.map(([iso, entry], i) => {
    const d = fromISO(iso);
    const place = String(entry.place || "").trim().replace(/\s*(?:->|→)\s*/g, " → ");
    const activities = (entry.activities || []).filter((a) => String(a || "").trim());
    const cats = (entry.categories || []).filter(Boolean);
    const labels = cats.map((cid) => {
      const cat = categories.find((c) => c.id === cid);
      return cat ? cat.label : (FUN_CATEGORY_LABELS[cid] || cid);
    });
    const dayClass = cats.length && ["cultura", "natura", "mare", "citta", "trasferimento", "animali", "avventura"].includes(cats[0])
      ? cats[0]
      : "none";
    return `<article class="day ${dayClass}">
 <span class="day-count" aria-label="Giorno ${i + 1} del viaggio">${i + 1}</span>
 <div class="dn"><b>${d.getDate()}</b><span>${WEEKDAYS_LONG[d.getDay()]}</span></div>
 <h3>${escapeHtml(place || "Tappa")}</h3>
 ${activities.length ? `<ul>${activities.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>` : `<p class="muted">Nessuna attività in programma</p>`}
 ${entry.accommodation ? `<p class="stay"><span>Alloggio</span>${escapeHtml(entry.accommodation)}</p>` : ""}
 ${labels.length ? `<div class="tg">${labels.map((label) => `<i>${escapeHtml(label)}</i>`).join("")}</div>` : ""}
</article>`;
  }).join("") || `<p class="muted">Nessuna giornata pianificata.</p>`;

  let funMapSection = "";
  if (funMapLocations.length) {
    const list = funMapLocations.map((p, i) => {
      const fullName = String(p.name || "Tappa").trim();
      const name = fullName.split(",")[0].trim() || "Tappa";
      const rest = fullName.split(",").slice(1).join(",").trim();
      return `<a href="${escapeHtml(funGoogleMaps(p))}" target="_blank" rel="noopener"><b>${i + 1}</b><div><strong>${escapeHtml(name)}</strong><small>${escapeHtml(rest || "Apri su Google Maps")} ↗</small></div></a>`;
    }).join("");
    const svg = funMapSvg(funGeoLocations);
    funMapSection = `
 <section id="map">
  <div class="sh"><h2>Sulla <em>mappa</em></h2><p>La sequenza mostra le tappe principali del percorso. Tocca una località per aprirla su Google Maps.</p></div>
  ${svg ? `<div class="mapbox"><div class="mapcard">${svg}</div><div class="list">${list}</div></div>` : `<div class="mapbox" style="grid-template-columns:1fr"><div class="list">${list}</div></div>`}
 </section>`;
  }

  const funCostRows = costRowsFromExtras(extras);
  let funBudgetSection = "";
  if (funCostRows.length) {
    const total = funCostRows.reduce((sum, l) => sum + euroNumber(l.value), 0);
    const totalText = total > 0 ? `€ ${euroFormat(total)}` : "—";
    const rows = funCostRows
      .map((l) => `<div class="row"><span>${escapeHtml(l.desc)}</span><b>${escapeHtml(l.value)}</b></div>`)
      .join("") + (total > 0 ? `<div class="row"><span>Stima complessiva</span><b>€ ${euroFormat(total)}</b></div>` : "");
    funBudgetSection = `
 <section id="budget">
  <div class="sh"><h2>Il <em>budget</em></h2></div>
  <div class="bud">
   <div class="big"><small>Budget indicativo a persona</small><strong>${totalText}</strong><p>Stima centrale per il viaggio. Il costo effettivo dipenderà da prenotazioni, stagione e scelte delle strutture.</p></div>
   <div class="rows">${rows}</div>
  </div>
  <p class="note">Le voci riprendono la scheda Costi dell'itinerario.</p>
 </section>`;
  }

  const funVoloSection = sharedFlightEntries.length
    ? `
  <section id="volo">
   <div class="sh"><h2>Il <em>volo</em></h2><p>Riepilogo dei voli di andata e ritorno</p></div>
   <div class="vfly">${ticketCards(sharedFlightEntries)}</div>
  </section>`
    : "";

  const funNoteSection = sharedNoteEntries.length
    ? `
  <section id="note">
   <div class="sh"><h2>Le <em>note</em></h2><p>Indicazioni pratiche per affrontare il viaggio con serenità.</p></div>
   <ol class="nlist">${numberedNotes(sharedNoteEntries)}</ol>
  </section>`
    : "";
  const funFooterRange = firstDay && lastDay ? luxuryMonthYearRange(firstDay, lastDay) : "";
  const funFooterLine = [escapeHtml(tripTitle || "Il mio viaggio"), brandEsc, escapeHtml(funFooterRange)].filter(Boolean).join(" · ");

  // --- Red-specific parts ---
  const redTitleRaw = String(tripTitle || "Il mio viaggio").trim();
  const redPartsTitle = redTitleRaw.split(/\s*(?:&|—|–)\s*/).filter(Boolean);
  const redTitle = redPartsTitle.length > 1
    ? `${escapeHtml(redPartsTitle[0].toUpperCase())} &amp;<br>${escapeHtml(redPartsTitle.slice(1).join(" & ").toUpperCase())}`
    : escapeHtml(redTitleRaw.toUpperCase());
  const redFooterTitle = redPartsTitle.length > 1
    ? `${escapeHtml(redPartsTitle[0].toUpperCase())} &amp;<br><em>${escapeHtml(redPartsTitle.slice(1).join(" & ").toUpperCase())}</em>`
    : `<em>${escapeHtml(redTitleRaw.toUpperCase())}</em>`;
  const redCover = String(coverImageUrl || "").trim();
  const redCoverShot = redCover
    ? `<img src="${escapeHtml(redCover)}" alt="${escapeHtml(tripTitle || "Copertina del viaggio")}">`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M3 17l5-5 4 4 3-3 6 6"/></svg>INSERISCI QUI<br>LA TUA FOTO`;
  const redLeadText = String(description || "").trim();
  const redLead = redLeadText ? `<p class="sm">${escapeHtml(redLeadText)}</p>` : "";
  const redFactsParts = [];
  if (sortedDayEntries.length) {
    const rfd = fromISO(sortedDayEntries[0][0]);
    const rld = fromISO(sortedDayEntries[sortedDayEntries.length - 1][0]);
    const rfmt = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toUpperCase()}`;
    redFactsParts.push(`${rfmt(rfd)} — ${rfmt(rld)}`);
    redFactsParts.push(`${nDays} ${nDays === 1 ? "GIORNO" : "GIORNI"}`);
  }
  if (country) {
    const cc = country.split(/[,/&]+/).map((s) => s.trim()).filter(Boolean).length || 1;
    redFactsParts.push(`${cc} ${cc === 1 ? "PAESE" : "PAESI"}`);
  }
  const redFacts = redFactsParts.join(" · ") || "ITINERARIO";

  const redCards = funStops.map((s) => {
    const d = fromISO(s.date);
    const dateLabel = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
    const dayNum = String(d.getDate());
    const monthShort = MONTHS[d.getMonth()].slice(0, 3).toUpperCase();
    const photo = s.image
      ? `<div class="slot"><img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.name)}"></div><span class="t">${escapeHtml(s.name)}</span><span class="p">${escapeHtml(dateLabel)}</span>`
      : `<div class="slot noimg"><div class="date-big"><span class="date-day">${escapeHtml(dayNum)}</span><span class="date-month">${escapeHtml(monthShort)}</span></div></div><span class="t">${escapeHtml(s.name)}</span>`;
    return `<article class="it"><div class="ph${s.image ? "" : " noimg"}">${photo}</div><p>${escapeHtml(s.name)}</p></article>`;
  }).join("");
  const redRouteCardsSection = funStops.length ? `
<section class="panel" id="tappe">
 <div class="cur"><h2>LE TAPPE<br>DEL VIAGGIO</h2><div><div class="red-scroll-btns"><button class="ar" id="nx-prev" aria-label="Indietro">${RED_ARROW_LEFT}</button><button class="ar" id="nx" aria-label="Avanti">${RED_ARROW_RIGHT}</button></div></div></div>
 <div class="rail" id="rail">${redCards}</div>
</section>` : "";

  const redRouteItems = funStops.map((s, i) => `<li><i>${pad(i + 1)}</i>${escapeHtml(s.name)}<span>${escapeHtml(country || "")}</span></li>`).join("");
  const redMapSvg = funMapLocations.length ? (() => {
    const points = routePointsFromList(funMapLocations.map(normalizeLocation).filter(Boolean));
    if (!points.markers.length) return "";
    return buildTravelMapSvg(points, {
      size: 420,
      title: "",
      seaFill: "#d93a2a",
      landFill: "#f7f5ee",
      coastStroke: "rgba(247,245,238,.55)",
      lakeFill: "#e24a3d",
      lakeLabelFill: "#f7f5ee",
      borderStroke: "rgba(31,31,31,.18)",
      borderDisputedStroke: "rgba(31,31,31,.12)",
      cityDotFill: "#f7f5ee",
      cityLabelFill: "#f7f5ee",
      routeStroke: "#1f1f1f",
      routeCasing: "rgba(247,245,238,.95)",
      routeWidth: 3,
      routeDash: "2 8",
      markerRing: "#f7f5ee",
      markerBgs: ["#1f1f1f", "#1f1f1f", "#1f1f1f", "#1f1f1f", "#1f1f1f"],
      markerText: "#f7f5ee",
      markerRadius: 14,
      markerStrokeWidth: 2.5,
      markerTextSize: 12,
      markerTextWeight: 800,
      labelFill: "#f7f5ee",
      labelSize: 15,
      labelWeight: 800,
      labelFont: "'Archivo',Arial,sans-serif",
      labelTransform: "uppercase",
      labelLetterSpacing: ".02em",
      labelStroke: "#d93a2a",
      labelStrokeWidth: 4,
    });
  })() : "";
  const redRouteSection = (mapExtra && funMapLocations.length) ? `
<section class="panel dark" id="rotta">
 <div><h2>LA<br>ROTTA</h2><div class="sm">${escapeHtml(nDays ? `${nDays} ${nDays === 1 ? "giorno" : "giorni"}, un solo viaggio` : "Un solo viaggio")}</div><div class="dl"><span class="lab">DESTINAZIONI</span><ol>${redRouteItems}</ol></div></div>
 <div class="stack">
  <div id="map" class="red-map">${redMapSvg}</div>
 </div>
</section>` : "";

  const redDays = sortedDayEntries.map(([iso, entry], idx) => {
    const d = fromISO(iso);
    const place = String(entry.place || "").trim().replace(/\s*(?:->|→)\s*/g, " → ");
    const activities = (entry.activities || []).filter((a) => String(a || "").trim());
    const cats = (entry.categories || []).filter(Boolean);
    const dayLabel = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
    return `<details${idx === 0 ? " open" : ""}><summary><span class="d">${escapeHtml(dayLabel)}</span><b>${escapeHtml(place || "Tappa")}</b></summary>${activities.length ? `<ul>${activities.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>` : ""}${cats.length ? `<div class="cat">${cats.map((c) => escapeHtml(c)).join(" · ")}</div>` : ""}</details>`;
  }).join("");
  const dayImages = sortedDayEntries
    .map(([iso, entry]) => {
      const src = String(entry.image || "").trim();
      if (!src) return null;
      const d = fromISO(iso);
      const place = String(entry.place || "").trim().replace(/\s*(?:->|→)\s*/g, " → ");
      const label = place || `${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()}`;
      return { src, label };
    })
    .filter(Boolean);
  const galleryImages = (() => {
    const out = [];
    const seen = new Set();
    const push = (src, label) => {
      const v = String(src || "").trim();
      if (!v || seen.has(v)) return;
      seen.add(v);
      out.push({ src: v, label: label || "" });
    };
    push(redCover, tripTitle || "Copertina");
    dayImages.forEach((img) => push(img.src, img.label));
    return out;
  })();
  const redGallerySlides = galleryImages.length
    ? galleryImages.map((img, i) => `<img class="big-slide${i === 0 ? " active" : ""}" src="${escapeHtml(img.src)}" alt="${escapeHtml(img.label)}" loading="${i === 0 ? "eager" : "lazy"}">`).join("")
    : `<div class="slot" style="inset:0;position:absolute"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M3 17l5-5 4 4 3-3 6 6"/></svg><span>INSERISCI QUI<br>LA TUA FOTO</span></div>`;
  const redGallerySeg = galleryImages.length > 1
    ? `<div class="seg" id="big-seg">${galleryImages.map((_, i) => `<i class="${i === 0 ? "on" : ""}" data-idx="${i}"></i>`).join("")}</div>`
    : (galleryImages.length === 1 ? `<div class="seg" id="big-seg"><i class="on" data-idx="0"></i></div>` : "");
  const redGalleryNav = galleryImages.length > 1
    ? `<button class="big-nav prev" id="big-prev" aria-label="Foto precedente">${RED_ARROW_LEFT}</button><button class="big-nav next" id="big-next" aria-label="Foto successiva">${RED_ARROW_RIGHT}</button>`
    : "";
  const redDayRange = sortedDayEntries.length ? (() => {
    const fd = fromISO(sortedDayEntries[0][0]); const ld = fromISO(sortedDayEntries[sortedDayEntries.length - 1][0]);
    return `dal ${fd.getDate()} ${MONTHS[fd.getMonth()].toLowerCase()} al ${ld.getDate()} ${MONTHS[ld.getMonth()].toLowerCase()}`;
  })() : "";
  const redDaysSection = sortedDayEntries.length ? `
<section class="panel" id="giorni">
 <div class="days">
  <div><h2>GIORNO<br>PER GIORNO</h2><p class="sm">Le tappe e le attività dell\u2019itinerario ${brandEsc}${redDayRange ? `, ${escapeHtml(redDayRange)}` : ""}.</p><div id="days">${redDays}</div></div>
  <div class="big" id="big">${redGallerySlides}${redGallerySeg}${redGalleryNav}</div>
 </div>
</section>` : "";

  const redBudgetRows = costRowsFromExtras(extras);
  const redBudgetTotal = redBudgetRows.reduce((sum, r) => sum + euroNumber(r.value), 0);
  const redBudgetFigure = redBudgetTotal > 0 ? `€ ${euroFormat(redBudgetTotal)}` : "—";
  const redBudgetSection = redBudgetRows.length ? `
<section class="panel" id="budget">
 <div class="bud">
  <div><h2>BUDGET</h2><div class="fig">${redBudgetFigure}</div><p class="sm">Budget indicativo per il viaggio. Il costo effettivo dipenderà da prenotazioni e scelte delle strutture.</p></div>
  <div class="bl">${redBudgetRows.map((r) => `<div><span>${escapeHtml(r.desc)}</span><b>${escapeHtml(r.value)}</b></div>`).join("")}</div>
 </div>
</section>` : "";

  const redFlightItems = flightItemsFromExtras(extras);
  const redFlightHtml = redFlightItems.length
    ? `<div class="rxcard"><h3>Voli</h3><div class="rxflights">${redFlightItems.map((f) => `
      <div class="rxflight">
        <div class="rxflight-meta">${[f.number, f.airline].filter(Boolean).map((v) => escapeHtml(v)).join(" · ") || "Volo"}</div>
        <div class="rxflight-route">
          <span><strong>${escapeHtml(f.depCity) || "—"}</strong>${f.depTime ? `<em>${escapeHtml(f.depTime)}</em>` : ""}</span>
          <span class="rxarrow">→</span>
          <span><strong>${escapeHtml(f.arrCity) || "—"}</strong>${f.arrTime ? `<em>${escapeHtml(f.arrTime)}</em>` : ""}</span>
        </div>
      </div>`).join("")}</div></div>`
    : "";
  const redListBlocks = (extras || [])
    .filter((e) => e.type !== "costs" && e.type !== "map" && e.type !== "flight")
    .map((e) => {
      const meta = EXTRA_META.find((t) => t.id === e.type) || DEFAULT_EXTRA_META;
      const lines = (e.lines || []).filter((l) => String(l.text || "").trim());
      if (!lines.length) return "";
      const isPacking = e.type === "packing";
      return `<div class="rxcard"><h3>${escapeHtml(e.title || meta.label)}</h3><ul class="rxlist">${lines.map((l) => `<li>${isPacking ? `<span class="chk${l.done ? " done" : ""}"></span>` : `<span class="dot"></span>`}<span>${escapeHtml(l.text)}</span></li>`).join("")}</ul></div>`;
    })
    .join("");
  const redExtraBlocks = `${redFlightHtml}${redListBlocks}`;
  const redExtrasSection = redExtraBlocks
    ? `
<section class="panel" id="extras">
 <div><h2>PRIMA DI<br>PARTIRE</h2><p class="sm">Voli, note e indicazioni pratiche per affrontare il viaggio con serenità.</p></div>
 ${redExtraBlocks ? `<div class="rxgrid">${redExtraBlocks}</div>` : ""}
</section>`
    : "";


  // --- Indaco-specific parts ---
  const indacoTitleRaw = String(tripTitle || "Il mio viaggio").trim() || "Il mio viaggio";
  const indacoAmp = indacoTitleRaw.match(/^(.+?)\s*&\s*(.+)$/);
  const indacoDash = indacoTitleRaw.match(/^(.+?)\s+[–—]\s+(.+)$/);
  const indacoHeroTitle = indacoAmp
    ? `${escapeHtml(indacoAmp[1])}<br><i>&amp;</i>${escapeHtml(indacoAmp[2])}`
    : indacoDash
      ? `${escapeHtml(indacoDash[1])}<br><i>${escapeHtml(indacoDash[2])}</i>`
      : escapeHtml(indacoTitleRaw);

  const indacoFooterTitle = indacoAmp
    ? `${escapeHtml(indacoAmp[1])}<br><i>&amp;</i> ${escapeHtml(indacoAmp[2])}`
    : indacoDash
      ? `${escapeHtml(indacoDash[1])}<br><i>${escapeHtml(indacoDash[2])}</i>`
      : `<i>${escapeHtml(indacoTitleRaw)}</i>`;

  const indacoCover = String(coverImageUrl || "").trim();
  const indacoDayImages = sortedDayEntries.map(([, entry]) => String(entry.image || "").trim()).filter(Boolean);
  const indacoCollageImages = [indacoDayImages[0] || "", indacoCover || indacoDayImages[1] || "", indacoDayImages[2] || indacoDayImages[1] || ""];
  const indacoPhotoIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M3 17l5-5 4 4 3-3 6 6"/></svg>';
  const indacoCollage = [
    { cls: "circ", label: "Dettaglio", src: indacoCollageImages[0] },
    { cls: "arch", label: "Copertina", src: indacoCollageImages[1] },
    { cls: "pill", label: "Dettaglio", src: indacoCollageImages[2] },
  ].map((s) => `<div class="ph-slot ${s.cls}">${s.src ? `<img src="${escapeHtml(s.src)}" alt="${escapeHtml(s.label)}">` : `${indacoPhotoIcon}<span>${escapeHtml(s.label)}</span>`}</div>`).join("");

  const indacoIntro = description
    ? `<p class="intro">${escapeHtml(description)}</p>`
    : `<p class="intro">Un itinerario pensato per vivere ogni tappa con il giusto ritmo.</p>`;

  const indacoFactsParts = [];
  if (firstDay && lastDay) {
    const fmt = (d) => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
    indacoFactsParts.push(`${fmt(firstDay)} — ${fmt(lastDay)}`);
  }
  if (nDays) indacoFactsParts.push(`${nDays} ${nDays === 1 ? "giorno" : "giorni"}`);
  if (country) {
    const cc = country.split(/[,/&]+/).map((x) => x.trim()).filter(Boolean).length || 1;
    indacoFactsParts.push(`${cc} ${cc === 1 ? "paese" : "paesi"}`);
  }
  const indacoFacts = (indacoFactsParts.length ? indacoFactsParts : ["Itinerario"]).map((t) => `<span>${escapeHtml(t)}</span>`).join("");

  const indacoCards = funStops.map((s) => {
    const d = fromISO(s.date);
    const dateLabel = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
    const photo = s.image
      ? `<div class="slot"><img src="${escapeHtml(s.image)}" alt="${escapeHtml(s.name)}"></div>`
      : `<div class="slot">${indacoPhotoIcon}<span>Inserisci qui<br>la tua foto<br>${escapeHtml(s.name)}</span></div>`;
    return `<article class="it"><div class="ph">${photo}</div><span class="mono">${escapeHtml(dateLabel)}</span><h3>${escapeHtml(s.name)}</h3><p>${escapeHtml(country || "Tappa del viaggio")}</p></article>`;
  }).join("");
  const indacoRouteSection = funStops.length ? `
<section class="band" id="tappe">
 <div class="head"><h2>Le tappe<br><i>del viaggio</i></h2><p>Un viaggio, ${funStops.length === 1 ? "una sola tappa" : `${funStops.length} tappe`}. Da vivere senza fretta.</p></div>
 <div class="rail" id="rail">${indacoCards}</div>
 <div class="nav"><span class="bars" id="bars">${funStops.map((_, i) => `<i class="${i === 0 ? "on" : ""}" data-idx="${i}"></i>`).join("")}</span><div class="red-scroll-btns" style="display:flex;gap:8px"><button class="ar" id="nx-prev" aria-label="Indietro">${RED_ARROW_LEFT}</button><button class="ar" id="nx" aria-label="Avanti">${RED_ARROW_RIGHT}</button></div></div>
</section>` : "";

  const indacoDays = sortedDayEntries.map(([iso, entry], idx) => {
    const d = fromISO(iso);
    const place = String(entry.place || "").trim().replace(/\s*(?:->|→)\s*/g, " → ");
    const activities = (entry.activities || []).filter((a) => String(a || "").trim());
    const cats = (entry.categories || []).filter(Boolean);
    const dayLabel = `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
    return `<details${idx === 0 ? " open" : ""}><summary><span class="d">${escapeHtml(dayLabel)}</span><b>${escapeHtml(place || "Tappa")}</b></summary>${activities.length ? `<ul>${activities.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>` : ""}${cats.length ? `<div class="cat">${cats.map((c) => escapeHtml(c)).join(" · ")}</div>` : ""}</details>`;
  }).join("") || `<p class="muted">Nessuna giornata pianificata.</p>`;

  const indacoDaysIntro = (firstDay && lastDay)
    ? `Le tappe e le attività dell'itinerario ${brandEsc}, dal ${firstDay.getDate()} ${MONTHS[firstDay.getMonth()].toLowerCase()} al ${lastDay.getDate()} ${MONTHS[lastDay.getMonth()].toLowerCase()}.`
    : `Le tappe e le attività dell'itinerario ${brandEsc}.`;

  // Galleria con tutte le foto del viaggio (copertina + foto dei giorni, senza duplicati)
  const indacoGallerySlides = galleryImages.length
    ? galleryImages.map((img, i) => `<div class="big-slide slot"><img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.label)}" loading="${i === 0 ? "eager" : "lazy"}"></div>`).join("")
    : `<div class="big-slide slot">${indacoPhotoIcon}<span>Inserisci qui<br>la tua foto</span></div>`;
  const indacoGallerySeg = `<div class="big-seg" id="big-seg">${galleryImages.map((_, i) => `<i class="${i === 0 ? "on" : ""}" data-idx="${i}"></i>`).join("")}</div>`;
  const indacoGalleryNav = galleryImages.length > 1
    ? `<button class="big-nav prev" id="big-prev" aria-label="Foto precedente">${RED_ARROW_LEFT}</button><button class="big-nav next" id="big-next" aria-label="Foto successiva">${RED_ARROW_RIGHT}</button>`
    : "";
  const indacoGallery = `<div class="big-track" id="big-track">${indacoGallerySlides}</div>${indacoGallerySeg}${indacoGalleryNav}`;

  const indacoRouteItems = funStops.map((s, i) => `<li><i>${pad(i + 1)}</i>${escapeHtml(s.name)}<span>${escapeHtml(country || "")}</span></li>`).join("");
  const indacoMapSvg = funMapLocations.length ? (() => {
    const points = routePointsFromList(funMapLocations.map(normalizeLocation).filter(Boolean));
    if (!points.markers.length) return "";
    return buildTravelMapSvg(points, {
      size: 420,
      title: "",
      seaFill: "#f4a261",
      landFill: "#fffaf3",
      coastStroke: "rgba(27,42,82,.45)",
      lakeFill: "#f7c796",
      lakeLabelFill: "#1b2a52",
      borderStroke: "rgba(27,42,82,.18)",
      borderDisputedStroke: "rgba(27,42,82,.14)",
      cityDotFill: "#1b2a52",
      cityLabelFill: "#1b2a52",
      routeStroke: "#1b2a52",
      routeCasing: "rgba(255,250,243,.95)",
      routeWidth: 2.5,
      routeDash: "3 6",
      markerRing: "#1b2a52",
      markerBgs: ["#1b2a52", "#1b2a52", "#1b2a52", "#1b2a52", "#1b2a52"],
      markerText: "#fffaf3",
      markerRadius: 13,
      markerStrokeWidth: 2,
      markerTextSize: 11,
      markerTextWeight: 700,
      labelFill: "#1b2a52",
      labelSize: 14,
      labelWeight: 600,
      labelFont: "'Fraunces',Georgia,serif",
      labelTransform: "none",
      labelLetterSpacing: ".01em",
      labelStroke: "#f4a261",
      labelStrokeWidth: 4,
    });
  })() : "";
  const indacoRouteSummary = nDays ? `${nDays} ${nDays === 1 ? "giorno" : "giorni"}, un solo viaggio` : "Un solo viaggio";
  const indacoRottaSection = (funStops.length || indacoMapSvg) ? `
<section class="band rotta" id="rotta">
 <div><h2>La <i>rotta</i></h2><div class="mono" style="margin-top:16px">${escapeHtml(indacoRouteSummary)}</div>
  ${indacoRouteItems ? `<div class="dl"><span class="mono">Destinazioni</span><ol>${indacoRouteItems}</ol></div>` : ""}</div>
 <div class="stack">
  ${indacoMapSvg ? `<div class="mapcard"><h3>Segui la rotta</h3><div id="map">${indacoMapSvg}</div></div>` : ""}
 </div>
</section>` : "";

  const indacoCostRows = costRowsFromExtras(extras);
  const indacoBudgetSection = indacoCostRows.length ? (() => {
    const total = indacoCostRows.reduce((sum, l) => sum + euroNumber(l.value), 0);
    const totalText = total > 0 ? `<small>€</small>${euroFormat(total)}` : "—";
    const budgetRows = indacoCostRows
      .map((l) => `<div><span>${escapeHtml(l.desc)}</span><b>${escapeHtml(l.value)}</b></div>`)
      .join("") + (total > 0 ? `<div><span>Stima complessiva</span><b>€ ${euroFormat(total)}</b></div>` : "");
    return `
<section class="band budget" id="budget">
 <div class="bud">
  <div><h2>Il <i>budget</i></h2><div class="fig">${totalText}</div></div>
  <div class="bl">${budgetRows}</div>
 </div>
</section>`;
  })() : "";

  // Volo: biglietti staccabili con la grafica del template Indaco
  const indacoFlySvg = `<svg class="fly" viewBox="0 0 320 120" aria-hidden="true"><circle cx="8" cy="108" r="4" fill="var(--gold)"/><path d="M8 108Q150 -12 296 44" fill="none" stroke="var(--gold)" stroke-width="1.5" stroke-dasharray="3 7" stroke-linecap="round" opacity=".7"/><g transform="translate(296 44) rotate(109) scale(2.1) translate(-12 -12)" fill="var(--sun)" stroke="#1b2a52" stroke-width=".9" stroke-linejoin="round"><path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></g></svg>`;
  const indacoFlightEntries = (extras || [])
    .filter((e) => e.type === "flight")
    .flatMap((e) => (e.flights || [])
      .filter((f) => f.number || f.airline || f.depCity || f.arrCity)
      .map((f) => ({ f, title: String(e.title || "").trim() })));
  const indacoTickets = indacoFlightEntries.map(({ f, title }) => {
    const extraTitle = title && title.toLowerCase() !== "volo" && title.toLowerCase() !== "voli" ? title : "";
    const tag = [f.number, extraTitle].filter(Boolean).join(" · ") || "Volo";
    const big = escapeHtml(f.depTime || f.number || "Volo");
    const route = `${escapeHtml(f.depCity) || "—"} → ${escapeHtml(f.arrCity) || "—"}`;
    const arr = [f.airline, f.arrTime ? `Arrivo ${f.arrTime}` : ""].filter(Boolean).map((v) => escapeHtml(v)).join(" · ");
    const time = [f.depTime, f.arrTime].filter(Boolean).map((v) => escapeHtml(v)).join(" → ");
    return `<article class="tk"><div class="top"><div class="tag">${escapeHtml(tag)}</div><div class="date">${big}</div><div class="route">${route}</div>${arr ? `<p class="arr">${arr}</p>` : ""}</div><div class="perf"></div><div class="bot"><div class="kv"><span>Compagnia</span><b>${escapeHtml(f.airline) || "Da definire"}</b></div><div class="kv"><span>Orario</span><b>${time || "Da definire"}</b></div></div></article>`;
  }).join("");
  const indacoVoloSection = indacoTickets
    ? `
<section class="band" id="volo">
 <div class="head"><h2>Il <i>volo</i></h2>${indacoFlySvg}<p>Riepilogo dei voli di andata e ritorno</p></div>
 <div class="tickets">${indacoTickets}</div>
</section>`
    : "";

  // Note: elenco numerato con la grafica del template Indaco
  const indacoNoteEntries = (extras || [])
    .filter((e) => e.type !== "costs" && e.type !== "map" && e.type !== "flight")
    .map((e) => {
      const meta = EXTRA_META.find((t) => t.id === e.type) || DEFAULT_EXTRA_META;
      const lines = (e.lines || []).filter((l) => String(l.text || "").trim());
      if (!lines.length) return null;
      return {
        title: String(e.title || meta.label).trim(),
        text: lines.map((l) => String(l.text).trim()).join(" "),
      };
    })
    .filter(Boolean);
  const indacoNoteItems = indacoNoteEntries.map((n, i) => `<li><i>${pad(i + 1)}</i><div><h3>${escapeHtml(n.title)}</h3><p>${escapeHtml(n.text)}</p></div></li>`).join("");
  const indacoNoteSection = indacoNoteItems
    ? `
<section class="band" id="note">
 <div class="notes">
  <div><h2>Le <i>note</i></h2><p class="intro">Alcune cose da tenere a mente prima di partire.</p></div>
  <ol class="nl">${indacoNoteItems}</ol>
 </div>
</section>`
    : "";
  return {
    title: tripTitle || "Il mio viaggio",
    coverStyle,
    coverSub: dateRangeLabel ? `<p class="cover-sub">${dateRangeLabel}</p>` : "",
    styleBreakdown: categoryBreakdownBlock,
    map: mapSection,
    days: dayBlocks || '<p class="muted">Nessuna giornata pianificata.</p>',
    // Classic-specific
    classicVoloSection,
    classicCostsSection,
    classicNoteSection,
    // Waves-specific
    heroEyebrow,
    heroSub,
    heroNavRight,
    overviewTitle,
    overviewDesc: description ? escapeHtml(description) : "",
    overviewFacts,
    overviewTransport,
    daystrip,
    wavesVoloSection,
    wavesExtrasSection,
    wavesNoteSection,
    mapSectionFull,
    footerSrc,
    // Luxury-specific
    luxuryHeroArt,
    luxuryBarRight,
    luxuryEyebrow,
    luxuryTitle: luxuryTitleMarkup(tripTitle),
    luxuryLead,
    luxuryMetaDates,
    luxuryMetaDuration,
    luxuryMetaCountry,
    luxuryMetaCountryLabel,
    luxuryRouteSection,
    luxuryDays,
    luxuryMapSection,
    luxuryBudgetSection,
    luxuryVoloSection,
    luxuryNoteSection,
    luxuryFooterLine,
    // Fun-specific
    funKicker,
    funTitle,
    funLead,
    funDateRange,
    funDuration,
    funCountries,
    funHeroArt,
    funMarquee,
    funRouteSection,
    funDays,
    funMapSection,
    funBudgetSection,
    funVoloSection,
    funNoteSection,
    funFooterLine,
    // Red-specific
    redTitle,
    redCoverShot,
    redLead,
    redFacts,
    redRouteCardsSection,
    redRouteSection,
    redDaysSection,
    redBudgetSection,
    redExtrasSection,
    redFooterTitle,
    // Indaco-specific
    indacoHeroTitle,
    indacoCollage,
    indacoIntro,
    indacoFacts,
    indacoRouteSection,
    indacoDaysIntro,
    indacoDays,
    indacoGallery,
    indacoRottaSection,
    indacoBudgetSection,
    indacoVoloSection,
    indacoNoteSection,
    indacoFooterTitle,
    // Brand
    brandName: brandEsc,
    brandLogo,
    brandFooterTitle,
    brandUpper,
  };
}

// Sostituisce i segnaposto {{TOKEN}} del template HTML con le parti dinamiche.
// Usa split/join invece di replace: evita che i caratteri speciali nei valori
// ($, &, ecc.) vengano interpretati come pattern.
export function renderExportTemplate(template, parts) {
  const insert = (src, token, value) => src.split(token).join(value);
  let html = template;
  html = insert(html, "{{TITLE}}", escapeHtml(parts.title));
  html = insert(html, "{{COVER_STYLE}}", parts.coverStyle);
  html = insert(html, "{{COVER_SUB}}", parts.coverSub);
  html = insert(html, "{{STYLE_BREAKDOWN}}", parts.styleBreakdown);
  html = insert(html, "{{MAP}}", parts.map);
  html = insert(html, "{{DAYS}}", parts.days);
  // Classic-specific tokens
  if (parts.classicVoloSection !== undefined) html = insert(html, "{{CLASSIC_VOLO_SECTION}}", parts.classicVoloSection);
  if (parts.classicCostsSection !== undefined) html = insert(html, "{{CLASSIC_COSTS_SECTION}}", parts.classicCostsSection);
  if (parts.classicNoteSection !== undefined) html = insert(html, "{{CLASSIC_NOTE_SECTION}}", parts.classicNoteSection);
  // Waves-specific tokens
  if (parts.heroEyebrow !== undefined) html = insert(html, "{{HERO_EYEBROW}}", parts.heroEyebrow);
  if (parts.heroSub !== undefined) html = insert(html, "{{HERO_SUB}}", parts.heroSub);
  if (parts.heroNavRight !== undefined) html = insert(html, "{{HERO_NAV_RIGHT}}", parts.heroNavRight);
  if (parts.overviewTitle !== undefined) html = insert(html, "{{OVERVIEW_TITLE}}", parts.overviewTitle);
  if (parts.overviewDesc !== undefined) html = insert(html, "{{OVERVIEW_DESC}}", parts.overviewDesc);
  if (parts.overviewFacts !== undefined) html = insert(html, "{{OVERVIEW_FACTS}}", parts.overviewFacts);
  if (parts.overviewTransport !== undefined) html = insert(html, "{{OVERVIEW_TRANSPORT}}", parts.overviewTransport);
  if (parts.daystrip !== undefined) html = insert(html, "{{DAYSTRIP}}", parts.daystrip);
  if (parts.wavesVoloSection !== undefined) html = insert(html, "{{WAVES_VOLO_SECTION}}", parts.wavesVoloSection);
  if (parts.wavesExtrasSection !== undefined) html = insert(html, "{{WAVES_EXTRAS_SECTION}}", parts.wavesExtrasSection);
  if (parts.wavesNoteSection !== undefined) html = insert(html, "{{WAVES_NOTE_SECTION}}", parts.wavesNoteSection);
  if (parts.mapSectionFull !== undefined) html = insert(html, "{{MAP_SECTION}}", parts.mapSectionFull);
  if (parts.footerSrc !== undefined) html = insert(html, "{{FOOTER_SRC}}", parts.footerSrc);
  if (parts.luxuryHeroArt !== undefined) html = insert(html, "{{LUXURY_HERO_ART}}", parts.luxuryHeroArt);
  if (parts.luxuryBarRight !== undefined) html = insert(html, "{{LUXURY_BAR_RIGHT}}", parts.luxuryBarRight);
  if (parts.luxuryEyebrow !== undefined) html = insert(html, "{{LUXURY_EYEBROW}}", parts.luxuryEyebrow);
  if (parts.luxuryTitle !== undefined) html = insert(html, "{{LUXURY_TITLE}}", parts.luxuryTitle);
  if (parts.luxuryLead !== undefined) html = insert(html, "{{LUXURY_LEAD}}", parts.luxuryLead);
  if (parts.luxuryMetaDates !== undefined) html = insert(html, "{{LUXURY_META_DATES}}", parts.luxuryMetaDates);
  if (parts.luxuryMetaDuration !== undefined) html = insert(html, "{{LUXURY_META_DURATION}}", parts.luxuryMetaDuration);
  if (parts.luxuryMetaCountry !== undefined) html = insert(html, "{{LUXURY_META_COUNTRY}}", parts.luxuryMetaCountry);
  if (parts.luxuryMetaCountryLabel !== undefined) html = insert(html, "{{LUXURY_META_COUNTRY_LABEL}}", parts.luxuryMetaCountryLabel);
  if (parts.luxuryRouteSection !== undefined) html = insert(html, "{{LUXURY_ROUTE_SECTION}}", parts.luxuryRouteSection);
  if (parts.luxuryDays !== undefined) html = insert(html, "{{LUXURY_DAYS}}", parts.luxuryDays);
  if (parts.luxuryMapSection !== undefined) html = insert(html, "{{LUXURY_MAP_SECTION}}", parts.luxuryMapSection);
  if (parts.luxuryBudgetSection !== undefined) html = insert(html, "{{LUXURY_BUDGET_SECTION}}", parts.luxuryBudgetSection);
  if (parts.luxuryVoloSection !== undefined) html = insert(html, "{{LUXURY_VOLO_SECTION}}", parts.luxuryVoloSection);
  if (parts.luxuryNoteSection !== undefined) html = insert(html, "{{LUXURY_NOTE_SECTION}}", parts.luxuryNoteSection);
  if (parts.luxuryFooterLine !== undefined) html = insert(html, "{{LUXURY_FOOTER_LINE}}", parts.luxuryFooterLine);
  // Fun-specific tokens
  if (parts.funKicker !== undefined) html = insert(html, "{{FUN_KICKER}}", parts.funKicker);
  if (parts.funTitle !== undefined) html = insert(html, "{{FUN_TITLE}}", parts.funTitle);
  if (parts.funLead !== undefined) html = insert(html, "{{FUN_LEAD}}", parts.funLead);
  if (parts.funDateRange !== undefined) html = insert(html, "{{FUN_DATE_RANGE}}", parts.funDateRange);
  if (parts.funDuration !== undefined) html = insert(html, "{{FUN_DURATION}}", parts.funDuration);
  if (parts.funCountries !== undefined) html = insert(html, "{{FUN_COUNTRIES}}", parts.funCountries);
  if (parts.funHeroArt !== undefined) html = insert(html, "{{FUN_HERO_ART}}", parts.funHeroArt);
  if (parts.funMarquee !== undefined) html = insert(html, "{{FUN_MARQUEE}}", parts.funMarquee);
  if (parts.funRouteSection !== undefined) html = insert(html, "{{FUN_ROUTE_SECTION}}", parts.funRouteSection);
  if (parts.funDays !== undefined) html = insert(html, "{{FUN_DAYS}}", parts.funDays);
  if (parts.funMapSection !== undefined) html = insert(html, "{{FUN_MAP_SECTION}}", parts.funMapSection);
  if (parts.funBudgetSection !== undefined) html = insert(html, "{{FUN_BUDGET_SECTION}}", parts.funBudgetSection);
  if (parts.funVoloSection !== undefined) html = insert(html, "{{FUN_VOLO_SECTION}}", parts.funVoloSection);
  if (parts.funNoteSection !== undefined) html = insert(html, "{{FUN_NOTE_SECTION}}", parts.funNoteSection);
  if (parts.funFooterLine !== undefined) html = insert(html, "{{FUN_FOOTER_LINE}}", parts.funFooterLine);
  // Brand tokens
  if (parts.brandName !== undefined) html = insert(html, "{{BRAND_NAME}}", parts.brandName);
  if (parts.brandLogo !== undefined) html = insert(html, "{{BRAND_LOGO}}", parts.brandLogo);
  if (parts.brandFooterTitle !== undefined) html = insert(html, "{{BRAND_FOOTER_TITLE}}", parts.brandFooterTitle);
  if (parts.brandUpper !== undefined) html = insert(html, "{{BRAND_UPPER}}", parts.brandUpper);
  // Red-specific tokens
  if (parts.redTitle !== undefined) html = insert(html, "{{RED_TITLE}}", parts.redTitle);
  if (parts.redCoverShot !== undefined) html = insert(html, "{{RED_COVER_SHOT}}", parts.redCoverShot);
  if (parts.redLead !== undefined) html = insert(html, "{{RED_LEAD}}", parts.redLead);
  if (parts.redFacts !== undefined) html = insert(html, "{{RED_FACTS}}", parts.redFacts);
  if (parts.redRouteCardsSection !== undefined) html = insert(html, "{{RED_ROUTE_CARDS_SECTION}}", parts.redRouteCardsSection);
  if (parts.redRouteSection !== undefined) html = insert(html, "{{RED_ROUTE_SECTION}}", parts.redRouteSection);
  if (parts.redDaysSection !== undefined) html = insert(html, "{{RED_DAYS_SECTION}}", parts.redDaysSection);
  if (parts.redBudgetSection !== undefined) html = insert(html, "{{RED_BUDGET_SECTION}}", parts.redBudgetSection);
  if (parts.redExtrasSection !== undefined) html = insert(html, "{{RED_EXTRAS_SECTION}}", parts.redExtrasSection);
  if (parts.redFooterTitle !== undefined) html = insert(html, "{{RED_FOOTER_TITLE}}", parts.redFooterTitle);
  // Indaco-specific tokens
  if (parts.indacoHeroTitle !== undefined) html = insert(html, "{{INDACO_HERO_TITLE}}", parts.indacoHeroTitle);
  if (parts.indacoCollage !== undefined) html = insert(html, "{{INDACO_COLLAGE}}", parts.indacoCollage);
  if (parts.indacoIntro !== undefined) html = insert(html, "{{INDACO_INTRO}}", parts.indacoIntro);
  if (parts.indacoFacts !== undefined) html = insert(html, "{{INDACO_FACTS}}", parts.indacoFacts);
  if (parts.indacoRouteSection !== undefined) html = insert(html, "{{INDACO_ROUTE_SECTION}}", parts.indacoRouteSection);
  if (parts.indacoDaysIntro !== undefined) html = insert(html, "{{INDACO_DAYS_INTRO}}", parts.indacoDaysIntro);
  if (parts.indacoDays !== undefined) html = insert(html, "{{INDACO_DAYS}}", parts.indacoDays);
  if (parts.indacoGallery !== undefined) html = insert(html, "{{INDACO_GALLERY}}", parts.indacoGallery);
  if (parts.indacoRottaSection !== undefined) html = insert(html, "{{INDACO_ROTTA_SECTION}}", parts.indacoRottaSection);
  if (parts.indacoBudgetSection !== undefined) html = insert(html, "{{INDACO_BUDGET_SECTION}}", parts.indacoBudgetSection);
  if (parts.indacoVoloSection !== undefined) html = insert(html, "{{INDACO_VOLO_SECTION}}", parts.indacoVoloSection);
  if (parts.indacoNoteSection !== undefined) html = insert(html, "{{INDACO_NOTE_SECTION}}", parts.indacoNoteSection);
  if (parts.indacoFooterTitle !== undefined) html = insert(html, "{{INDACO_FOOTER_TITLE}}", parts.indacoFooterTitle);
  return html;
}