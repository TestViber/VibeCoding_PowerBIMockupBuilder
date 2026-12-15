// Rechter Bereich: ohne Auswahl der Steckbrief, sonst die Angaben des Bausteins.

import {
  zustand, aendern, auswaehlen, findeBaustein, brauchtKennzahl, bausteinLoeschen, TITEL_PLATZHALTER,
} from './zustand.js';

// Farbauswahl: nur Farben der Gewobag UI Farbpalette V11, benannt nach Skala und Stufe.
export const FARBAUSWAHL = [
  ['#006678', 'Blau 700'],
  ['#0391A9', 'Blau 600'],
  ['#3ABDD8', 'Blau 500'],
  ['#81D0E4', 'Blau 350'],
  ['#884B79', 'Violett 500'],
  ['#6E2860', 'Violett 600'],
  ['#3B3B38', 'Anthrazit 700'],
  ['#AAA9A8', 'Anthrazit 350'],
];

let formular;
let ueberschrift;

export function eigenschaftenEinrichten(form, titelElement) {
  formular = form;
  ueberschrift = titelElement;
  form.addEventListener('submit', (e) => e.preventDefault());
}

export function eigenschaftenZeichnen() {
  formular.replaceChildren();
  const b = findeBaustein(zustand.auswahl);
  if (b) bausteinFormular(b);
  else steckbriefFormular();
}

export function erstesFeldFokussieren() {
  (document.getElementById('eig-titel') || formular.querySelector('input, textarea, select'))?.focus();
}

export function positionAktualisieren() {
  const el = document.getElementById('eig-position');
  const b = findeBaustein(zustand.auswahl);
  if (el && b) el.textContent = `Position x ${b.x}, y ${b.y} · Größe ${b.breite} × ${b.hoehe} (Raster 8)`;
}

function element(tag, eigenschaften = {}, ...kinder) {
  const el = document.createElement(tag);
  Object.assign(el, eigenschaften);
  el.append(...kinder);
  return el;
}

function feld({ id, label, wert, max, mehrzeilig = false, hilfe = '', beiEingabe, zeilen = 3 }) {
  const eingabe = mehrzeilig ? element('textarea', { id, rows: zeilen }) : element('input', { id, type: 'text' });
  eingabe.maxLength = max;
  eingabe.value = wert;
  const hilfeText = element('p', { className: 'feld-hilfe', id: `${id}-hilfe` });
  const fehler = element('p', { className: 'feld-fehler', id: `${id}-fehler`, hidden: true });
  eingabe.setAttribute('aria-describedby', `${id}-hilfe ${id}-fehler`);
  const zaehlen = () => (hilfeText.textContent = `${hilfe ? `${hilfe} · ` : ''}${eingabe.value.length}/${max} Zeichen`);
  zaehlen();
  eingabe.addEventListener('input', () => {
    zaehlen();
    beiEingabe(eingabe.value, eingabe, fehler);
  });
  formular.append(element('div', { className: 'feld' }, element('label', { htmlFor: id, textContent: label }), eingabe, hilfeText, fehler));
  return eingabe;
}

/**
 * Setzt den Berichtstitel. Textfelder, die bisher den Berichtstitel (oder den Platzhalter) zeigen,
 * übernehmen den neuen Titel. Von Hand geänderte Textfelder bleiben, wie sie sind.
 */
function berichtstitelSetzen(m, v) {
  const alt = m.steckbrief.berichtstitel.trim() || TITEL_PLATZHALTER;
  m.steckbrief.berichtstitel = v;
  for (const b of m.bausteine) {
    if (b.typ === 'text' && b.titel === alt) b.titel = v.trim() || TITEL_PLATZHALTER;
  }
}

function steckbriefFormular() {
  ueberschrift.textContent = 'Steckbrief';
  const s = zustand.mockup.steckbrief;
  formular.append(element('p', { className: 'hilfe', textContent: 'Kein Baustein ausgewählt. Hier stehen die Angaben zum ganzen Bericht.' }));
  const pflicht = 'Pflicht für „Abgestimmt“';
  feld({ id: 'sb-titel', label: 'Berichtstitel', wert: s.berichtstitel, max: 80, hilfe: pflicht, beiEingabe: (v) => aendern((m) => berichtstitelSetzen(m, v)) });
  feld({ id: 'sb-fachbereich', label: 'Fachbereich', wert: s.fachbereich, max: 60, hilfe: pflicht, beiEingabe: (v) => aendern((m) => (m.steckbrief.fachbereich = v)) });
  feld({ id: 'sb-ziel', label: 'Ziel des Berichts', wert: s.ziel, max: 300, mehrzeilig: true, zeilen: 4, hilfe: pflicht, beiEingabe: (v) => aendern((m) => (m.steckbrief.ziel = v)) });
  feld({ id: 'sb-zielgruppe', label: 'Zielgruppe', wert: s.zielgruppe, max: 100, hilfe: 'Optional', beiEingabe: (v) => aendern((m) => (m.steckbrief.zielgruppe = v)) });
  formular.append(element('p', { className: 'hinweis-datenschutz', textContent: 'Bitte keine Namen oder anderen personenbezogenen Daten eintragen.' }));
}

