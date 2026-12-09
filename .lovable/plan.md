# Ein Fotostreifen statt drei Fotos

Das neue Bild ist bereits ein fertiger Fotostreifen: drei Aufnahmen übereinander auf hellem Rand (lachend Wange an Wange, die Hand mit dem Ring, der Blick zueinander). Darum zeige ich es als ein einzelnes, ruhiges Fine-Art-Stück statt als Collage.

## So sieht es aus
- Ein einziger, schmaler Fotostreifen mittig auf der Karte, wie ein echter Fotobox-Streifen, der auf dem Papier liegt.
- Heller Barytrahmen, feine eingeprägte Taupe-Linie, sehr leiser Schatten, eckige Kanten, keine Drehung und kein Klebeband – passend zum bisherigen Stil.
- Handy: etwa 62 % der Bildschirmbreite (max. ca. 240 px), damit der hohe Streifen nicht den ganzen Bildschirm füllt. Desktop: etwa 260 px breit.
- Darunter in Kursiv eine Bildunterschrift: „Sie hat Ja gesagt" (gern ändern).
- Antippen öffnet den Streifen groß in der bestehenden Großansicht, nur mit „Schließen" (ohne Zurück/Weiter und Zähler).
- Erscheint beim Öffnen der Karte im selben ruhigen Moment wie bisher die Fotos.
- Originalfarben bleiben erhalten (Schwarz-Weiß mit farbiger Ringhand).

## Was wegfällt
- Die drei bisherigen Fotos, der Fächer am Handy und die Blätterzeile I · II · III. Die alten Bilddateien werden gelöscht.

## Technische Details
- Upload per `lovable-assets` als `src/assets/photo_strip.jpg.asset.json` (887×1774).
- `polaroid-triptych.tsx`: auf ein Foto reduzieren (Fächer, `active`, Swipe, Browse-Logik entfernen); Dialog-Viewer bleibt für Fokus/Escape.
- `src/routes/index.tsx`: Preload nur noch auf den Streifen.
- `lovable-assets delete` für couple_laughing, ring_hand, couple_gaze.
- AGENTS.md und Memory „Opened invitation composition" auf ein Foto aktualisieren.
