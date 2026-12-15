// Speichern und Öffnen (.json) sowie PNG-Export ohne Bibliothek (SVG → Canvas → PNG).

import { einpassen, fehlendeAngaben, SEITE } from './zustand.js';

const SCHRIFTDATEI = 'fonts/dm-sans-latin.woff2';
let schriftDataUrl = null;

/** Lädt DM Sans als data:-URL, damit die Schrift im exportierten Bild steckt. */
async function schriftEinbetten() {
  if (schriftDataUrl !== null) return schriftDataUrl;
  try {
    const puffer = new Uint8Array(await (await fetch(SCHRIFTDATEI)).arrayBuffer());
    let binaer = '';
    for (let i = 0; i < puffer.length; i += 0x8000) binaer += String.fromCharCode(...puffer.subarray(i, i + 0x8000));
    schriftDataUrl = `data:font/woff2;base64,${btoa(binaer)}`;
  } catch {
    schriftDataUrl = '';
  }
  return schriftDataUrl;
}

// Auf claude.ai laufen Downloads über die Plattform („downloads“), lokal über einen normalen Link.
let plattform = null;
export function downloadsVorbereiten() {
  if (typeof window.claude?.use !== 'function') return;
  window.claude.use('downloads').then((d) => (plattform = d), () => (plattform = null));
}

/** Ergebnis: { ok, grund } – grund ist ein verständlicher Text, wenn nichts gespeichert wurde. */
export async function herunterladen(blob, name) {
  if (plattform) {
    try {
      await plattform.save({ filename: name, data: blob });
      return { ok: true };
    } catch (e) {
      const grund = e?.code === 'declined'
        ? 'Das Speichern wurde abgebrochen.'
        : 'Speichern ist in dieser Ansicht nicht möglich. Bitte die Anwendung lokal starten (siehe README.md).';
      return { ok: false, grund };
    }
  }
  linkDownload(blob, name);
  return { ok: true };
}

function linkDownload(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function dateiname(m, endung) {
  const basis = (m.steckbrief.berichtstitel || 'mockup')
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
  return `${basis || 'mockup'}.${endung}`;
}

export async function speichern(m) {
  const name = dateiname(m, 'json');
  const ergebnis = await herunterladen(new Blob([JSON.stringify(m, null, 2) + '\n'], { type: 'application/json' }), name);
  return { name, ...ergebnis };
}

function bildLaden(url) {
  return new Promise((ok, fehler) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fehler(new Error('Bild konnte nicht erzeugt werden.'));
    img.src = url;
  });
}

