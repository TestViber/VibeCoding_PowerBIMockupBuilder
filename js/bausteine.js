// Zeichnet die Berichtsseite und alle Bausteine als SVG.
// Gestaltung nach den Gewobag-Vorlagen „UI Farbpalette V11“ und „App Report Management“:
// weiße Karten mit feinem Rahmen, KPI-Kachel in Blau 50, Schrift DM Sans, Diagrammfarben aus der Blau-Skala.
// Alle Farben und Schriften stehen als Attribute im SVG, damit der PNG-Export sie übernimmt.

import { SEITE, brauchtKennzahl } from './zustand.js';

export const SCHRIFT = 'DM Sans, Segoe UI, system-ui, -apple-system, Arial, sans-serif';

// Nur Farben aus der Gewobag-Palette (daten.json → farbpalette).
export const FARBEN = {
  text: '#1A1A19', // Neutral 800
  titel: '#3B3B38', // Neutral 700 (Kartentitel)
  grau: '#5F5E5D', // Neutral 600 (Achsen, Untertitel)
  rand: '#D2D1D0', // Neutral 200 (Kartenrahmen)
  gitter: '#EBEAE9', // Neutral 100 (Gitterlinien, Balkenspur)
  karte: '#FFFFFF', // Fläche
  seite: '#F7F6F5', // Neutral 50 (Seitenhintergrund)
  kpiFlaeche: '#E8F6FA', // Blau 50
  kpiRand: '#B7E3EF', // Blau 200
  wert: '#006678', // Blau 700
  nebenwert: '#B7E3EF', // Blau 200
  balkenNeben: '#81D0E4', // Blau 350
  kopfText: '#003E49', // Blau 800
  plus: '#007739', // Grün 650
  minus: '#A90135', // Rot 650
  fehler: '#E03355', // Rot 500
  auswahl: '#0391A9', // Blau 600
};
const WAERME = ['#E8F6FA', '#D8F0F7', '#B7E3EF', '#81D0E4']; // Matrix-Schattierung Blau 50–350

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

const r = (v) => Math.round(v * 10) / 10;
const zahl = (v) => Number(v).toLocaleString('de-DE');
const begrenzen = (v, min, max) => Math.min(max, Math.max(min, v));

function t(x, y, inhalt, o = {}) {
  const { gr = 10, farbe = FARBEN.grau, anker = 'start', fett = 0, maxw = 0, abstand = 0 } = o;
  const gewicht = fett === true ? 600 : fett;
  return (
    `<text x="${r(x)}" y="${r(y)}" font-family="${SCHRIFT}" font-size="${r(gr)}" fill="${farbe}" text-anchor="${anker}"` +
    `${gewicht ? ` font-weight="${gewicht}"` : ''}${abstand ? ` letter-spacing="${abstand}"` : ''}` +
    `${maxw ? ` data-maxw="${r(Math.max(0, maxw))}"` : ''}>${esc(inhalt)}</text>`
  );
}

function rechteck(x, y, w, h, fill, extra = '') {
  return `<rect x="${r(x)}" y="${r(y)}" width="${r(Math.max(0, w))}" height="${r(Math.max(0, h))}" fill="${fill}"${extra}/>`;
}

const karte = (b) => `<rect width="${b.breite}" height="${b.hoehe}" fill="${FARBEN.karte}" stroke="${FARBEN.rand}"/>`;

/** Untertitel aus den Anforderungen: Kennzahl · nach Dimension · Filter. */
function untertitel(b) {
  return [b.kennzahl.trim(), b.dimension.trim() && `nach ${b.dimension.trim()}`, b.filter.trim() && `Filter: ${b.filter.trim()}`]
    .filter(Boolean)
    .join(' · ');
}

/** Kartentitel (13 px, 600, Neutral 700) und Untertitel (11,5 px, Neutral 600). Liefert die nächste freie y-Position. */
function kopf(b) {
  let s = t(18, 27, b.titel, { gr: 13, farbe: FARBEN.titel, fett: 600, maxw: b.breite - 36 });
  const sub = untertitel(b);
  if (sub && b.hoehe >= 110) {
    s += t(18, 44, sub, { gr: 11.5, maxw: b.breite - 36 });
    return { s, y: 56 };
  }
  return { s, y: 40 };
}

