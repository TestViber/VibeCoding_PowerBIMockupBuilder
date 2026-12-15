// Zustand des Mockups (nur im Arbeitsspeicher) und gemeinsame Regeln.

import { rueckfrage } from './rueckfrage.js';

export const SEITE = { breite: 1280, hoehe: 720, raster: 8 };
export const MIN = { breite: 48, hoehe: 40 };

// Bausteintypen ohne Pflicht-Kennzahl (Entscheidung zu Rückfrage 1).
const OHNE_KENNZAHL = ['text', 'datenschnitt', 'kachelschnitt', 'zeitraum', 'schaltflaeche', 'navigation', 'bild', 'form', 'trennlinie', 'logo'];
export const TITEL_PLATZHALTER = 'Berichtstitel';

export const zustand = {
  daten: null, // Inhalt von daten.json
  mockup: null, // aktuelles Mockup
  auswahl: null, // ID des ausgewählten Bausteins oder null
  geaendert: false, // ungespeicherte Änderungen?
};

const hoerer = [];
export function abonnieren(fn) {
  hoerer.push(fn);
}
export function melden(art, detail) {
  for (const fn of hoerer) fn(art, detail);
}

export function leeresMockup() {
  return {
    version: 1,
    steckbrief: {
      berichtstitel: '',
      fachbereich: '',
      ziel: '',
      zielgruppe: '',
      status: 'Entwurf',
      abgestimmtAm: null,
    },
    seite: { format: '16:9', raster: SEITE.raster },
    // Standard jeder Berichtsseite: Gewobag-Logo oben links, daneben der Berichtstitel.
    bausteine: [
      { id: 'b1', typ: 'logo', x: 16, y: 16, breite: 216, hoehe: 64, titel: 'Gewobag-Logo', kennzahl: '', dimension: '', filter: '', notiz: '', farbe: null },
      { id: 'b2', typ: 'text', x: 248, y: 24, breite: 640, hoehe: 48, titel: TITEL_PLATZHALTER, kennzahl: '', dimension: '', filter: '', notiz: '', farbe: null },
    ],
  };
}

export function mockupSetzen(mockup) {
  zustand.mockup = mockup;
  zustand.auswahl = null;
  zustand.geaendert = false;
  melden('neu');
}

/** Jede inhaltliche Änderung läuft hierüber: markiert ungespeichert und setzt „Abgestimmt“ zurück. */
export function aendern(fn) {
  fn(zustand.mockup);
  zustand.geaendert = true;
  const s = zustand.mockup.steckbrief;
  if (s.status === 'Abgestimmt') {
    s.status = 'Entwurf';
    s.abgestimmtAm = null;
    melden('hinweis', 'Das Mockup wurde geändert. Der Status ist zurück auf „Entwurf“.');
    melden('status');
  }
  melden('seite');
}

export function auswaehlen(id) {
  if (zustand.auswahl === id) return;
  zustand.auswahl = id;
  melden('auswahl');
}

export function findeBaustein(id) {
  return zustand.mockup.bausteine.find((b) => b.id === id) || null;
}

export function katalogEintrag(typ) {
  return zustand.daten.bausteinkatalog.find((k) => k.typ === typ);
}

export function brauchtKennzahl(typ) {
  return !OHNE_KENNZAHL.includes(typ);
}

/** Liste der fehlenden Pflichtangaben für den Status „Abgestimmt“. */
export function fehlendeAngaben(m) {
  const fehlt = [];
  const s = m.steckbrief;
  if (!s.berichtstitel.trim()) fehlt.push('Berichtstitel');
  if (!s.fachbereich.trim()) fehlt.push('Fachbereich');
  if (!s.ziel.trim()) fehlt.push('Ziel des Berichts');
  m.bausteine.forEach((b, i) => {
    if (brauchtKennzahl(b.typ) && !b.kennzahl.trim()) {
      fehlt.push(`Kennzahl bei Baustein ${i + 1} „${b.titel}“`);
    }
  });
  return fehlt;
}

export async function bausteinLoeschen(id) {
  const index = zustand.mockup.bausteine.findIndex((b) => b.id === id);
  if (index < 0) return false;
  const titel = zustand.mockup.bausteine[index].titel;
  if (!(await rueckfrage(`Baustein „${titel}“ wirklich löschen?`, 'Löschen'))) return false;
  const jetzt = zustand.mockup.bausteine.findIndex((b) => b.id === id);
  if (jetzt < 0) return false;
  aendern((m) => m.bausteine.splice(jetzt, 1));
  zustand.auswahl = null;
  melden('auswahl');
  melden('hinweis', `Baustein „${titel}“ gelöscht.`);
  return true;
}

export function neueId(m) {
  let n = 1;
  const vergeben = new Set(m.bausteine.map((b) => b.id));
  while (vergeben.has(`b${n}`)) n++;
  return `b${n}`;
}

// --- Raster und Seitengrenzen ---

const begrenzen = (v, min, max) => Math.min(max, Math.max(min, v));
export const raste = (v) => Math.round(v / SEITE.raster) * SEITE.raster;

/** Rastet Position und Größe ein und hält den Baustein vollständig auf der Seite. */
export function einpassen(g) {
  const breite = begrenzen(raste(g.breite), MIN.breite, SEITE.breite);
  const hoehe = begrenzen(raste(g.hoehe), MIN.hoehe, SEITE.hoehe);
  return {
    x: begrenzen(raste(g.x), 0, SEITE.breite - breite),
    y: begrenzen(raste(g.y), 0, SEITE.hoehe - hoehe),
    breite,
    hoehe,
  };
}

/** Größe ändern, linke obere Ecke bleibt. */
export function groesseEinpassen(b, breite, hoehe) {
  return {
    x: b.x,
    y: b.y,
    breite: begrenzen(raste(breite), MIN.breite, SEITE.breite - b.x),
    hoehe: begrenzen(raste(hoehe), MIN.hoehe, SEITE.hoehe - b.y),
  };
}

/** Übernimmt Position/Größe nur, wenn sich wirklich etwas geändert hat. */
export function geometrieSetzen(b, g) {
  if (g.x === b.x && g.y === b.y && g.breite === b.breite && g.hoehe === b.hoehe) return;
  aendern(() => Object.assign(b, g));
}

// --- Datum ---

export function heuteIso() {
  const d = new Date();
  const zwei = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
}

export function datumAnzeige(iso) {
  if (!iso) return '';
  const [j, m, t] = iso.split('-');
  return `${t}.${m}.${j}`;
}
