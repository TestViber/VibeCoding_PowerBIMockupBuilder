# Testfälle

Mindestens acht Fälle, darunter drei Problemfälle. Nach jeder Änderung alle Fälle wiederholen.
Beispieldateien zum Öffnen liegen in `beispiele/`.

| Nr. | Situation | Erwartet | Bestanden? |
|-----|-----------|----------|------------|
| 1 | Normalfall: Steckbrief ausfüllen, vier Bausteine platzieren, speichern, Datei neu öffnen | Alles erscheint unverändert; der PNG-Export zeigt die Seite wie am Bildschirm (ohne Raster und Auswahlrahmen) | |
| 2 | Status „Abgestimmt“ setzen, obwohl Titel oder bei einem Baustein die Kennzahl fehlt | Hinweis nennt, was fehlt; Status bleibt „Entwurf“ | |
| 3 | Baustein über den Seitenrand hinausziehen | Bleibt vollständig innerhalb der 16:9-Seite und rastet am Raster ein | |
| 4 | Sonderzeichen (ä, ö, ü, ß) in Titel und Beschriftung | Werden auf der Seite und im PNG-Export korrekt angezeigt | |
| 5 | Sehr langer Baustein-Titel (150 Zeichen einfügen) | Das Feld übernimmt höchstens 80 Zeichen; auf der Seite wird der Titel bei schmalem Baustein mit „…“ gekürzt; die Seite bricht nicht | |
| 6 | Neues, leeres Mockup | Hinweis „Ziehe einen Baustein aus der Leiste auf die Seite“ statt leerer Fläche | |
| 7 | Farbe für einen Baustein wählen | Es werden nur Farben der Gewobag-Palette angeboten | |
| 8 | Datei öffnen, die kein gültiges Mockup ist (`beispiele/6-…`, `beispiele/7-…`) | Verständliche Fehlermeldung; das aktuelle Mockup bleibt erhalten | |
| 9 | Abgestimmtes Mockup öffnen (`beispiele/1-…`) und einen Baustein verschieben | Status springt auf „Entwurf“, Hinweis erscheint | |
| 10 | Nur mit der Tastatur: Baustein einfügen, verschieben, Größe ändern, Kennzahl eintragen, löschen | Alles geht ohne Maus; Löschen erst nach Rückfrage | |
