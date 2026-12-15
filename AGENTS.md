# Power BI Mockup Builder – Hinweise für KI-Agenten

## Zweck
Browser-Anwendung, mit der ein Data Analyst im Termin mit dem Fachbereich per Drag & Drop ein Mockup einer Power-BI-Berichtsseite im Gewobag-Design entwirft, je Visual die Anforderung festhält und das Ergebnis als Datei (.json) und Bild (.png) speichert.
Status: Prototyp (Schulung), nur erfundene Testdaten. Fachliche Vorgaben: `BESCHREIBUNG.md`.

## Befehle
- Installieren: nichts – keine Pakete.
- Starten (lokal): `python -m http.server 8000`, dann http://localhost:8000 öffnen (nötig, weil `daten.json` per fetch geladen wird).
- Tests: manuell nach `TESTFAELLE.md`.
- Lint/Format: [TODO: optional, erst bei Weiterentwicklung]
- Sicherheits-Audit: entfällt, solange es keine Abhängigkeiten gibt. Laufzeit für den lokalen Start: Python 3 (geprüft mit 3.13).

## Architektur
- Stack: reines HTML, CSS und JavaScript (ES-Module), keine Frameworks, keine Build-Tools, keine externen Bibliotheken oder CDNs.
- Aufbau:
  - `index.html` – eine Ansicht: oben Werkzeugleiste, links Bausteinleiste, Mitte 16:9-Berichtsseite (SVG 1280 × 720), rechts Eigenschaften
  - `css/app.css` – Styles, nur Farben der Gewobag-Palette
  - `js/app.js` – Start, Werkzeugleiste, Bausteinleiste (Drag & Drop), Status
  - `js/zustand.js` – Zustand im Arbeitsspeicher, Regeln (Pflichtangaben, Raster, Statusrücksprung)
  - `js/bausteine.js` – zeichnet Seite und Bausteine als SVG
  - `js/seite.js` – Auswählen, Verschieben, Größe ändern mit Maus und Tastatur
  - `js/eigenschaften.js` – Steckbrief- und Bausteinformular
  - `js/speichern.js` – Speichern/Öffnen (.json mit Prüfung) und PNG-Export
  - `daten.json` – Bausteinkatalog mit Beispieldaten, Farbpalette, Beispiel-Mockups
  - `beispiele/` – Beispiel-Mockups und fehlerhafte Dateien zum Öffnen
  - `fonts/` – DM Sans (woff2) mit Lizenz
  - `bilder/gewobag-logo.png` – Gewobag-Logo (Standard oben links auf jeder neuen Seite, wird als data:-URL eingebettet)
  - `js/rueckfrage.js` – eigene Ja/Nein-Rückfrage (statt `confirm`, das in eingebetteten Ansichten blockiert ist)
- Visuals als SVG. PNG-Export ohne Bibliothek: SVG klonen, Elemente mit `class="nur-bildschirm"` entfernen, serialisieren → `<canvas>` → `toBlob('image/png')`.
- Drag & Drop mit Pointer-Events, Einrasten am Raster (8), Bausteine bleiben innerhalb der Seite.
- Speichern/Öffnen: Download bzw. Datei-Auswahl im JSON-Format wie `daten.json` → `beispielMockups`.
- Daten: keine personenbezogenen Daten, keine echten Daten, keine Verbindung zu anderen Systemen.

## Konventionen
- Oberfläche auf Deutsch, verständlich für Nicht-IT-Nutzer*innen.
- Nur Farben aus der Gewobag UI Farbpalette V11. Gestaltung der Bausteine nach der Vorlage „Gewobag App Report – Management“.
- Schrift DM Sans lokal aus `fonts/` (OFL, Paket @fontsource-variable/dm-sans 5.3.0), nie Google Fonts. Für den PNG-Export wird sie als data:-URL ins SVG eingebettet.
- Tastaturbedienbar, sichtbarer Fokus, ausreichende Kontraste, `lang="de"`.
- Daten im Browser nur im Arbeitsspeicher; kein localStorage.
- Datumswerte intern nach ISO 8601, Anzeige TT.MM.JJJJ.
- Jede inhaltliche Änderung läuft über `aendern()` in `js/zustand.js` (setzt „Abgestimmt“ zurück).

## Stolperfallen
- `daten.json` lässt sich bei Öffnen per Doppelklick (file://) nicht laden → immer über den lokalen Webserver starten.
- Beim PNG-Export müssen Schriften und Farben im SVG als Attribute stehen, sonst fehlen sie im Bild.
- `beispiele/6-…` und `beispiele/7-…` sind absichtlich kaputt (Testfall 8).
- Neuer Bausteintyp: Eintrag mit `beispiel` in `daten.json` → `bausteinkatalog`, Zeichner in `js/bausteine.js` (`ZEICHNER`), Standardgröße in `js/app.js` (`STANDARDGROESSE`), ggf. `OHNE_KENNZAHL` in `js/zustand.js`; danach BESCHREIBUNG und TESTFAELLE ergänzen.
