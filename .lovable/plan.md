# Feinschliff: Kartenfaltung und Schleife

## Was sich ändert
1. **Karte faltet in die richtige Richtung:** Die beiden Hälften klappen zum Betrachter hin auf, wie wenn man eine echte Karte mit den Fingern öffnet. Zuerst hebt sich die obere Hälfte nach vorne und klappt nach oben weg, kurz danach die untere nach unten. Am Falz entsteht dabei ein weicher Schatten, und jede Hälfte wirft beim Hochkommen einen leichten Schatten auf das Papier.
2. **Schleife ruhig:** Das Dauer-Wackeln fällt weg. Stattdessen „atmet“ die Schleife höchstens ganz leicht, etwa alle 8 Sekunden mit kaum sichtbarer Bewegung. Ein sanfter Glanz wandert langsam über die Seide. Das wirkt edel statt windig.
3. **Aufgehen der Schleife natürlicher:** Zuerst wird ein Bandende angezogen, dann zieht sich die erste Schlaufe durch den Knoten, danach die zweite. Das Band gleitet anschließend gleichmäßig zur Seite weg. Nichts dreht sich mehr um falsche Punkte.

## Technische Details
- Ursache Wackeln: `originX/originY: "50px"` wird im SVG nicht in viewBox-Einheiten aufgelöst. Dadurch drehen sich Schlaufen und Enden um einen falschen Punkt, und schon 2,5° wirken wie ein großer Ausschlag. Lösung: `transform-box: fill-box` und ein Drehpunkt am Knoten, kein Endlos-Rotate. Stattdessen läuft ein Glanz-Gradient (`gradientTransform`) langsam durch, plus `scale` 1→1.01 für ein Atmen alle 8 s.
- Die Faltrichtung wird umgekehrt: oben `rotateX: -170` (Ursprung Unterkante), unten `rotateX: 170` (Ursprung Oberkante). Dazu kommt `perspective` am Elternelement mit `transform-style: preserve-3d` und eine Rückseite in Leinen, damit nach 90° das Papierinnere sichtbar ist statt nichts. Ease ist eine weiche Kurve ohne Overshoot.
- Die gestaffelte Abfolge des Aufgehens (Ende anziehen, Schlaufe 1, Schlaufe 2) kommt als Beats in `ribbon-timeline.ts`, und der Test wird um die Reihenfolge ergänzt.
- Geprüft wird per Playwright in 390 px mit Standbildern während des Faltens, damit die Richtung bestätigt ist.
