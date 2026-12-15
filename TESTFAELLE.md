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
| 6 | Neues Mockup anlegen, dann im Steckbrief einen Berichtstitel eintragen | Oben links das Gewobag-Logo, daneben das Textfeld „Berichtstitel“, das den eingetragenen Titel übernimmt; darunter der Hinweis „Ziehe einen Baustein aus der Leiste auf die Seite“; Logo und Titel erscheinen auch im PNG-Export | |
| 7 | Farbe für einen Baustein wählen | Es werden nur Farben der Gewobag-Palette angeboten | |
| 8 | Datei öffnen, die kein gültiges Mockup ist (`beispiele/6-…`, `beispiele/7-…`) | Verständliche Fehlermeldung; das aktuelle Mockup bleibt erhalten | |
| 9 | Abgestimmtes Mockup öffnen (`beispiele/1-…`) und einen Baustein verschieben | Status springt auf „Entwurf“, Hinweis erscheint | |
| 10 | Nur mit der Tastatur: Baustein einfügen, verschieben, Größe ändern, Kennzahl eintragen, löschen | Alles geht ohne Maus; Löschen erst nach Rückfrage | |
| 11 | Beispiel `beispiele/8-…` öffnen; jedes weitere Visual (Mehrzeilige Karte, Messgerät, gestapelte Säulen, 100 % Balken, Fläche, Wasserfall, Treemap, Trichter, Punkt) einfügen und sehr klein sowie seitenfüllend ziehen | Alle erscheinen mit Beispieldaten im Gewobag-Design; bei kleiner Größe bleibt nur der Titel, die Seite bricht nicht; PNG-Export zeigt sie wie am Bildschirm | |
| 12 | Beispiel `beispiele/9-…` öffnen; Schaltfläche, Seitennavigation, Datenschnitt (Kacheln/Zeitraum), Bild, Rechteck und Trennlinie einfügen, Farbe wählen, sehr klein ziehen | Alle erscheinen im Gewobag-Design ohne „Kennzahl fehlt“; ein Rechteck verdeckt keine anderen Bausteine; „Abgestimmt“ verlangt für sie keine Kennzahl; PNG-Export zeigt sie wie am Bildschirm | |
