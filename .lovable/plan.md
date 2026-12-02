# Feinschliff: Schleife sinkt sanft statt abzustürzen

## Ziel
Nach dem Lösen fallen die beiden Bandenden derzeit immer schneller nach unten aus dem Bild – das wirkt wie ein Absturz. Künftig gleiten sie wie leichte Seide: kurz anheben, ruhig und leicht pendelnd absinken, dabei langsamer werden und sanft verblassen, bevor sie den Rand erreichen.

## Was sich ändert
- Kürzerer Weg nach unten: nur etwa ein Drittel der bisherigen Strecke statt ganz aus dem Bild.
- Abbremsen statt Beschleunigen: Die Bewegung endet weich, statt am Ende schneller zu werden.
- Leichtes Hin- und Herschweben (ein bis zwei sanfte Pendelbewegungen), wie ein Seidenband in ruhiger Luft – dezent, kein Flattern.
- Früheres, weiches Ausblenden, sodass das Band im Sinken verschwindet und kein harter Abgang sichtbar ist.
- Die Bandenden drehen sich weniger stark ein.
- Gesamtdauer und Kartenöffnung bleiben gleich, die Karte klappt weiter zur selben Zeit auf.

## Technische Details
- `ribbon-card.tsx`, Funktion `strand`: Keyframes für y z. B. `[0, -3, 30, 52]`, x mit kleinem Pendel `[0, dir*2, -dir*3, dir*6]`, rotate `[0, 0, dir*4, dir*-6]`, opacity `[1, 1, 0.6, 0]`; times `[0, 0.15, 0.6, 1]`; Ease auf weich auslaufend (`[0.25, 0.1, 0.25, 1]`) statt `[0.5, 0, 0.75, 0.4]`.
- Bandende (`tailD`): Endrotation von 30° auf ca. 14° reduzieren.
- `ribbon-timeline.ts` bleibt unverändert (Fenster `slide` 0,6–2,0 s); Tests bleiben gültig.
- Reduzierte Bewegung und Tippen zum Überspringen bleiben unverändert.
- Prüfung per Playwright-Standbildern bei ca. 1,0 / 1,5 / 2,0 s auf Handygröße.