function bausteinFormular(b) {
  ueberschrift.textContent = 'Baustein';

  // Typ
  const typ = element('select', { id: 'eig-typ' });
  for (const k of zustand.daten.bausteinkatalog) typ.append(element('option', { value: k.typ, textContent: k.name, selected: k.typ === b.typ }));
  typ.addEventListener('change', () => {
    aendern(() => (b.typ = typ.value));
    eigenschaftenZeichnen();
    document.getElementById('eig-typ')?.focus();
  });
  formular.append(element('div', { className: 'feld' }, element('label', { htmlFor: 'eig-typ', textContent: 'Typ' }), typ));

  // Titel (Pflicht)
  const titel = feld({
    id: 'eig-titel', label: 'Titel', wert: b.titel, max: 80, hilfe: 'Pflicht',
    beiEingabe: (v, eingabe, fehler) => {
      if (!v.trim()) {
        eingabe.setAttribute('aria-invalid', 'true');
        fehler.hidden = false;
        fehler.textContent = 'Der Titel ist ein Pflichtfeld. Ohne Eingabe bleibt der bisherige Titel.';
        return;
      }
      eingabe.removeAttribute('aria-invalid');
      fehler.hidden = true;
      aendern(() => (b.titel = v));
    },
  });
  titel.addEventListener('blur', () => {
    if (titel.value.trim()) return;
    titel.value = b.titel;
    titel.removeAttribute('aria-invalid');
    document.getElementById('eig-titel-fehler').hidden = true;
    titel.dispatchEvent(new Event('input'));
  });

  feld({
    id: 'eig-kennzahl', label: 'Kennzahl', wert: b.kennzahl, max: 100,
    hilfe: brauchtKennzahl(b.typ) ? 'Pflicht für „Abgestimmt“, z. B. „Leerstandsquote in %“' : 'Optional bei diesem Typ',
    beiEingabe: (v) => aendern(() => (b.kennzahl = v)),
  });
  feld({ id: 'eig-dimension', label: 'Dimension / Zeitachse', wert: b.dimension, max: 100, hilfe: 'z. B. „Monat“, „Bezirk“', beiEingabe: (v) => aendern(() => (b.dimension = v)) });
  feld({ id: 'eig-filter', label: 'Filter', wert: b.filter, max: 100, beiEingabe: (v) => aendern(() => (b.filter = v)) });
  feld({ id: 'eig-notiz', label: 'Notiz', wert: b.notiz, max: 500, mehrzeilig: true, zeilen: 4, beiEingabe: (v) => aendern(() => (b.notiz = v)) });

  // Farbe
  const farben = element('div', { className: 'farben' });
  const option = (wert, name) => {
    const radio = element('input', { type: 'radio', name: 'farbe', value: wert, checked: (b.farbe || '') === wert });
    radio.addEventListener('change', () => aendern(() => (b.farbe = wert || null)));
    const feldchen = element('span', { className: 'farbfeld' });
    if (wert) feldchen.style.background = wert;
    else feldchen.classList.add('farbfeld-auto');
    return element('label', { className: 'farbe-option' }, radio, feldchen, element('span', { textContent: name }));
  };
  farben.append(option('', 'Automatisch'), ...FARBAUSWAHL.map(([wert, name]) => option(wert, name)));
  formular.append(element('fieldset', {}, element('legend', { textContent: 'Farbe (Gewobag UI Farbpalette)' }), farben));

  formular.append(element('p', { className: 'feld-hilfe', id: 'eig-position' }));
  positionAktualisieren();

  const loeschen = element('button', { type: 'button', className: 'knopf-gefahr', textContent: 'Baustein löschen' });
  loeschen.addEventListener('click', () => bausteinLoeschen(b.id));
  const zurueck = element('button', { type: 'button', className: 'knopf-sekundaer', textContent: 'Zum Steckbrief' });
  zurueck.addEventListener('click', () => auswaehlen(null));
  formular.append(element('div', { className: 'knopfreihe' }, zurueck, loeschen));
}
