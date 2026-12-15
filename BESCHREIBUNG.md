# Power BI Mockup Builder

## Ziel
Ein Data Analyst entwirft im Termin mit dem Fachbereich per Drag & Drop ein Mockup einer Power-BI-Berichtsseite im Gewobag-Design, hält zu jedem Visual die Anforderung fest und speichert das Ergebnis als Datei und Bild.

## Rollen
- Data Analyst: bedient die Anwendung, legt das Mockup an, platziert Bausteine, erfasst Anforderungen, speichert, exportiert und setzt den Status.
- Anforderer*in (Fachbereich): nennt Ziel und Kennzahlen, gibt im Termin Feedback und gibt das Mockup frei. Arbeitet in Version 1 nicht selbst in der Anwendung.

## Ablauf und Status
1. Neues Mockup anlegen und den Steckbrief ausfüllen (Berichtstitel, Fachbereich, Ziel, Zielgruppe).
2. Bausteine aus der Leiste auf die 16:9-Seite ziehen, verschieben und in der Größe ändern.
3. Baustein auswählen und Titel, Kennzahl, Dimension, Filter und Notiz erfassen.
4. Feedback im Termin direkt einarbeiten.
5. Mockup als Datei (.json) speichern und als Bild (.png) exportieren.
6. Nach Freigabe den Status auf „Abgestimmt“ setzen.

Mögliche Status: Entwurf (Standard), Abgestimmt.
Jede Änderung an einem abgestimmten Mockup setzt den Status zurück auf „Entwurf“.

## Angaben

Steckbrief (einmal je Mockup):

| Feld | Pflicht? | Format |
|------|----------|--------|
| Berichtstitel | Ja, für „Abgestimmt“ | Text, höchstens 80 Zeichen |
| Fachbereich | Ja, für „Abgestimmt“ | Text, höchstens 60 Zeichen |
| Ziel des Berichts | Ja, für „Abgestimmt“ | Text, höchstens 300 Zeichen |
| Zielgruppe | Nein | Text, höchstens 100 Zeichen |
| Status | Automatisch | Liste: Entwurf, Abgestimmt |
| Abgestimmt am | Automatisch | Datum, Anzeige TT.MM.JJJJ, gespeichert nach ISO 8601 |

Baustein (je Visual):

| Feld | Pflicht? | Format |
|------|----------|--------|
| Typ | Ja | Liste aus dem Bausteinkatalog |
| Titel | Ja | Text, höchstens 80 Zeichen, vorbelegt mit dem Typnamen |
| Kennzahl | Ja, für „Abgestimmt“ (außer Textfeld und Datenschnitt) | Text, höchstens 100 Zeichen, z. B. „Leerstandsquote in %“ |
| Dimension / Zeitachse | Nein | Text, höchstens 100 Zeichen, z. B. „Monat“, „Bezirk“ |
| Filter | Nein | Text, höchstens 100 Zeichen |
| Notiz | Nein | Text, höchstens 500 Zeichen |
| Farbe | Nein | Liste: Farben der Gewobag-Palette |
| Position und Größe | Automatisch | Rasterwerte auf der 16:9-Seite |

Bausteinkatalog Version 1 (jeweils mit erfundenen Beispieldaten): KPI-Karte, Säulendiagramm, Balkendiagramm, Liniendiagramm, Kombidiagramm (Säule + Linie), Ringdiagramm, Tabelle, Matrix, Datenschnitt (Dropdown), Textfeld für Überschriften.

Erweiterung des Bausteinkatalogs (Stand 15.12.2026, ebenfalls mit erfundenen Beispieldaten): Mehrzeilige Karte, Messgerät (Zielwert), Gestapeltes Säulendiagramm, 100 % gestapelte Balken, Flächendiagramm, Wasserfalldiagramm, Treemap, Trichterdiagramm, Punktdiagramm. Alle brauchen für „Abgestimmt“ eine Kennzahl.

Zusätzlich: Baustein „Gewobag-Logo“ (Bild `bilder/gewobag-logo.png`, braucht keine Kennzahl).

Bausteine ohne Daten (Stand 15.12.2026, brauchen keine Kennzahl): Schaltfläche (Beschriftung = Titel), Seitennavigation (Registerkarten zu Berichtsseiten), Datenschnitt (Kacheln), Datenschnitt (Zeitraum), Bild (Platzhalter), Rechteck (Hintergrund), Trennlinie. Rechtecke liegen immer hinter allen anderen Bausteinen. Die Bausteinleiste ist in Gruppen gegliedert: Kennzahlen, Diagramme, Tabellen, Filter, Text und Bedienung, Gestaltung.

