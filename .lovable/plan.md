# „Wir heiraten" und klarere Zusage

## Texte
- Oben auf der geöffneten Karte und auf dem kleinen Kärtchen im Umschlag: „Wir haben uns verlobt" wird zu „Wir heiraten".
- Linkvorschau (z. B. in WhatsApp): „Anna-Lena & Matthias heiraten – Freitag, 25. Juni 2027 · Standesamt Nandlstadt."
- Kalendereintrag heißt „Hochzeit Anna-Lena & Matthias", die Datei „anna-lena-matthias-hochzeit.ics".
- Der Fragen-Assistent spricht von der Hochzeit statt von Verlobten.
- Bildbeschreibungen der Fotos (Verlobungsring) bleiben, das stimmt ja inhaltlich.

## Zusage mit drei Möglichkeiten
- Unter „Kommst du?" stehen drei Knöpfe: „Ich komme", „Ich komme mit Begleitung", „Leider nicht".
- „Ich komme" speichert eine Person.
- „Ich komme mit Begleitung" zeigt die Personenzahl, startet bei 2 Personen (2–10).
- „Leider nicht" bleibt wie bisher.
- Damit ist auch der Wechsel beseitigt: Die Frage war „Kommst du?", die Antwort aber „Wir kommen gern".

## ich/wir-Wechsel
- Vorschlag unter „Fragen?": „Wie kommen wir hin?" wird zu „Wie komme ich hin?".

## Merkregel
- Die gespeicherte Regel „Verlobung, keine Hochzeitswörter" wird ersetzt: Die Karte lädt zur Hochzeit ein, Wortlaut „Wir heiraten".

## Technische Details
- save-the-date.tsx Z.117, ribbon-card.tsx Z.250 (nur Text), routes/index.tsx Description/OG, event-date.ts SUMMARY + Test, kalender[.]ics.ts Dateiname, download-Attribut in save-the-date.tsx, event-facts.ts Anlass.
- guest-corner.tsx: Zustand `choice: "solo" | "plus" | "no"`; Insert bleibt `attending` + `guests` (solo=1, plus≥2, no=1), keine Datenbankänderung nötig.
- Memory-Index Core und AGENTS.md anpassen.
