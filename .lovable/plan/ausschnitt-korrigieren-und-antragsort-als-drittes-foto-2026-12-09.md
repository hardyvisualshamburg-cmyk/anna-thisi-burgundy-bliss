# Ausschnitt korrigieren und Antragsort als drittes Foto

## Was sich ändert
- **„Sie hat Ja gesagt"**: Das Foto rutscht im Rahmen nach rechts, sodass Anna-Lena am linken Rand vollständig zu sehen ist. Matthias bleibt dabei mit im Bild.
- **Neues drittes Foto**: Die Felsküste mit dem Leuchtturm, der Ort des Antrags. Der Ausschnitt zeigt den Leuchtturm, die Felsen und das Wasser. Bildunterschrift: „Hier hat er gefragt".
- Alle drei Fotos stehen gleich groß nebeneinander in einer Reihe, gerade ausgerichtet, ohne Stapel oder Überlappung, auf dem Handy wie am Desktop. Reihenfolge: Antragsort · Sie hat Ja gesagt · Für immer du. Sie erzählen damit die Geschichte von links nach rechts.
- Auf dem Handy werden die Rahmen und Bildunterschriften etwas schmaler, damit alle drei in eine Reihe passen.
- Die Großansicht blättert durch alle drei Fotos („1 / 3").

## Technische Details
- Upload per `lovable-assets` als `proposal_place.jpg`.
- `polaroid-triptych.tsx`: Den `PHOTOS`-Eintrag für das Selfie auf `objectPosition "0% 45%"` setzen, den Antragsort mit `"20% 50%"` vorne einfügen. Grid `grid-cols-3`, mobil `gap-2 max-w-[23rem] p-[5px]` mit Bildunterschrift `text-[11px]`, ab `sm:` `gap-6 max-w-[44rem]`.
- Die Preloads übernehmen die Liste automatisch.
- Prüfung mit Playwright bei 320, 393 und 1280 px: kein seitlicher Überlauf, Anna-Lena nicht abgeschnitten, Großansicht 1/3 bis 3/3.