function schritt(max, anzahl) {
  const roh = max / anzahl;
  const p = 10 ** Math.floor(Math.log10(roh));
  const n = roh / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

/** Achse von 0 bis zu einem runden Wert. */
function achse(max, hoehe) {
  const anzahl = hoehe >= 150 ? 4 : 2;
  const st = schritt(max || 1, anzahl);
  const oben = Math.ceil((max || 1) / st) * st;
  const werte = [];
  for (let v = 0; v <= oben + st / 2; v += st) werte.push(Math.round(v * 1000) / 1000);
  return { oben, werte };
}

function breiteLabels(werte) {
  return Math.max(...werte.map((v) => zahl(v).length)) * 5.8;
}

function gitter(fl, ax, { rechts = false, linien = true } = {}) {
  let s = '';
  for (const v of ax.werte) {
    const y = fl.y1 - (v / ax.oben) * (fl.y1 - fl.y0);
    if (linien) s += `<line x1="${r(fl.x0)}" x2="${r(fl.x1)}" y1="${r(y)}" y2="${r(y)}" stroke="${FARBEN.gitter}"/>`;
    s += rechts ? t(fl.x1 + 8, y + 3.5, zahl(v)) : t(fl.x0 - 8, y + 3.5, zahl(v), { anker: 'end' });
  }
  return s;
}

function kategorien(fl, namen) {
  const slot = (fl.x1 - fl.x0) / namen.length;
  return namen.map((n, i) => t(fl.x0 + slot * (i + 0.5), fl.y1 + 15, n, { anker: 'middle', maxw: slot - 4 })).join('');
}

/** Legende wie in der Vorlage: kleine Quadrate, mittig über dem Diagramm. */
function legende(eintraege, mitte, y) {
  const breiten = eintraege.map(([n]) => 14 + n.length * 5.4);
  const gesamt = breiten.reduce((a, v) => a + v, 0) + (eintraege.length - 1) * 14;
  let x = mitte - gesamt / 2;
  let s = '';
  eintraege.forEach(([name, farbe, gestrichelt], i) => {
    s += gestrichelt
      ? `<line x1="${r(x)}" x2="${r(x + 10)}" y1="${y - 3}" y2="${y - 3}" stroke="${farbe}" stroke-width="2" stroke-dasharray="3 2"/>`
      : rechteck(x, y - 8, 10, 10, farbe);
    s += t(x + 14, y + 1, name, { gr: 10 });
    x += breiten[i] + 14;
  });
  return s;
}

/** Geglättete Linie (wie Chart.js tension 0,34). */
function glatt(p, k = 0.34) {
  let d = `M${r(p[0][0])} ${r(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[i + 2] || p2;
    const c1 = [p1[0] + ((p2[0] - p0[0]) * k) / 2, p1[1] + ((p2[1] - p0[1]) * k) / 2];
    const c2 = [p2[0] - ((p3[0] - p1[0]) * k) / 2, p2[1] - ((p3[1] - p1[1]) * k) / 2];
    d += ` C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(p2[0])} ${r(p2[1])}`;
  }
  return d;
}

/** Linienstil je Reihe wie in der Vorlage: 1. Reihe kräftig mit Fläche, 2. Reihe durchgezogen, ab 3. gestrichelt. */
function linie(punkte, farbe, i, fl) {
  const breite = i === 0 ? 2.5 : i === 1 ? 2 : 1.8;
  const strich = i >= 2 ? ' stroke-dasharray="4 3"' : '';
  let s = '';
  if (i === 0) {
    const flaeche = `${glatt(punkte)} L${r(punkte.at(-1)[0])} ${r(fl.y1)} L${r(punkte[0][0])} ${r(fl.y1)} Z`;
    s += `<path d="${flaeche}" fill="${farbe}" fill-opacity="0.08"/>`;
  }
  s += `<path d="${glatt(punkte)}" fill="none" stroke="${farbe}" stroke-width="${breite}"${strich} stroke-linecap="round"/>`;
  const rp = i === 0 ? 3.5 : i === 1 ? 3 : 2.5;
  for (const [x, y] of punkte) s += `<circle cx="${r(x)}" cy="${r(y)}" r="${rp}" fill="${farbe}"/>`;
  return s;
}

function farbfolge(b, liste) {
  const folge = b.farbe ? [b.farbe, ...liste.filter((f) => f.toLowerCase() !== b.farbe.toLowerCase())] : liste;
  return (i) => folge[i % folge.length];
}

/** Diagrammfläche mit Platz für Achsenbeschriftung. */
function flaeche(b, oben, ax, { rechts = 0 } = {}) {
  return { x0: 18 + breiteLabels(ax.werte) + 8, x1: b.breite - 18 - rechts, y0: oben, y1: b.hoehe - 26 };
}
const zuKlein = (fl) => fl.x1 - fl.x0 < 40 || fl.y1 - fl.y0 < 30;

const ZEICHNER = {
  kpi(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    let s = rechteck(0, 0, w, h, FARBEN.kpiFlaeche, ` stroke="${FARBEN.kpiRand}"`);
    s += t(18, 28, b.titel, { gr: 12.5, farbe: FARBEN.text, fett: 600, maxw: w - 36 });
    const sub = untertitel(b);
    const kontext = sub && h >= 130 ? 32 : 0;
    const gr = begrenzen(Math.min((h - 54 - kontext) * 0.62, w * 0.16), 16, 44);
    const y = 34 + gr;
    s += t(18, y, bsp.wert, { gr, farbe: b.farbe || FARBEN.wert, fett: 700, maxw: w - 36 });
    if (h - kontext - y > 22) {
      s += t(18, y + 20, bsp.vergleich, { gr: 11.5, farbe: bsp.trend === 'negativ' ? FARBEN.minus : FARBEN.plus, maxw: w - 36 });
    }
    if (kontext) {
      s += `<line x1="18" x2="${w - 18}" y1="${h - 30}" y2="${h - 30}" stroke="${FARBEN.kpiRand}"/>`;
      s += t(18, h - 13, sub, { gr: 11, maxw: w - 36 });
    }
    return s;
  },

  saeule(b, bsp, f) {
    const k = kopf(b);
    let s = karte(b) + k.s;
    const werte = bsp.reihen[0].werte;
    const ax = achse(Math.max(...werte), b.hoehe - k.y - 34);
    const fl = flaeche(b, k.y + 8, ax);
    if (zuKlein(fl)) return s;
    s += gitter(fl, ax);
    const slot = (fl.x1 - fl.x0) / werte.length;
    const bw = slot * 0.62;
    const hoechster = werte.indexOf(Math.max(...werte));
    werte.forEach((v, i) => {
      const hh = (v / ax.oben) * (fl.y1 - fl.y0);
      s += rechteck(fl.x0 + i * slot + (slot - bw) / 2, fl.y1 - hh, bw, hh, i === hoechster ? f(0) : FARBEN.nebenwert);
    });
    return s + kategorien(fl, bsp.kategorien);
  },

  balken(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    const k = kopf(b);
    let s = karte(b) + k.s;
    const lw = Math.min(150, w * 0.34);
    const x0 = 18 + lw + 12;
    const x1 = w - 18 - 48;
    const y0 = k.y + 6;
    const y1 = h - 14;
    if (x1 - x0 < 30 || y1 - y0 < 20) return s;
    const werte = bsp.reihen[0].werte;
    const max = Math.max(...werte);
    const zh = (y1 - y0) / werte.length;
    const bh = Math.min(18, zh * 0.62);
    werte.forEach((v, i) => {
      const y = y0 + i * zh + (zh - bh) / 2;
      s += t(18, y + bh / 2 + 4, bsp.kategorien[i], { gr: 12, farbe: FARBEN.text, maxw: lw });
      s += rechteck(x0, y, x1 - x0, bh, FARBEN.gitter);
      s += rechteck(x0, y, (v / max) * (x1 - x0) * 0.96, bh, i === 0 ? f(0) : FARBEN.balkenNeben);
      s += t(w - 18, y + bh / 2 + 4, zahl(v), { gr: 12, farbe: FARBEN.text, fett: 600, anker: 'end' });
    });
    return s;
  },

  linie(b, bsp, f) {
    const k = kopf(b);
    let s = karte(b) + k.s;
    const ax = achse(Math.max(...bsp.reihen.flatMap((x) => x.werte)), b.hoehe - k.y - 52);
    const fl = flaeche(b, k.y + 26, ax);
    if (zuKlein(fl)) return s;
    s += legende(bsp.reihen.map((x, i) => [x.name, f(i), i >= 2]), (fl.x0 + fl.x1) / 2, k.y + 8);
    s += gitter(fl, ax);
    const slot = (fl.x1 - fl.x0) / bsp.kategorien.length;
    // Hintere Reihen zuerst, damit die Hauptreihe oben liegt.
    [...bsp.reihen.keys()].reverse().forEach((j) => {
      const punkte = bsp.reihen[j].werte.map((v, i) => [fl.x0 + slot * (i + 0.5), fl.y1 - (v / ax.oben) * (fl.y1 - fl.y0)]);
      s += linie(punkte, f(j), j, fl);
    });
    return s + kategorien(fl, bsp.kategorien);
  },

  kombi(b, bsp, f) {
    const k = kopf(b);
    let s = karte(b) + k.s;
    const axL = achse(Math.max(...bsp.saeulen.werte), b.hoehe - k.y - 52);
    const axR = achse(Math.max(...bsp.linie.werte), b.hoehe - k.y - 52);
    const fl = flaeche(b, k.y + 26, axL, { rechts: breiteLabels(axR.werte) + 8 });
    if (zuKlein(fl)) return s;
    s += legende([[bsp.saeulen.name, FARBEN.nebenwert], [bsp.linie.name, f(0)]], (fl.x0 + fl.x1) / 2, k.y + 8);
    s += gitter(fl, axL) + gitter(fl, axR, { rechts: true, linien: false });
    const slot = (fl.x1 - fl.x0) / bsp.kategorien.length;
    const bw = slot * 0.62;
    bsp.saeulen.werte.forEach((v, i) => {
      const hh = (v / axL.oben) * (fl.y1 - fl.y0);
      s += rechteck(fl.x0 + i * slot + (slot - bw) / 2, fl.y1 - hh, bw, hh, FARBEN.nebenwert);
    });
    const punkte = bsp.linie.werte.map((v, i) => [fl.x0 + slot * (i + 0.5), fl.y1 - (v / axR.oben) * (fl.y1 - fl.y0)]);
    s += linie(punkte, f(0), 1, fl);
    return s + kategorien(fl, bsp.kategorien);
  },

  ring(b, bsp, f) {
    const { breite: w, hoehe: h } = b;
    const k = kopf(b);
    let s = karte(b) + k.s;
    const ra = Math.min((h - k.y - 20) / 2, w * 0.2);
    if (ra < 14) return s;
    const ri = ra * 0.7;
    const cx = 18 + ra + 4;
    const cy = k.y + (h - k.y) / 2 - 4;
    const summe = bsp.werte.reduce((a, v) => a + v, 0);
    const anteil = (v) => Math.round((v / summe) * 100);
    let a0 = -Math.PI / 2;
    const p = (rad, a) => `${r(cx + rad * Math.cos(a))} ${r(cy + rad * Math.sin(a))}`;
    bsp.werte.forEach((v, i) => {
      const a1 = a0 + (v / summe) * 2 * Math.PI;
      const gross = a1 - a0 > Math.PI ? 1 : 0;
      s += `<path d="M${p(ra, a0)} A${r(ra)} ${r(ra)} 0 ${gross} 1 ${p(ra, a1)} L${p(ri, a1)} A${r(ri)} ${r(ri)} 0 ${gross} 0 ${p(ri, a0)} Z" fill="${f(i)}" stroke="${FARBEN.karte}" stroke-width="1.5"/>`;
      a0 = a1;
    });
    s += t(cx, cy + 5, `${zahl(anteil(bsp.werte[0]))} %`, { gr: begrenzen(ra * 0.32, 10, 18), farbe: FARBEN.wert, fett: 700, anker: 'middle' });
    const lx = cx + ra + 22;
    const n = bsp.kategorien.length;
    bsp.kategorien.forEach((name, i) => {
      const y = cy - (n * 22) / 2 + i * 22 + 12;
      s += rechteck(lx, y - 9, 11, 11, f(i), f(i) === FARBEN.rand ? '' : '');
      s += `<text x="${r(lx + 17)}" y="${r(y + 1)}" font-family="${SCHRIFT}" font-size="11.5" fill="${FARBEN.titel}" data-maxw="${r(Math.max(0, w - lx - 35))}">${esc(name)} <tspan font-weight="600" fill="${FARBEN.text}">${zahl(anteil(bsp.werte[i]))} %</tspan></text>`;
    });
    return s;
  },

  tabelle(b, bsp) {
    const { breite: w, hoehe: h } = b;
    const k = kopf(b);
    let s = karte(b) + k.s;
    if (h - k.y < 40) return s;
    const x0 = 18;
    const cw = (w - 36) / bsp.spalten.length;
    const zahlSpalte = bsp.spalten.map((_, i) => bsp.zeilen.every((z) => /^[\d.,\s%-]+$/.test(z[i])));
    const xText = (i) => (zahlSpalte[i] ? x0 + (i + 1) * cw - 10 : x0 + i * cw + 10);
    const anker = (i) => (zahlSpalte[i] ? 'end' : 'start');
    let y = k.y;
    s += rechteck(x0, y, w - 36, 26, FARBEN.kpiFlaeche);
    bsp.spalten.forEach((n, i) => (s += t(xText(i), y + 17, n, { gr: 11, farbe: FARBEN.kopfText, fett: 600, anker: anker(i), maxw: cw - 20 })));
    y += 26;
    for (const zeile of bsp.zeilen) {
      if (y + 25 > h - 10) break;
      zeile.forEach((c, i) => (s += t(xText(i), y + 16.5, c, { gr: 11.5, farbe: FARBEN.text, anker: anker(i), maxw: cw - 20 })));
      y += 25;
      s += `<line x1="${x0}" x2="${w - 18}" y1="${y}" y2="${y}" stroke="${FARBEN.gitter}"/>`;
    }
    return s;
  },

  matrix(b, bsp) {
    const { breite: w, hoehe: h } = b;
    const k = kopf(b);
    let s = karte(b) + k.s;
    if (h - k.y < 40) return s;
    const x0 = 18;
    const cw = (w - 36) / (bsp.spalten.length + 1);
    const alle = bsp.werte.flat();
    const min = Math.min(...alle);
    const max = Math.max(...alle);
    const stufe = (v) => WAERME[Math.min(3, Math.floor(((v - min) / (max - min || 1)) * 4))];
    let y = k.y;
    s += rechteck(x0, y, w - 36, 26, FARBEN.kpiFlaeche);
    bsp.spalten.forEach((n, i) => (s += t(x0 + (i + 2) * cw - 10, y + 17, n, { gr: 11, farbe: FARBEN.kopfText, fett: 600, anker: 'end', maxw: cw - 20 })));
    y += 26;
    for (const [j, name] of bsp.zeilen.entries()) {
      if (y + 26 > h - 10) break;
      s += t(x0 + 10, y + 17, name, { gr: 11.5, farbe: FARBEN.text, fett: 600, maxw: cw - 20 });
      bsp.werte[j].forEach((v, i) => {
        s += rechteck(x0 + (i + 1) * cw + 1, y + 1, cw - 2, 24, stufe(v));
        s += t(x0 + (i + 2) * cw - 10, y + 17, zahl(v), { gr: 11.5, farbe: FARBEN.text, anker: 'end', maxw: cw - 20 });
      });
      y += 26;
    }
    return s;
  },

  datenschnitt(b, bsp) {
    const { breite: w, hoehe: h } = b;
    // Wie die Filterleiste der Vorlage: Beschriftung in Versalien, Auswahl als Pille.
    let s = `<rect width="${w}" height="${h}" fill="none" pointer-events="all"/>`;
    s += t(2, 13, b.titel.toUpperCase(), { gr: 10, farbe: FARBEN.grau, fett: 600, abstand: 0.9, maxw: w - 4 });
    const bh = Math.min(30, h - 22);
    if (bh >= 16) {
      s += rechteck(1, 20, w - 2, bh, FARBEN.karte, ` rx="${r(bh / 2)}" stroke="${FARBEN.rand}"`);
      s += t(15, 20 + bh / 2 + 4.5, bsp.optionen[0], { gr: 12.5, farbe: FARBEN.text, maxw: w - 50 });
      s += `<path d="M${r(w - 22)} ${r(20 + bh / 2 - 2)} l3.5 3.5 l3.5 -3.5" fill="none" stroke="${FARBEN.grau}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return s;
  },

  text(b) {
    const { breite: w, hoehe: h } = b;
    const gr = begrenzen(h * 0.5, 12, 30);
    return (
      `<rect width="${w}" height="${h}" fill="none" pointer-events="all"/>` +
      t(2, h / 2 + gr * 0.36, b.titel, { gr, farbe: b.farbe || FARBEN.text, fett: 700, abstand: -0.2, maxw: w - 4 })
    );
  },
};

