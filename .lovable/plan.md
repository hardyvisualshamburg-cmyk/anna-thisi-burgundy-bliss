# Zwei neue Fotos nebeneinander statt Fotostreifen

Der Fotostreifen wird durch eure zwei neuen Fotos von der Küste ersetzt. Ihre Farben (Meer, Himmel, Graublau) passen zum neuen Blauton der Karte.

## So sieht es aus
- Beide Fotos stehen gleich groß nebeneinander, gerade ausgerichtet, ohne Stapel, Drehung oder Überlappung — auf dem Handy wie am Desktop.
- Jedes Foto im gleichen hellen Rahmen wie bisher: feine Prägelinie, leiser Schatten, eckig, darunter die Bildunterschrift.
- Hochkant-Ausschnitt 4:5, so gewählt, dass Gesichter und Ring gut sichtbar sind:
  - links: das Selfie am Meer mit Ring — „Sie hat Ja gesagt"
  - rechts: die Hand mit Ring, Matthias im Hintergrund — „Für immer du"
- Darunter wie gehabt „Zum Vergrößern antippen". Antippen öffnet das Foto groß, mit „Zurück" · „1 / 2" · „Weiter" und „Schließen".
- Die Fotos behalten ihre Originalfarben.

## Technische Details
- Uploads per `lovable-assets` als `coast_selfie.jpg` und `ring_coast.jpg`; `photo_strip.jpg` danach löschen.
- `polaroid-triptych.tsx`: eine `PHOTOS`-Liste (src, caption, alt, objectPosition) als einzige Quelle; Grid `grid-cols-2 gap-3 max-w-[22rem]`, ab `sm:` `gap-6 max-w-[34rem]`; Viewer-Zähler aus `PHOTOS.length`, Pfeiltasten blättern.
- `routes/index.tsx`: Preloads aus derselben Liste.
- Memory „Opened invitation composition" und AGENTS.md-Regel auf zwei nebeneinander stehende Fotos aktualisieren.
- Prüfung: Playwright 320, 393 und 1280 px, Großansicht öffnen, blättern, schließen.