## Regeln
- Wenn ein neues Mockup angelegt wird, dann stehen oben links das Gewobag-Logo und daneben ein Textfeld mit dem Berichtstitel bereits auf der Seite. Beide lassen sich verschieben, in der Größe ändern und löschen; das Logo steht auch in der Bausteinleiste.
- Wenn der Berichtstitel im Steckbrief geändert wird, dann übernimmt das Textfeld ihn, solange es nicht von Hand anders beschriftet wurde. Ohne Berichtstitel zeigt es „Berichtstitel“.
- Wenn ein Baustein auf die Seite gezogen wird, dann erscheint er mit Beispieldaten und Beispielbeschriftungen im Gewobag-Design.
- Wenn ein Baustein verschoben oder in der Größe geändert wird, dann rastet er am Raster ein und bleibt vollständig innerhalb der Seite.
- Wenn der Status auf „Abgestimmt“ gesetzt werden soll und Berichtstitel, Fachbereich, Ziel oder bei einem Baustein mit Daten die Kennzahl fehlt, dann nennt ein Hinweis, was fehlt, und der Status bleibt „Entwurf“. Bausteine ohne Daten (Textfeld, Datenschnitte, Schaltfläche, Seitennavigation, Bild, Rechteck, Trennlinie, Logo) brauchen keine Kennzahl.
- Wenn ein Baustein mit Daten keine Kennzahl hat, dann ist er auf der Seite sichtbar markiert (nicht im PNG-Export).
- Wenn ein abgestimmtes Mockup geändert wird, dann springt der Status auf „Entwurf“ zurück.
- Wenn eine Farbe gewählt wird, dann nur aus der Gewobag-Palette.
- Wenn ein Baustein gelöscht werden soll, dann erst nach Rückfrage.
- Wenn eine Datei geöffnet wird, die kein gültiges Mockup ist, dann erscheint eine verständliche Fehlermeldung und das aktuelle Mockup bleibt erhalten.
- Wenn es ungespeicherte Änderungen gibt und die Seite geschlossen wird, dann erscheint eine Warnung.

## Ansichten
Eine Ansicht mit vier Bereichen:
- Oben: Werkzeugleiste mit Neu, Öffnen, Speichern, Als Bild exportieren und Status.
- Links: Bausteinleiste mit dem Katalog.
- Mitte: Berichtsseite im Format 16:9 mit Raster.
- Rechts: Eigenschaften. Ohne Auswahl der Steckbrief, bei ausgewähltem Baustein dessen Angaben.

Design: Gewobag UI Farbpalette (Variante B, V11) und Gestaltung der Vorlage „Gewobag App Report – Management“ (Stand 15.12.2026):
- Karten weiß mit Rahmen Neutral 200, eckig; Titel 13 px halbfett in Anthrazit 700, Untertitel 11,5 px in Neutral 600 (zeigt Kennzahl, Dimension und Filter).
- KPI-Karte als Kachel in Blau 50 mit Rahmen Blau 200, Wert groß in Blau 700, Vergleich in Grün 650 bzw. Rot 650.
- Diagramme: Gitterlinien Neutral 100, Achsen 10 px in Neutral 600, geglättete Linien mit Punkten, Hauptreihe Blau 700 mit leichter Fläche, weitere Reihen Blau 500, ab der dritten gestrichelt grau. Säulen in Blau 200, der höchste Wert in Blau 700. Balken auf grauer Spur. Ring mit Anteil in der Mitte.
- Datenfarben in dieser Reihenfolge: 006678, 3ABDD8, AAA9A8, 81D0E4, D2D1D0; Anteile (Ring): 006678, 3ABDD8, B7E3EF, D2D1D0.
- Datenschnitt als Pille wie die Filterleiste der Vorlage.
- Schrift DM Sans, lokal eingebunden (SIL Open Font License), keine Google Fonts oder anderen externen Dienste.
Bedienung am Desktop; Tastaturbedienung und ausreichende Kontraste.

## Nicht-Ziele
- Wir bauen ausdrücklich nicht:
  - echte Daten oder eine Verbindung zu Power BI oder anderen Quellen,
  - einen Export als Power-BI-Datei (.pbix oder PBIR),
  - Anmeldung, Datenbank oder gleichzeitige Bearbeitung durch mehrere Personen,
  - mehr als eine Berichtsseite pro Mockup,
  - Custom Visuals, KI-Visuals oder Geo-Karten,
  - Versionsverwaltung oder Kommentarfunktion in der Anwendung,
  - Bearbeitung auf dem Smartphone,
  - Arbeit des Fachbereichs direkt in der Anwendung (Version 1).

