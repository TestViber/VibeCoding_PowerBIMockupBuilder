// Zeichnet die Berichtsseite und alle Bausteine als SVG.
// Alle Farben und Schriften stehen als Attribute im SVG, damit der PNG-Export sie übernimmt.

import { SEITE, brauchtKennzahl } from './zustand.js';

const SCHRIFT = 'Segoe UI, system-ui, -apple-system, Roboto, Arial, sans-serif';

// Nur Farben aus der Gewobag-Palette (daten.json → farbpalette).
export const FARBEN = {
  text: '#1A1A19',
  grau: '#5F5E5D',
  linie: '#D2D1D0',
  karte: '#F7F6F5',
  seite: '#EBEAE9',
  zeile: '#EBEAE9',
  kopfText: '#F7F6F5',
  ueberschrift: '#006678',
  fehler: '#E03355',
  auswahl: '#0391A9',
};

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const r = (v) => Math.round(v * 10) / 10;
const zahl = (v) => Number(v).toLocaleString('de-DE');

function t(x, y, inhalt, o = {}) {
  const { gr = 11, farbe = FARBEN.grau, anker = 'start', fett = false, maxw = 0 } = o;
  return (
    `<text x="${r(x)}" y="${r(y)}" font-family="${SCHRIFT}" font-size="${r(gr)}" fill="${farbe}" text-anchor="${anker}"` +
    `${fett ? ' font-weight="600"' : ''}${maxw ? ` data-maxw="${r(Math.max(0, maxw))}"` : ''}>${esc(inhalt)}</text>`
  );
}

function rechteck(x, y, w, h, fill, extra = '') {
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(Math.max(0, w))}" height="${r(Math.max(0, h))}" fill="${fill}"${extra}/>`;
}

const karte = (b) => `<rect width="${b.breite}" height="${b.hoehe}" rx="4" fill="${FARBEN.karte}" stroke="${FARBEN.linie}"/>`;
const titel = (b) => t(12, 24, b.titel, { gr: 14, farbe: FARBEN.text, fett: true, maxw: b.breite - 24 });

function skalaMax(m) {
  if (m <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(m));
  const n = m / p;
  const stufe = n <= 1 ? 1 : n <= 2 ? 2 : n <= 4 ? 4 : n <= 5 ? 5 : 10;
  return stufe * p;
}

const zuKlein = (fl) => fl.x1 - fl.x0 < 30 || fl.y1 - fl.y0 < 24;

function gitter(fl, max, { rechts = false, linien = true } = {}) {
  let s = '';
  for (let i = 0; i <= 2; i++) {
    const y = fl.y1 - ((fl.y1 - fl.y0) * i) / 2;
    if (linien) s += `<line x1="${r(fl.x0)}" x2="${r(fl.x1)}" y1="${r(y)}" y2="${r(y)}" stroke="${FARBEN.linie}"/>`;
    const v = zahl((max * i) / 2);
    s += rechts ? t(fl.x1 + 6, y + 4, v, { gr: 10 }) : t(fl.x0 - 6, y + 4, v, { gr: 10, anker: 'end' });
  }
  return s;
}

function kategorien(fl, namen) {
  const slot = (fl.x1 - fl.x0) / namen.length;
  return namen.map((n, i) => t(fl.x0 + slot * (i + 0.5), fl.y1 + 15, n, { gr: 10, anker: 'middle', maxw: slot - 4 })).join('');
}

function legende(namen, farbe, x, y, maxx) {
  let s = '';
  let cx = x;
  namen.forEach((n, i) => {
    if (cx > maxx - 20) return;
    s += rechteck(cx, y - 8, 10, 10, farbe(i), ' rx="2"');
    s += t(cx + 14, y + 1, n, { gr: 11, maxw: maxx - cx - 14 });
    cx += 14 + n.length * 6.5 + 14;
  });
  return s;
}

function reihenFarben(b, daten) {
  const df = daten.farbpalette.datenfarben;
  const liste = b.farbe ? [b.farbe, ...df.filter((f) => f.toLowerCase() !== b.farbe.toLowerCase())] : df;
  return (i) => liste[i % liste.length];
}

