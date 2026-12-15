// Einstieg: lädt daten.json, verbindet Werkzeugleiste, Bausteinleiste, Seite und Eigenschaften.

import {
  zustand, abonnieren, melden, leeresMockup, mockupSetzen, aendern, auswaehlen, einpassen, neueId,
  katalogEintrag, fehlendeAngaben, heuteIso, datumAnzeige,
} from './zustand.js';
import { zeichneSeite, logoSetzen } from './bausteine.js';
import { seiteEinrichten, seitenPunkt, aufSeite, bausteinFokussieren } from './seite.js';
import { eigenschaftenEinrichten, eigenschaftenZeichnen, positionAktualisieren, erstesFeldFokussieren, FARBAUSWAHL } from './eigenschaften.js';
import { speichern, alsBild, dateiLesen, mockupPruefen, downloadsVorbereiten } from './speichern.js';
import { rueckfrage, rueckfrageEinrichten } from './rueckfrage.js';

const $ = (id) => document.getElementById(id);
const svg = $('seite');

const STANDARDGROESSE = {
  kpi: [280, 140], saeule: [480, 280], balken: [400, 256], linie: [480, 280], kombi: [480, 280],
  ring: [360, 240], tabelle: [400, 240], matrix: [400, 200], datenschnitt: [264, 56], text: [600, 48],
  logo: [216, 64], schaltflaeche: [184, 40], navigation: [560, 40], kachelschnitt: [400, 56], zeitraum: [320, 88],
  bild: [320, 200], form: [400, 240], trennlinie: [600, 40],
  karten: [560, 152], messgeraet: [304, 208], saeuleStapel: [480, 280], balken100: [480, 232], flaechen: [480, 280],
  wasserfall: [480, 280], treemap: [400, 256], trichter: [400, 256], punkt: [400, 280],
};

// --- Meldungen ---

let meldungTimer;
function hinweis(text) {
  $('meldung').textContent = text;
  clearTimeout(meldungTimer);
  meldungTimer = setTimeout(() => ($('meldung').textContent = ''), 8000);
}

