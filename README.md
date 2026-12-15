# Power BI Mockup Builder

Mockups für Power-BI-Berichtsseiten per Drag & Drop entwerfen, gemeinsam mit dem Fachbereich, im Gewobag-Design und ohne echte Daten.

> **Prototyp aus der VibeCoding-Schulung. Nur erfundene Testdaten, nicht für den Betrieb.**
> Soll das Werkzeug später von Kolleg*innen genutzt werden, wird es in ein Azure-DevOps-Repository überführt und vorher auf Sicherheit und Barrierefreiheit geprüft.

## Online ansehen
https://testviber.github.io/VibeCoding_PowerBIMockupBuilder/

Die Seite ist öffentlich (GitHub Pages, Branch `claude/upbeat-edison-0siake`) und wird nach jedem Hochladen auf diesen Branch nach ein bis zwei Minuten aktualisiert. Nur erfundene Inhalte eingeben. Eingaben bleiben im Browser und werden nicht auf GitHub gespeichert.

## Lokal starten
1. Im Projektordner: `python -m http.server 8000`
2. Im Browser http://localhost:8000 öffnen

## Bedienung
- Bausteine aus der linken Leiste auf die Seite ziehen oder anklicken.
- Baustein anklicken: rechts Titel, Kennzahl, Dimension, Filter, Notiz und Farbe erfassen.
- Ohne Auswahl zeigt die rechte Seite den Steckbrief des Berichts.
- Tastatur: Tab wählt einen Baustein, Pfeiltasten verschieben, Umschalt + Pfeiltasten ändern die Größe, Eingabetaste springt zu den Angaben, Entf löscht, Esc hebt die Auswahl auf.
- Oben: Neu, Öffnen, Speichern (.json), Als Bild exportieren (.png), Status.
- Beispiel-Mockups zum Ausprobieren liegen in `beispiele/` („Öffnen …“).

## Dateien
| Datei | Wozu |
|---|---|
| `BESCHREIBUNG.md` | Fachliche Vorgabe und Entscheidungen zu den Rückfragen |
| `TESTFAELLE.md` | Testfälle, nach jeder Änderung wiederholen |
| `EINSATZREIFE.md` | Bewertung am Ende |
| `PROMPT.md` | Prompt „Erst fragen, dann bauen“ |
| `AGENTS.md`, `CLAUDE.md` | Hinweise für KI-Agenten |
| `daten.json` | Erfundene Testdaten und Farbpalette (Gewobag UI Farbpalette V11) |
| `bilder/` | Gewobag-Logo für den Seitenkopf |
| `fonts/` | Schrift DM Sans, lokal, mit Lizenz (SIL Open Font License) |

## Verantwortlich
- Fachlich und Pflege: [TODO: Name]
- Vertretung: [TODO: Name]