/** Kürzt Texte mit data-maxw, die nicht passen, mit „…“. */
function kuerzen(svg) {
  for (const el of svg.querySelectorAll('text[data-maxw]')) {
    const max = Number(el.dataset.maxw);
    if (max <= 0) {
      el.textContent = '';
      continue;
    }
    if (el.getComputedTextLength() <= max) continue;
    const voll = el.textContent;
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
  const palette = daten.farbpalette;

  let defs =
    `<pattern id="raster" width="32" height="32" patternUnits="userSpaceOnUse">` +
    `<path d="M32 0H0V32" fill="none" stroke="${FARBEN.gitter}"/></pattern>`;
  let inhalt = '';

  for (const b of mockup.bausteine) {
    const k = katalog[b.typ];
    const f = farbfolge(b, b.typ === 'ring' ? palette.anteilfarben : palette.datenfarben);
    const fehlt = brauchtKennzahl(b.typ) && !b.kennzahl.trim();
    const gewaehlt = b.id === auswahl;
    const label = `${k.name}: ${b.titel}${fehlt ? ' – Kennzahl fehlt' : ''}${b.notiz.trim() ? ' – mit Notiz' : ''}. Position ${b.x}, ${b.y}. Größe ${b.breite} × ${b.hoehe}.`;
    defs += `<clipPath id="clip-${b.id}"><rect x="-1" y="-1" width="${b.breite + 2}" height="${b.hoehe + 2}"/></clipPath>`;

    inhalt +=
      `<g class="baustein" data-id="${b.id}" tabindex="0" role="button" aria-pressed="${gewaehlt}" aria-label="${esc(label)}" transform="translate(${b.x} ${b.y})">` +
      `<g clip-path="url(#clip-${b.id})">${ZEICHNER[b.typ](b, k.beispiel, f)}</g>`;

    // Bildschirm-Hinweise oben rechts: „Kennzahl fehlt“ und Notiz-Symbol (wie das i der Vorlage).
    let rechts = b.breite - 8;
    if (fehlt) {
      inhalt +=
        `<g class="nur-bildschirm" pointer-events="none">` +
        `<rect x="1" y="1" width="${b.breite - 2}" height="${b.hoehe - 2}" fill="none" stroke="${FARBEN.fehler}" stroke-width="2" stroke-dasharray="6 4"/>` +
        rechteck(rechts - 104, 7, 104, 20, '#FAE4E8', ` rx="3" stroke="${FARBEN.fehler}"`) +
        t(rechts - 52, 21, 'Kennzahl fehlt', { gr: 11, farbe: '#6B001E', anker: 'middle', fett: 600 }) +
        `</g>`;
      rechts -= 112;
    }
    if (b.notiz.trim() && rechts > 24 && !['datenschnitt', 'text'].includes(b.typ)) {
      inhalt +=
        `<g class="nur-bildschirm" pointer-events="none"><title>${esc(b.notiz)}</title>` +
        `<circle cx="${rechts - 9.5}" cy="17" r="9.5" fill="${FARBEN.karte}" stroke="${FARBEN.rand}"/>` +
        t(rechts - 9.5, 21, 'i', { gr: 11, farbe: '#7F7E7D', anker: 'middle', fett: 600 }) +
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
      t(SEITE.breite / 2, SEITE.hoehe / 2 - 8, 'Ziehe einen Baustein aus der Leiste auf die Seite', { gr: 28, farbe: FARBEN.grau, anker: 'middle', fett: 600 }) +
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