function fehlerZeigen(titel, liste = []) {
  $('fehler-titel').textContent = titel;
  $('fehler-liste').replaceChildren(...liste.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
  $('fehler').hidden = false;
}
function fehlerAusblenden() {
  $('fehler').hidden = true;
}

// --- Darstellung ---

function zeichne() {
  zeichneSeite(svg, zustand.mockup, zustand.daten, zustand.auswahl);
}

function statusZeigen() {
  const s = zustand.mockup.steckbrief;
  $('status').value = s.status;
  $('status-datum').textContent = s.status === 'Abgestimmt' && s.abgestimmtAm ? `am ${datumAnzeige(s.abgestimmtAm)}` : '';
  document.body.dataset.status = s.status;
}

abonnieren((art, detail) => {
  switch (art) {
    case 'seite': zeichne(); positionAktualisieren(); break;
    case 'auswahl': zeichne(); eigenschaftenZeichnen(); break;
    case 'neu': zeichne(); eigenschaftenZeichnen(); statusZeigen(); break;
    case 'status': statusZeigen(); break;
    case 'hinweis': hinweis(detail); break;
    default: break;
  }
});

// --- Bausteine einfügen ---

function freiePosition(breite, hoehe) {
  const belegt = zustand.mockup.bausteine;
  for (let y = 16; y + hoehe <= 720; y += 16) {
    for (let x = 16; x + breite <= 1280; x += 16) {
      const frei = belegt.every((b) => x + breite <= b.x || b.x + b.breite <= x || y + hoehe <= b.y || b.y + b.hoehe <= y);
      if (frei) return { x, y };
    }
  }
  return { x: 16, y: 16 };
}

function einfuegen(typ, punkt) {
  const k = katalogEintrag(typ);
  const [breite, hoehe] = STANDARDGROESSE[typ];
  const pos = punkt ? { x: punkt.x - breite / 2, y: punkt.y - hoehe / 2 } : freiePosition(breite, hoehe);
  const b = {
    id: neueId(zustand.mockup),
    typ,
    ...einpassen({ ...pos, breite, hoehe }),
    titel: k.beispiel.text || k.name,
    kennzahl: '',
    dimension: '',
    filter: '',
    notiz: '',
    farbe: null,
  };
  aendern((m) => m.bausteine.push(b));
  auswaehlen(b.id);
  bausteinFokussieren(svg, b.id);
  hinweis(`${k.name} eingefügt. Mit den Pfeiltasten verschieben, mit Umschalt + Pfeiltasten die Größe ändern.`);
}

// Gruppen der Bausteinleiste (Reihenfolge wie in daten.json).
const GRUPPEN = [
  ['Kennzahlen', ['kpi', 'karten', 'messgeraet']],
  ['Diagramme', ['saeule', 'saeuleStapel', 'balken', 'balken100', 'linie', 'flaechen', 'kombi', 'wasserfall', 'ring', 'treemap', 'trichter', 'punkt']],
  ['Tabellen', ['tabelle', 'matrix']],
  ['Filter', ['datenschnitt', 'kachelschnitt', 'zeitraum']],
  ['Text und Bedienung', ['text', 'schaltflaeche', 'navigation']],
  ['Gestaltung', ['bild', 'form', 'trennlinie', 'logo']],
];

function katalogAufbauen() {
  const liste = $('katalog');
  let geist = null;
  let ziehen = null;
  let klickUnterdruecken = false;

  let gruppe = '';
  for (const k of zustand.daten.bausteinkatalog) {
    const neueGruppe = GRUPPEN.find(([, typen]) => typen.includes(k.typ))?.[0] || 'Weitere';
    if (neueGruppe !== gruppe) {
      gruppe = neueGruppe;
      const kopf = document.createElement('li');
      kopf.className = 'katalog-gruppe';
      kopf.innerHTML = '<h3></h3>';
      kopf.firstChild.textContent = gruppe;
      liste.append(kopf);
    }
    const knopf = document.createElement('button');
    knopf.type = 'button';
    knopf.className = 'baustein-knopf';
    knopf.textContent = k.name;
    knopf.setAttribute('aria-label', `${k.name} auf der Seite einfügen`);

    knopf.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      ziehen = { typ: k.typ, sx: e.clientX, sy: e.clientY, aktiv: false };
      knopf.setPointerCapture(e.pointerId);
    });
    knopf.addEventListener('pointermove', (e) => {
      if (!ziehen) return;
      if (!ziehen.aktiv && Math.hypot(e.clientX - ziehen.sx, e.clientY - ziehen.sy) > 5) {
        ziehen.aktiv = true;
        geist = Object.assign(document.createElement('div'), { className: 'ziehgeist', textContent: k.name });
        geist.setAttribute('aria-hidden', 'true');
        document.body.append(geist);
      }
      if (geist) {
        geist.style.left = `${e.clientX}px`;
        geist.style.top = `${e.clientY}px`;
      }
    });
    const zugEnde = (e, abbruch) => {
      if (ziehen?.aktiv) {
        klickUnterdruecken = true;
        const p = seitenPunkt(svg, e.clientX, e.clientY);
        if (!abbruch && aufSeite(p)) einfuegen(ziehen.typ, p);
      }
      geist?.remove();
      geist = null;
      ziehen = null;
    };
    knopf.addEventListener('pointerup', (e) => zugEnde(e, false));
    knopf.addEventListener('pointercancel', (e) => zugEnde(e, true));
    knopf.addEventListener('click', () => {
      if (klickUnterdruecken) {
        klickUnterdruecken = false;
        return;
      }
      einfuegen(k.typ, null);
    });
    const eintrag = document.createElement('li');
    eintrag.append(knopf);
    liste.append(eintrag);
  }
}

// --- Werkzeugleiste ---

async function verwerfenErlaubt(frage) {
  return !zustand.geaendert || rueckfrage(frage, 'Änderungen verwerfen');
}