## Testdaten
`daten.json` enthält nur erfundene Werte, keine echten Namen oder Daten:
- Den Bausteinkatalog mit Beispieldaten, z. B. KPI „Leerstandsquote 2,4 %“, Säulen „Wohnungen je Bezirk“, Linie „Anfragen je Monat Jan–Dez“, Tabelle „Objekt A bis E“.
- Ein vollständiges Beispiel-Mockup mit sechs Bausteinen und Status „Abgestimmt“.
- Ein unvollständiges Beispiel-Mockup: ein Baustein ohne Kennzahl, Ziel leer, Status „Entwurf“.
- Ein Beispiel-Mockup mit allen Bausteintypen, Status „Entwurf“.
- Ein zweites unvollständiges Beispiel-Mockup: Fachbereich leer, zwei Bausteine ohne Kennzahl.
- Ein Beispiel-Mockup mit Sonderzeichen (ä, ö, ü, ß, „“, –, €, m²) und abgekürzten Titeln, Status „Abgestimmt“.
- Ein Beispiel-Mockup mit allen weiteren Visuals aus der Erweiterung des Bausteinkatalogs, Status „Entwurf“.
- Ein Beispiel-Mockup „Startseite“ mit Seitennavigation, Schaltfläche, Datenschnitten, Rechteck, Trennlinie und Bild-Platzhalter, Status „Entwurf“.
- Eine absichtlich fehlerhafte Datei zum Testen des Öffnens.

Alle Beispiele liegen zusätzlich als einzelne Dateien im Ordner `beispiele/` und lassen sich mit „Öffnen“ laden.

## Fertig, wenn
- Alle Testfälle in TESTFAELLE.md sind bestanden.
- Ein Mockup mit sechs Bausteinen lässt sich in einem Probelauf in unter zehn Minuten erstellen.
- Eine gespeicherte Datei öffnet sich wieder identisch.
- Der PNG-Export entspricht der Ansicht am Bildschirm.
- Es kommen nur Farben der Gewobag-Palette vor.
- Die Seite lädt nichts von fremden Servern.

## Entscheidungen zu den Rückfragen (Stand 15.12.2026)
Vorläufig von Claude Code festgelegt, weil die Rückfragen offen waren. Bitte prüfen und bei Bedarf ändern.
1. Kennzahl-Pflicht gilt nur für Bausteine mit Daten (KPI, Diagramme, Tabelle, Matrix). Textfeld und Datenschnitt sind ausgenommen.
2. Titel: Das Feld nimmt höchstens 80 Zeichen an. Testfall 5 ist entsprechend angepasst.
3. Ein neuer Baustein zeigt die Beispieldaten aus `daten.json`; der Titel ist mit dem Typnamen vorbelegt (Textfeld: „Überschrift“).
4. Der PNG-Export zeigt nur den Bericht: ohne Raster, Auswahlrahmen und Markierung „Kennzahl fehlt“.
5. Die Dateien aus dem Startpaket liegen im Repository; die Testdaten umfassen fünf Mockups (zwei unvollständig) und eine fehlerhafte Datei.

Weitere Festlegungen:
- Berichtsseite 1280 × 720 Punkte, Raster 8. Bausteine dürfen sich überlappen. Mindestgröße 48 × 40.
- Tastatur: Tab wählt einen Baustein, Pfeiltasten verschieben, Umschalt + Pfeiltasten ändern die Größe (je 8 Punkte), Eingabetaste springt zu den Angaben, Entf löscht nach Rückfrage, Esc hebt die Auswahl auf.
- Jede inhaltliche Änderung (auch Verschieben) setzt „Abgestimmt“ auf „Entwurf“ zurück und löscht das Datum „Abgestimmt am“.
- Weitere Visuals: nur Standard-Visuals von Power BI im Stil der Vorlage. Trichter und Treemap verwenden Blau-Abstufungen, 100 % gestapelte Balken die Anteilfarben, das Wasserfalldiagramm Blau 350 für Anstieg, Anthrazit 350 für Rückgang und Blau 700 für Summen. Geo-Karten und Custom Visuals bleiben Nicht-Ziele.
- Farbauswahl je Baustein: Blau 700, Blau 600, Blau 500, Blau 350, Violett 500, Violett 600, Anthrazit 700, Anthrazit 350 oder „Automatisch“. Bei mehreren Reihen beginnt die Reihenfolge mit der gewählten Farbe, danach folgen die Datenfarben.
- Alle Stufen der Palette V11 (einschließlich Warnung, Erfolg, Fehler und Weiß als Fläche) stehen in `daten.json` und gelten als Teil der Palette.
- Speichern und Export laden eine Datei herunter; der Dateiname leitet sich aus dem Berichtstitel ab.
