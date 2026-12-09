# Dunkelblau durch #567D8C ersetzen

Das bisherige Nachtblau (#22364a) wird überall durch das ruhigere Petrol-Blau #567D8C ersetzt: Schrift, Namen, Linien, Knöpfe, Zusage-Formular, Fragen-Bereich, Großansicht der Fotos, Schatten-Töne, Favicon und die Seidenschleife auf dem Cover.

## Was sich ändert
- Alle Texte und Linien der Karte und des Covers erscheinen in #567D8C.
- Die dunklen Knöpfe („Termin vormerken", „Antwort absenden", gewählte Zusage-Kästchen) bekommen #567D8C als Fläche, Schrift bleibt hell.
- Die Seidenschleife (ein Foto) wird beim Laden auf #567D8C umgefärbt, Glanz und Falten bleiben erhalten.
- Das Favicon-Monogramm nutzt den neuen Ton.
- Die gespeicherte Farbpalette wird aktualisiert, damit spätere Änderungen den neuen Ton verwenden.

## Hinweis zur Lesbarkeit
#567D8C ist heller als das Nachtblau. Kleine Schrift auf Leinen hat damit etwas weniger Kontrast; ich prüfe das auf dem Handy und dunkle nur sehr feine Kleinschrift bei Bedarf minimal ab (gleicher Farbton, nicht Navy).

## Technische Details
- `src/styles.css`: `--ink`, `--terracotta`, `--burgundy` auf #567D8C (oklch-Äquivalent), `--ink-wet` und `--border`/`--input` daraus abgeleitet.
- Hartkodierte Navy-Schatten `rgb(20_30_45/…)` und `rgb(20_28_40/…)` (u. a. polaroid-triptych.tsx, save-the-date.tsx, ribbon-card.tsx) auf einen abgedunkelten Ton von #567D8C umstellen.
- `ribbon-card.tsx`: in der bestehenden Canvas-Reinigung der Schleife eine Farbton-Verschiebung auf #567D8C ergänzen (Luminanz erhalten), ohne Choreografie und Zuschnitt zu ändern; `ribbon-timeline.ts` bleibt unverändert.
- `public/favicon.svg`: Füllfarbe tauschen.
- Memory Core-Palette: navy → #567D8C.
- Prüfung: Playwright 393×852 und Desktop, geschlossenes Cover, Öffnen, geöffnete Karte; Vitest.