const ZEICHNER = {
  kpi(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    const gr = Math.max(14, Math.min(56, (h - 56) * 0.7, w * 0.2));
    const y = 36 + (h - 36) / 2 + gr * 0.25;
    let s = karte(b) + titel(b) + t(w / 2, y, bsp.wert, { gr, farbe: f(0), anker: 'middle', fett: true, maxw: w - 24 });
    if (h - y > 24) s += t(w / 2, y + 20, bsp.vergleich, { gr: 11, anker: 'middle', maxw: w - 24 });
    return s;
  },

  saeule(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    const fl = { x0: 48, x1: w - 12, y0: 40, y1: h - 24 };
    if (zuKlein(fl)) return s;
    const werte = bsp.reihen[0].werte;
    const max = skalaMax(Math.max(...werte));
    s += gitter(fl, max);
    const slot = (fl.x1 - fl.x0) / werte.length;
    const bw = slot * 0.6;
    werte.forEach((v, i) => {
      const hh = (v / max) * (fl.y1 - fl.y0);
      s += rechteck(fl.x0 + i * slot + (slot - bw) / 2, fl.y1 - hh, bw, hh, f(0));
    });
    return s + kategorien(fl, bsp.kategorien);
  },

  balken(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    const lw = Math.min(110, w * 0.3);
    const fl = { x0: 12 + lw + 8, x1: w - 48, y0: 40, y1: h - 12 };
    if (zuKlein(fl)) return s;
    const werte = bsp.reihen[0].werte;
    const max = Math.max(...werte);
    const zh = (fl.y1 - fl.y0) / werte.length;
    const bh = Math.min(zh * 0.65, 28);
    werte.forEach((v, i) => {
      const y = fl.y0 + i * zh + (zh - bh) / 2;
      const bw = (v / max) * (fl.x1 - fl.x0);
      s += t(12 + lw, y + bh / 2 + 4, bsp.kategorien[i], { gr: 11, anker: 'end', maxw: lw });
      s += rechteck(fl.x0, y, bw, bh, f(0));
      s += t(fl.x0 + bw + 6, y + bh / 2 + 4, zahl(v), { gr: 10 });
    });
    return s;
  },

  linie(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    const fl = { x0: 48, x1: w - 12, y0: 56, y1: h - 24 };
    if (zuKlein(fl)) return s;
    s += legende(bsp.reihen.map((x) => x.name), f, 12, 42, w - 12);
    const max = skalaMax(Math.max(...bsp.reihen.flatMap((x) => x.werte)));
    s += gitter(fl, max);
    const slot = (fl.x1 - fl.x0) / bsp.kategorien.length;
    bsp.reihen.forEach((reihe, j) => {
      const punkte = reihe.werte.map((v, i) => `${r(fl.x0 + slot * (i + 0.5))},${r(fl.y1 - (v / max) * (fl.y1 - fl.y0))}`).join(' ');
      s += `<polyline points="${punkte}" fill="none" stroke="${f(j)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    });
    return s + kategorien(fl, bsp.kategorien);
  },

  kombi(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    const fl = { x0: 48, x1: w - 44, y0: 56, y1: h - 24 };
    if (zuKlein(fl)) return s;
    s += legende([bsp.saeulen.name, bsp.linie.name], f, 12, 42, w - 12);
    const maxL = skalaMax(Math.max(...bsp.saeulen.werte));
    const maxR = skalaMax(Math.max(...bsp.linie.werte));
    s += gitter(fl, maxL) + gitter(fl, maxR, { rechts: true, linien: false });
    const n = bsp.kategorien.length;
    const slot = (fl.x1 - fl.x0) / n;
    const bw = slot * 0.6;
    bsp.saeulen.werte.forEach((v, i) => {
      const hh = (v / maxL) * (fl.y1 - fl.y0);
      s += rechteck(fl.x0 + i * slot + (slot - bw) / 2, fl.y1 - hh, bw, hh, f(0));
    });
    const punkte = bsp.linie.werte.map((v, i) => `${r(fl.x0 + slot * (i + 0.5))},${r(fl.y1 - (v / maxR) * (fl.y1 - fl.y0))}`).join(' ');
    s += `<polyline points="${punkte}" fill="none" stroke="${f(1)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    return s + kategorien(fl, bsp.kategorien);
  },

  ring(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    const ra = Math.min((h - 52) / 2, w * 0.22);
    if (ra < 12) return s;
    const ri = ra * 0.58;
    const cx = 16 + ra;
    const cy = 36 + (h - 36) / 2;
    const summe = bsp.werte.reduce((a, v) => a + v, 0);
    let a0 = -Math.PI / 2;
    const p = (rad, a) => `${r(cx + rad * Math.cos(a))} ${r(cy + rad * Math.sin(a))}`;
    bsp.werte.forEach((v, i) => {
      const a1 = a0 + (v / summe) * 2 * Math.PI;
      const gross = a1 - a0 > Math.PI ? 1 : 0;
      s += `<path d="M${p(ra, a0)} A${r(ra)} ${r(ra)} 0 ${gross} 1 ${p(ra, a1)} L${p(ri, a1)} A${r(ri)} ${r(ri)} 0 ${gross} 0 ${p(ri, a0)} Z" fill="${f(i)}" stroke="${FARBEN.karte}" stroke-width="1.5"/>`;
      a0 = a1;
    });
    const lx = cx + ra + 20;
    const n = bsp.kategorien.length;
    bsp.kategorien.forEach((name, i) => {
      const y = cy - (n * 20) / 2 + i * 20 + 10;
      s += rechteck(lx, y - 8, 10, 10, f(i), ' rx="2"');
      s += t(lx + 14, y + 1, `${name} ${zahl(Math.round((bsp.werte[i] / summe) * 100))} %`, { gr: 11, farbe: FARBEN.text, maxw: w - lx - 26 });
    });
    return s;
  },

  tabelle(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    if (h < 72) return s;
    const x0 = 12;
    const cw = (w - 24) / bsp.spalten.length;
    let y = 36;
    s += rechteck(x0, y, w - 24, 26, f(0));
    bsp.spalten.forEach((n, i) => (s += t(x0 + i * cw + 8, y + 17, n, { gr: 11, farbe: FARBEN.kopfText, fett: true, maxw: cw - 16 })));
    y += 26;
    for (const [j, zeile] of bsp.zeilen.entries()) {
      if (y + 24 > h - 8) break;
      if (j % 2) s += rechteck(x0, y, w - 24, 24, FARBEN.zeile);
      zeile.forEach((c, i) => (s += t(x0 + i * cw + 8, y + 16, c, { gr: 11, farbe: FARBEN.text, maxw: cw - 16 })));
      y += 24;
    }
    return s;
  },

  matrix(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + titel(b);
    if (h < 72) return s;
    const x0 = 12;
    const cw = (w - 24) / (bsp.spalten.length + 1);
    let y = 36;
    s += rechteck(x0, y, w - 24, 26, f(0));
    bsp.spalten.forEach((n, i) => (s += t(x0 + (i + 2) * cw - 8, y + 17, n, { gr: 11, farbe: FARBEN.kopfText, fett: true, anker: 'end', maxw: cw - 16 })));
    y += 26;
    for (const [j, name] of bsp.zeilen.entries()) {
      if (y + 24 > h - 8) break;
      s += rechteck(x0, y, cw, 24, FARBEN.zeile);
      s += t(x0 + 8, y + 16, name, { gr: 11, farbe: FARBEN.text, fett: true, maxw: cw - 16 });
      bsp.werte[j].forEach((v, i) => (s += t(x0 + (i + 2) * cw - 8, y + 16, zahl(v), { gr: 11, farbe: FARBEN.text, anker: 'end', maxw: cw - 16 })));
      s += `<line x1="${x0}" x2="${w - 12}" y1="${y + 24}" y2="${y + 24}" stroke="${FARBEN.linie}"/>`;
      y += 24;
    }
    return s;
  },

  datenschnitt(b, bsp) {
    const { breite: w, hoehe: h } = b;
    let s = karte(b) + t(12, 18, b.titel, { gr: 12, farbe: FARBEN.text, fett: true, maxw: w - 24 });
    const bh = Math.min(26, h - 30);
    if (bh >= 14) {
      s += rechteck(12, 24, w - 24, bh, FARBEN.karte, ` rx="3" stroke="${FARBEN.grau}"`);
      s += t(20, 24 + bh / 2 + 4, bsp.optionen[0], { gr: 11, farbe: FARBEN.text, maxw: w - 64 });
      s += `<path d="M${r(w - 32)} ${r(24 + bh / 2 - 2)} l5 5 l5 -5" fill="none" stroke="${FARBEN.grau}" stroke-width="1.5"/>`;
    }
    return s;
  },

  text(b) {
    const { breite: w, hoehe: h } = b;
    const gr = Math.max(12, Math.min(32, h * 0.55));
    return (
      `<rect width="${w}" height="${h}" fill="none" pointer-events="all"/>` +
      t(4, h / 2 + gr * 0.35, b.titel, { gr, farbe: b.farbe || FARBEN.ueberschrift, fett: true, maxw: w - 8 })
    );
  },
};

/** Kürzt Texte mit data-maxw, die nicht passen, mit „…“. */
function kuerzen(svg) {
  for (const el of svg.querySelectorAll('text[data-maxw]')) {
    const max = Number(el.dataset.maxw);
    const voll = el.textContent;
    if (max <= 0) {
      el.textContent = '';
      continue;
    }
    if (el.getComputedTextLength() <= max) continue;
    let lo = 0;
    let hi = voll.length;
    while (lo < hi) {
      const mitte = Math.ceil((lo + hi) / 2);
      el.textContent = voll.slice(0, mitte).trimEnd() + '…';
      if (el.getComputedTextLength() <= max) lo = mitte;
      else hi = mitte - 1;
    }
    el.textContent = lo > 0 ? voll.slice(0, lo).trimEnd() + '…' : '';
  }
}

/** Zeichnet die ganze Seite neu. Elemente mit class="nur-bildschirm" fehlen im PNG-Export. */
export function zeichneSeite(svg, mockup, daten, auswahl) {
  const aktiv = svg.contains(document.activeElement) ? document.activeElement.closest('g.baustein')?.dataset.id : null;
  const katalog = Object.fromEntries(daten.bausteinkatalog.map((k) => [k.typ, k]));

  let defs =
    `<pattern id="raster" width="32" height="32" patternUnits="userSpaceOnUse">` +
    `<path d="M32 0H0V32" fill="none" stroke="${FARBEN.linie}"/></pattern>`;
  let inhalt = '';

  for (const b of mockup.bausteine) {
    const k = katalog[b.typ];
    const f = reihenFarben(b, daten);
    const fehlt = brauchtKennzahl(b.typ) && !b.kennzahl.trim();
    const gewaehlt = b.id === auswahl;
    const label = `${k.name}: ${b.titel}${fehlt ? ' – Kennzahl fehlt' : ''}. Position ${b.x}, ${b.y}. Größe ${b.breite} × ${b.hoehe}.`;
    defs += `<clipPath id="clip-${b.id}"><rect width="${b.breite}" height="${b.hoehe}"/></clipPath>`;

    inhalt +=
      `<g class="baustein" data-id="${b.id}" tabindex="0" role="button" aria-pressed="${gewaehlt}" aria-label="${esc(label)}" transform="translate(${b.x} ${b.y})">` +
      `<g clip-path="url(#clip-${b.id})">${ZEICHNER[b.typ](b, k.beispiel, f)}</g>`;
    if (fehlt) {
      inhalt +=
        `<g class="nur-bildschirm" pointer-events="none">` +
        `<rect x="1" y="1" width="${b.breite - 2}" height="${b.hoehe - 2}" fill="none" stroke="${FARBEN.fehler}" stroke-width="2" stroke-dasharray="6 4"/>` +
        rechteck(b.breite - 116, 6, 108, 20, FARBEN.karte, ` rx="3" stroke="${FARBEN.fehler}"`) +
        t(b.breite - 62, 20, 'Kennzahl fehlt', { gr: 11, farbe: FARBEN.text, anker: 'middle', fett: true }) +
        `</g>`;
    }
    if (gewaehlt) {
      inhalt +=
        `<g class="nur-bildschirm">` +
        `<rect x="-2" y="-2" width="${b.breite + 4}" height="${b.hoehe + 4}" fill="none" stroke="${FARBEN.auswahl}" stroke-width="3" pointer-events="none"/>` +
        `<rect class="griff" data-griff="1" x="${b.breite - 16}" y="${b.hoehe - 16}" width="22" height="22" fill="${FARBEN.auswahl}" stroke="${FARBEN.karte}" stroke-width="2"/>` +
        `</g>`;
    }
    inhalt += '</g>';
  }

  const leer = mockup.bausteine.length
    ? ''
    : `<g class="nur-bildschirm" pointer-events="none">` +
      t(SEITE.breite / 2, SEITE.hoehe / 2 - 8, 'Ziehe einen Baustein aus der Leiste auf die Seite', { gr: 28, farbe: FARBEN.grau, anker: 'middle', fett: true }) +
      t(SEITE.breite / 2, SEITE.hoehe / 2 + 30, 'oder wähle ihn in der Leiste aus und drücke die Eingabetaste.', { gr: 18, farbe: FARBEN.grau, anker: 'middle' }) +
      `</g>`;

  svg.innerHTML =
    `<defs>${defs}</defs>` +
    `<rect width="${SEITE.breite}" height="${SEITE.hoehe}" fill="${FARBEN.seite}"/>` +
    `<rect class="nur-bildschirm" width="${SEITE.breite}" height="${SEITE.hoehe}" fill="url(#raster)" pointer-events="none"/>` +
    inhalt +
    leer;

  kuerzen(svg);
  if (aktiv) svg.querySelector(`g.baustein[data-id="${aktiv}"]`)?.focus({ preventScroll: true });
}
