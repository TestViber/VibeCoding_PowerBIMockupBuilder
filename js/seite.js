// Bedienung der Berichtsseite: auswählen, verschieben, Größe ändern – mit Maus und Tastatur.

import {
  auswaehlen, findeBaustein, einpassen, groesseEinpassen, geometrieSetzen, bausteinLoeschen, SEITE,
} from './zustand.js';

/** Bildschirmkoordinaten → Seitenkoordinaten (0–1280 × 0–720). */
export function seitenPunkt(svg, clientX, clientY) {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

export function aufSeite(p) {
  return p.x >= 0 && p.y >= 0 && p.x <= SEITE.breite && p.y <= SEITE.hoehe;
}

export function bausteinFokussieren(svg, id) {
  svg.querySelector(`g.baustein[data-id="${id}"]`)?.focus({ preventScroll: true });
}

export function seiteEinrichten(svg, { beiEnter }) {
  let zug = null;

  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const g = e.target.closest('g.baustein');
    if (!g) {
      auswaehlen(null);
      return;
    }
    e.preventDefault();
    const id = g.dataset.id;
    const griff = Boolean(e.target.closest('[data-griff]'));
    auswaehlen(id);
    bausteinFokussieren(svg, id);
    const b = findeBaustein(id);
    zug = { id, griff, start: seitenPunkt(svg, e.clientX, e.clientY), geo: { ...b } };
    svg.setPointerCapture(e.pointerId);
  });

  svg.addEventListener('pointermove', (e) => {
    if (!zug) return;
    const b = findeBaustein(zug.id);
    if (!b) return;
    const p = seitenPunkt(svg, e.clientX, e.clientY);
    const dx = p.x - zug.start.x;
    const dy = p.y - zug.start.y;
    const neu = zug.griff
      ? groesseEinpassen(b, zug.geo.breite + dx, zug.geo.hoehe + dy)
      : einpassen({ ...zug.geo, x: zug.geo.x + dx, y: zug.geo.y + dy });
    geometrieSetzen(b, neu);
  });

  const ende = () => (zug = null);
  svg.addEventListener('pointerup', ende);
  svg.addEventListener('pointercancel', ende);

  svg.addEventListener('focusin', (e) => {
    const g = e.target.closest?.('g.baustein');
    if (g) auswaehlen(g.dataset.id);
  });

  svg.addEventListener('keydown', (e) => {
    const g = e.target.closest?.('g.baustein');
    if (!g) return;
    const b = findeBaustein(g.dataset.id);
    if (!b) return;
    const richtung = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (richtung) {
      e.preventDefault();
      const [rx, ry] = richtung.map((v) => v * SEITE.raster);
      const neu = e.shiftKey
        ? groesseEinpassen(b, b.breite + rx, b.hoehe + ry)
        : einpassen({ ...b, x: b.x + rx, y: b.y + ry });
      geometrieSetzen(b, neu);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      bausteinLoeschen(b.id);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      beiEnter();
    } else if (e.key === 'Escape') {
      auswaehlen(null);
      g.blur();
    }
  });
}
