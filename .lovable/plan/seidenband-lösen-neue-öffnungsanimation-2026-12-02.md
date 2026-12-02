# Seidenband lösen — neue Öffnungsanimation

## Ablauf für Gäste
1. Eine gefaltete Karte in Leinen liegt ruhig auf dem Papiergrund. Ein schmales Seidenband in Nachtblau ist quer darum gebunden und hat eine Schleife. Darunter steht klein „Zum Öffnen antippen“.
2. Die Schleife bewegt sich ganz leicht, wie von einem Lufthauch.
3. Beim Antippen zieht sich ein Bandende, die Schleife geht auf und das Band gleitet weich zur Seite vom Rand der Karte (ca. 1,4 s).
4. Die Karte entfaltet sich in zwei Bewegungen, zuerst die obere, dann die untere Hälfte, mit sanftem Schatten am Falz (ca. 1,2 s).
5. Innen stehen „Wir haben uns verlobt“, die Namen, Datum, Ort, Countdown, Kalender, Route und Fotos. Alles blendet nacheinander ruhig ein, nur ganz leicht unscharf.
6. Tippt man während der Animation, erscheint die fertige Karte sofort. Mit reduzierter Bewegung ist die Karte direkt offen. „Nochmal ansehen“ bindet das Band wieder um die Karte.

## Was entfernt wird
- Die Feder- und Tinten-Schreibanimation samt Aquarell-Effekt.

## Technische Details
- Neu: `src/components/invitation/ribbon-timeline.ts` (reines TS, Beats: idle, untie 0–1.4 s, unfold 1.2–2.6 s, content 2.6–4.2 s) und dazu ein Test.
- Das Band wird als SVG-Pfad gezeichnet: Die Schleife besteht aus zwei Bézier-Schlaufen, deren Kontrollpunkte für das Aufgehen pro Frame interpoliert werden. Danach animieren die Bandenden über stroke-dashoffset und translate. Seidenglanz entsteht durch einen linearGradient, der beim Ziehen mitwandert.
- Das Entfalten läuft über CSS-3D (`rotateX` mit perspective) auf zwei Kartenhälften, nur mit transform/opacity, damit es auch auf schwachen Handys flüssig bleibt. Die Falzschatten sind Gradient-Overlays.
- Kein WebGL, keine Bilder für Band oder Karte. Die Papierstruktur kommt weiter aus dem vorhandenen SVG-Noise.
- Gelöscht werden `ink-name.tsx`, `name-paths.ts`, `writing-timeline.ts` und dessen Test. Die Namen werden einfach in Pinyon Script gesetzt.
- AGENTS.md und die Memory-Formatregel werden auf die Band-Animation aktualisiert.
- Geprüft wird per Playwright bei 1280 und 390 px, mit und ohne reduzierte Bewegung, mit Standbildern zu jedem Beat.
