# Absturz auf Android beheben

## Was wahrscheinlich passiert
- Beim Laden schneidet die Seite das Seidenband (1920×1080) und das Aquarell im Handy-Speicher in viele große Einzelbilder (rund ein Dutzend Vollbild-Kopien). Dazu kommen weichgezeichnete Pergamentflügel und eine Lichtebene, die auf jede Handybewegung reagiert. Auf schwächeren Android-Geräten läuft dadurch der Arbeitsspeicher voll – Android beendet dann andere Apps, auch laufende Telefonate.
- „Termin speichern" ist ein in die Seite eingebetteter Kalender-Link. Manche Android-Browser öffnen ihn sofort im Kalender und laden die Seite danach neu – dann startet die speicherintensive Vorbereitung erneut.

## Schritte
1. Ursache bestätigen: Seite mit gedrosseltem Handy-Profil öffnen und Speicherverbrauch beim Laden und Öffnen messen.
2. Seidenband und Aquarell einmalig fertig freigestellt als kleine Bilddateien mitliefern, statt sie auf dem Handy zu berechnen. Die Schleife sieht genauso aus, wird aber nur noch auf Kartenbreite (max. ca. 900 px) geladen.
3. Weichzeichner auf den Pergamentflügeln auf Android durch eine gleich aussehende halbtransparente Fläche ersetzen; Neigungs-Licht auf Handys abschalten.
4. „Termin speichern" als echte Kalenderdatei ausliefern, die erst beim Antippen geladen wird – kein Neuladen der Seite mehr.
5. Prüfen auf Handygröße: Laden, Öffnen, Überspringen, Wiederholen, Termin speichern; Speicherverbrauch vorher/nachher vergleichen.

## Technische Details
- `ribbon-card.tsx`: `cleanRibbonCanvas`/`buildSilkParts` erzeugen viele `toDataURL`-PNGs in voller Auflösung; ersetzen durch vorab erzeugte, verkleinerte WebP-Teile (CDN-Assets). Choreografie bleibt unverändert.
- `save-the-date.tsx`: `useWatercolorAlpha` → vorab freigestelltes Asset; `deviceorientation` entfernen.
- `backdrop-blur` an `data-vellum-wing` nur ab `sm:`.
- ICS über eine Server-Route `/api/public/kalender.ics` mit `Content-Type: text/calendar` statt `data:`-URI; Inhalt weiter aus `event-date.ts`, Tests bleiben.
