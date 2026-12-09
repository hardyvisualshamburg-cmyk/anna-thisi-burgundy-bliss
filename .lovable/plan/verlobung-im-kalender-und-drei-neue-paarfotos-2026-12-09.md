# Verlobung im Kalender und drei neue Paarfotos

## Was sich ändert
1. **Kalendereintrag:** Der Termin, den Gäste über „Termin speichern“ herunterladen, heißt künftig „Verlobung Anna-Lena & Matthias“ statt „Hochzeit …“. Datum, Ort und Erinnerung bleiben, wie sie sind.
2. **Drei neue Fotos** ersetzen die bisherigen (die zwei Matthias-Fotos und das Ringbild):
   - Links: die beiden lachend Wange an Wange vor der Holzwand – „Einfach wir“
   - Mitte, hervorgehoben: Nahaufnahme der Hand mit dem Ring – „Sie hat Ja gesagt“
   - Rechts: der verliebte Blick zueinander – „Für immer du“
   Die Fotos behalten ihre echten Farben, und Galerie und Großansicht funktionieren wie bisher.

## Technische Details
- `src/lib/event-date.ts`: `SUMMARY:Verlobung Anna-Lena & Matthias`; der Test in `event-date.test.ts` erwartet den neuen Titel.
- Die drei Uploads kommen per `lovable-assets` als `couple_laughing.jpg`, `ring_hand.jpg` und `couple_gaze.jpg` auf den CDN (Pointer in `src/assets/`).
- `polaroid-triptych.tsx`: `PHOTOS` mit neuen Quellen und Bildunterschriften; das Bild im Querformat wird mit `object-position` so ins 4:5-Fenster zugeschnitten, dass beide Gesichter zu sehen sind.
- `src/routes/index.tsx`: die Preloads zeigen auf die neuen Bilder. Die alten Pointer und `story-ring.jpg` werden entfernt, sobald nichts mehr darauf verweist.
- Prüfung: Vitest, Handy- und Desktop-Ansicht, jedes Foto öffnet in der Großansicht das richtige Bild.
