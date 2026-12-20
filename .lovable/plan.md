# Dresscode im Abschnitt Fragen

Auf der Standesamt-Karte bei Fragen zum Dresscode exakt diesen Satz verwenden:

> Wir heiraten in Tracht und freuen uns, wenn du ebenfalls in Tracht kommst.

Keine ergänzenden Formulierungen. Die Hochzeitskarte und alle anderen Inhalte bleiben unverändert.

## Umsetzung

- Die bisherige Standesamt-Angabe „Dresscode: wird noch verkündet“ durch den gewünschten Satz ersetzen.
- Für Dresscode-Fragen auf der Standesamt-Karte den Satz unverändert ausgeben, ohne Ausschmückungen.
- Prüfen, dass die Antwort auf der Standesamt-Karte exakt stimmt und die Hochzeitskarte weiterhin ihre bisherige Dresscode-Antwort erhält.

## Technische Details

Die Standesamt-Fakten liegen in `EVENT_FACTS` in `src/lib/event-facts.ts`. `askGuestQuestion` in `src/lib/guest-qa.functions.ts` verwendet je nach Variante diese Fakten oder `WEDDING_FACTS`. Die exakte Dresscode-Antwort wird nur für die Standesamt-Variante abgesichert.