function werkzeugleisteEinrichten() {
  $('btn-neu').addEventListener('click', async () => {
    if (!(await verwerfenErlaubt('Es gibt ungespeicherte Änderungen. Trotzdem ein neues Mockup anlegen?'))) return;
    fehlerAusblenden();
    mockupSetzen(leeresMockup());
    hinweis('Neues, leeres Mockup angelegt.');
  });

  $('btn-oeffnen').addEventListener('click', () => $('datei').click());
  $('datei').addEventListener('change', async (e) => {
    const datei = e.target.files[0];
    e.target.value = '';
    if (!datei) return;
    let text;
    try {
      text = await dateiLesen(datei);
    } catch {
      fehlerZeigen('Die Datei konnte nicht gelesen werden. Das aktuelle Mockup bleibt erhalten.');
      return;
    }
    const { datenfarben, anteilfarben } = zustand.daten.farbpalette;
    const palette = FARBAUSWAHL.map(([f]) => f).concat(datenfarben, anteilfarben);
    const ergebnis = mockupPruefen(text, zustand.daten, palette);
    if (ergebnis.fehler) {
      fehlerZeigen(`„${datei.name}“ konnte nicht geöffnet werden. Das aktuelle Mockup bleibt erhalten.`, [ergebnis.fehler]);
      return;
    }
    if (!(await verwerfenErlaubt('Es gibt ungespeicherte Änderungen. Trotzdem die Datei öffnen?'))) return;
    fehlerAusblenden();
    mockupSetzen(ergebnis.mockup);
    hinweis(ergebnis.hinweis || `„${datei.name}“ geöffnet.`);
  });

  $('btn-speichern').addEventListener('click', async () => {
    const stand = JSON.stringify(zustand.mockup);
    const { name, ok, grund } = await speichern(zustand.mockup);
    if (!ok) {
      fehlerZeigen('Die Datei wurde nicht gespeichert.', grund ? [grund] : []);
      return;
    }
    if (JSON.stringify(zustand.mockup) === stand) zustand.geaendert = false;
    hinweis(`Gespeichert als „${name}“ (im Download-Ordner).`);
  });

  $('btn-png').addEventListener('click', async () => {
    try {
      const { name, ok, grund } = await alsBild(svg, zustand.mockup);
      if (ok) hinweis(`Bild exportiert als „${name}“ (im Download-Ordner).`);
      else fehlerZeigen('Das Bild wurde nicht gespeichert.', grund ? [grund] : []);
    } catch {
      fehlerZeigen('Das Bild konnte nicht erzeugt werden. Bitte erneut versuchen.');
    }
  });

  $('status').addEventListener('change', (e) => {
    const s = zustand.mockup.steckbrief;
    if (e.target.value === 'Abgestimmt') {
      const fehlt = fehlendeAngaben(zustand.mockup);
      if (fehlt.length) {
        e.target.value = 'Entwurf';
        fehlerZeigen('Der Status bleibt „Entwurf“. Für „Abgestimmt“ fehlt noch:', fehlt);
        return;
      }
      s.status = 'Abgestimmt';
      s.abgestimmtAm = heuteIso();
      hinweis(`Status „Abgestimmt“ gesetzt am ${datumAnzeige(s.abgestimmtAm)}.`);
    } else {
      s.status = 'Entwurf';
      s.abgestimmtAm = null;
      hinweis('Status „Entwurf“ gesetzt.');
    }
    fehlerAusblenden();
    zustand.geaendert = true;
    melden('status');
  });

  $('fehler-zu').addEventListener('click', fehlerAusblenden);

  window.addEventListener('beforeunload', (e) => {
    if (!zustand.geaendert) return;
    e.preventDefault();
    e.returnValue = '';
  });
}

// --- Start ---

async function start() {
  try {
    const antwort = await fetch('daten.json', { cache: 'no-store' });
    if (!antwort.ok) throw new Error();
    zustand.daten = await antwort.json();
  } catch {
    fehlerZeigen('Die Testdaten (daten.json) konnten nicht geladen werden.', [
      'Bitte die Anwendung über den lokalen Webserver starten: python -m http.server 8000',
      'Dann im Browser http://localhost:8000 öffnen.',
    ]);
    return;
  }
  downloadsVorbereiten();
  // Schrift laden, bevor Texte vermessen und gekürzt werden.
  await Promise.all([400, 600, 700].map((g) => document.fonts.load(`${g} 12px "DM Sans"`))).catch(() => {});
  await logoLaden();
  rueckfrageEinrichten();
  eigenschaftenEinrichten($('formular'), $('eig-titel-ueberschrift'));
  seiteEinrichten(svg, { beiEnter: erstesFeldFokussieren });
  katalogAufbauen();
  werkzeugleisteEinrichten();
  mockupSetzen(leeresMockup());
  document.body.dataset.bereit = 'ja';
}

/** Lädt das Gewobag-Logo als data:-URL (für Bildschirm und PNG-Export). */
async function logoLaden() {
  try {
    const antwort = await fetch('bilder/gewobag-logo.png');
    if (!antwort.ok) return;
    const blob = await antwort.blob();
    const url = await new Promise((ok, fehler) => {
      const leser = new FileReader();
      leser.onload = () => ok(String(leser.result));
      leser.onerror = () => fehler(leser.error);
      leser.readAsDataURL(blob);
    });
    logoSetzen(url);
  } catch {
    // Ohne Datei zeigt der Baustein den Schriftzug „Gewobag“.
  }
}

start();
