# Neue Einladung: Die Feder schreibt die Namen

Der 3D-Umschlag wird ersetzt durch eine ruhige Papeterie-Inszenierung: Auf edlem Büttenpapier wird „Anna-Lena & Matthias“ wie von Hand in nachtblauer Tinte geschrieben, danach blüht ein zartes Aquarell auf und der Rest der Karte erscheint.

## Ablauf (ca. 5 Sekunden, startet automatisch)

```text
0,0 s  Leeres Büttenpapier (Leinen), feine Papierstruktur, weiches Licht
0,4 s  Feder setzt an: „Anna-Lena“ wird Strich für Strich geschrieben
       – Tinte läuft mit natürlichem Tempo (langsam in Bögen, schnell in Geraden)
       – frische Tinte glänzt kurz und trocknet matt nach
2,0 s  „&“ als Schwung, danach „Matthias“
3,4 s  Aquarell-Wash in Graublau/Oliv blüht hinter den Namen auf
       (wie Farbe, die sich ins nasse Papier zieht)
3,8 s  „Wir haben uns verlobt“, Datum 25 · Juni · 27, Standesamt Nandlstadt
       erscheinen nacheinander wie Letterpress (leicht eingedrückt)
4,4 s  Countdown, Kalender/Route, Fotos legen sich sanft dazu
```

- Antippen/Klicken überspringt zur fertigen Karte.
- Reduzierte Bewegung: fertige Karte sofort, ohne Schreibanimation.
- „Nochmal ansehen“ startet das Schreiben neu.
- Feine Interaktion: Maus bzw. Handy-Neigung bewegt das Licht minimal über das Papier (Glanz der Tinte, Prägung).

## Gestaltung
- Farben: Nachtblau-Tinte, Leinenpapier, Aquarell in Graublau, Oliv, Taupe.
- Schrift der Namen: elegante Schreibschrift; Rest in Cormorant Garamond / Jost.
- Keine Olivenzweige-Clipart mehr; stattdessen das Aquarell als einziges Schmuckelement.
- Fotos bleiben, ruhiger angeordnet unter dem Text.

## Technische Details
- Entfernt: envelope-scene, timeline (3D), paper-textures, three/R3F-Abhängigkeiten → deutlich schneller ladend.
- Namen als SVG-Pfade (aus Pinyon Script vorab in Pfade umgewandelt, im Code gespeichert); Schreiben über animierte Strich-Masken (stroke-dashoffset) mit pro Buchstabe angepasstem Tempo, Tintenfluss über leichte Breiten-Variation.
- Aquarell: SVG-Filter (feTurbulence + feDisplacementMap) mit animierter Ausbreitung, Papierstruktur als kleine Rauschtextur.
- Zeitplan in reinem TypeScript (writing-timeline.ts) mit Test: Reihenfolge der Schritte, Überspringen, Ende erreicht.
- Alles via Motion, GPU-freundlich (transform/opacity), keine großen Bilder.
- AGENTS.md und Memory (real-paper-Regel) werden auf das neue Konzept aktualisiert.