/** Exportiert die Seite ohne Raster, Auswahl und Bildschirm-Hinweise als PNG (doppelte Auflösung). */
export async function alsBild(svg, m) {
  const kopie = svg.cloneNode(true);
  kopie.querySelectorAll('.nur-bildschirm').forEach((n) => n.remove());
  kopie.querySelectorAll('[tabindex]').forEach((n) => ['tabindex', 'role', 'aria-label', 'aria-pressed'].forEach((a) => n.removeAttribute(a)));
  for (const a of ['class', 'style', 'role', 'aria-label', 'id']) kopie.removeAttribute(a);
  kopie.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  kopie.setAttribute('width', SEITE.breite);
  kopie.setAttribute('height', SEITE.hoehe);
  const schrift = await schriftEinbetten();
  if (schrift) {
    const stil = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    stil.textContent = `@font-face{font-family:'DM Sans';src:url(${schrift}) format('woff2');font-weight:100 1000;font-style:normal;}`;
    kopie.insertBefore(stil, kopie.firstChild);
  }

  const text = new XMLSerializer().serializeToString(kopie);
  const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = await bildLaden(url);
    if (img.decode) await img.decode().catch(() => {});
    const canvas = document.createElement('canvas');
    canvas.width = SEITE.breite * 2;
    canvas.height = SEITE.hoehe * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.drawImage(img, 0, 0, SEITE.breite, SEITE.hoehe);
    const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png'));
    const name = dateiname(m, 'png');
    return { name, ...(await herunterladen(blob, name)) };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function dateiLesen(datei) {
  return new Promise((ok, fehler) => {
    const leser = new FileReader();
    leser.onload = () => ok(String(leser.result));
    leser.onerror = () => fehler(leser.error);
    leser.readAsText(datei, 'utf-8');
  });
}

const KEIN_MOCKUP = 'Die Datei ist kein Mockup des Power BI Mockup Builders. Bitte eine Datei wählen, die mit „Speichern“ erstellt wurde.';

/**
 * Prüft den Inhalt einer Datei. Ergebnis: { mockup, hinweis } oder { fehler }.
 * Das aktuelle Mockup wird hier nie verändert.
 */
export function mockupPruefen(text, daten, palette) {
  let o;
  try {
    o = JSON.parse(text);
  } catch {
    return { fehler: 'Die Datei konnte nicht gelesen werden: Sie enthält kein gültiges JSON. Bitte eine Datei wählen, die mit „Speichern“ erstellt wurde.' };
  }
  if (!o || typeof o !== 'object' || Array.isArray(o) || o.version !== 1 || !o.steckbrief || typeof o.steckbrief !== 'object' || !Array.isArray(o.bausteine)) {
    return { fehler: KEIN_MOCKUP };
  }

  const typen = new Set(daten.bausteinkatalog.map((k) => k.typ));
  const farben = new Set(palette.map((f) => f.toLowerCase()));
  const text_ = (v, max) => {
    if (v === undefined || v === null) return '';
    if (typeof v !== 'string') throw new Error();
    return v.slice(0, max);
  };

  try {
    const s = o.steckbrief;
    const steckbrief = {
      berichtstitel: text_(s.berichtstitel, 80),
      fachbereich: text_(s.fachbereich, 60),
      ziel: text_(s.ziel, 300),
      zielgruppe: text_(s.zielgruppe, 100),
      status: s.status === 'Abgestimmt' ? 'Abgestimmt' : 'Entwurf',
      abgestimmtAm: typeof s.abgestimmtAm === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.abgestimmtAm) ? s.abgestimmtAm : null,
    };
    const ids = new Set();
    const bausteine = o.bausteine.map((b, i) => {
      if (!b || typeof b !== 'object' || !typen.has(b.typ)) throw new Error();
      for (const k of ['x', 'y', 'breite', 'hoehe']) if (!Number.isFinite(b[k])) throw new Error();
      let id = typeof b.id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(b.id) ? b.id : `b${i + 1}`;
      while (ids.has(id)) id = `${id}x`;
      ids.add(id);
      const katalogName = daten.bausteinkatalog.find((k) => k.typ === b.typ).name;
      return {
        id,
        typ: b.typ,
        ...einpassen(b),
        titel: text_(b.titel, 80).trim() ? text_(b.titel, 80) : katalogName,
        kennzahl: text_(b.kennzahl, 100),
        dimension: text_(b.dimension, 100),
        filter: text_(b.filter, 100),
        notiz: text_(b.notiz, 500),
        farbe: typeof b.farbe === 'string' && farben.has(b.farbe.toLowerCase()) ? b.farbe : null,
      };
    });
    const mockup = { version: 1, steckbrief, seite: { format: '16:9', raster: 8 }, bausteine };

    let hinweis = '';
    if (steckbrief.status === 'Abgestimmt' && fehlendeAngaben(mockup).length) {
      steckbrief.status = 'Entwurf';
      steckbrief.abgestimmtAm = null;
      hinweis = 'Die Datei war als „Abgestimmt“ markiert, aber Angaben fehlen. Der Status steht deshalb auf „Entwurf“.';
    } else if (steckbrief.status === 'Entwurf') {
      steckbrief.abgestimmtAm = null;
    }
    return { mockup, hinweis };
  } catch {
    return { fehler: KEIN_MOCKUP };
  }
}
