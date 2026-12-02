# Feinschliff: Schleife und Karte

## Schleife
- **Abgerundete Ränder:** Die Schlaufen bekommen weiche, runde Enden statt kantiger Abschlüsse und eine leicht zur Mitte hin schmaler werdende, weiche Form wie echtes Seidenband. Die Bandenden werden schräg geschnitten, mit leicht gerundeten Ecken. Der Knoten wird ein kleines, weich gewölbtes Polster statt eines Rechtecks.
- **Kein Aufblitzen mehr:** Der wandernde Glanz fällt komplett weg. Stattdessen bekommt die Seide einen festen, sehr zarten Lichtverlauf, der an den Wölbungen etwas heller und in den Falten etwas dunkler ist. Er bleibt ruhig und bewegt sich nicht.
- Das leichte Atmen bleibt, kaum sichtbar.

## Karte, mit mehr Liebe zum Detail, in Maßen
- Eine feine, eingeprägte Linie als Rahmen, etwa 10 px vom Rand, in Taupe.
- Ein Hauch Büttenkante: Die Kartenränder werden leicht unregelmäßig und weich, nur ganz minimal.
- Unter dem Datum steht klein „Nandlstadt“ in Versalien.
- Ein feiner Schatten des Bands auf dem Papier, damit es aufliegt statt zu schweben.

## Technische Details
- In `ribbon-card.tsx` werden die Schlaufen als gefüllte Pfade gezeichnet: Außenkontur und Innenkontur bilden eine Bandform mit runden Enden, `strokeLinejoin="round"`, mit Stroke als Fallback. Die Tails sind gefüllte Polygone mit V-Schnitt und kleinen Radien.
- Entfernt werden der `sheen`-Gradient, das Glanz-`rect` und die Glanzpfade. `silk` wird ein statischer, weicher Verlauf (navy → etwas helleres Slate → navy).
- Der Bandschatten ist eine duplizierte Bandform, versetzt um 1 px in y, mit `feGaussianBlur` und geringer Opazität. Sie verschwindet mit dem Band.
- Die Prägelinie ist ein `inset` Border (`border-taupe/50`) mit hellem 1-px-Highlight darunter, auf beiden Kartenhälften durchgehend. Die Büttenkante entsteht über ein kleines SVG-`feTurbulence`/`feDisplacementMap`-Filter mit geringer Skala, nur auf der Kartenkontur.
- Farben laufen über bestehende Tokens (ink, slate, taupe, card).
- Geprüft wird per Playwright mit einem Screenshot der geschlossenen Karte in 390 px und dem kompletten Öffnungsablauf.
