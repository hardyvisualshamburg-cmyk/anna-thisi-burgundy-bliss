# 1860-Geheimfragen und Hymnen-Easter-Egg

## Geheime Fragen im Fragen-Assistenten
Der Assistent bekommt die Buchseiten als versteckten Insider-Stoff. Er bringt sie nie von sich aus. Er antwortet nur, wenn jemand passend fragt, mit trockenem Löwen-Humor und bis zu 8 Zeilen:
- „Warum ist das Wappentier ein Löwe?" → Murmeltier statt Löwe, erste Halbzeit verschlafen, 15–30 % Jagderfolg
- „Warum ist Matthias immer noch Sechzger-Fan?" → Stockholm-Syndrom, offener Vogelkäfig: „Da draußen könnte man ja gewinnen"
- „Was macht Matthias in der Sommerpause?" → Rasen löwenblau streichen, dreiminütiger Saisonrückblick, zweite finnische Liga
- „Werden eure Kinder auch Löwen?" → kein Fall fürs Jugendamt, sondern Charakter-Bootcamp für Resilienz
- „Darf man hier Bayern sagen?" → Das B-Wort ist verboten, nur „Seitenstraße", „Schlauchboot", „die Roten"
- Die bestehende Frage nach dem besten Münchner Verein bleibt unverändert (Ode an 1860, Bayern-Fans geächtet).

Diese Fragen erscheinen nicht als Vorschläge, damit sie geheim bleiben.

## Hymnen-Easter-Egg: fünfmal aufs Datum tippen
- Wer auf der geöffneten Karte fünfmal schnell auf den Datumsblock tippt, startet „Stark wie noch nie".
- Dazu erscheint ruhig und elegant eine Einblendung im Stil der Karte: ein feiner Schal-Streifen in Löwenblau und Weiß und die Zeile „Löwen-Alarm! Matthias ist jetzt sehr gerührt." sowie ein kleiner Knopf „Ruhe bitte", der Musik und Einblendung beendet.
- Leise Bewegung nur über Ein- und Ausblenden. Bei reduzierter Bewegung erscheint die Einblendung ohne Animation.
- Die Hymne lädt erst beim fünften Tippen, damit die Karte schnell bleibt.

## Technische Details
- MP3 (184 s, 7,5 MB) als `src/assets/stark_wie_noch_nie.mp3.asset.json` hochladen, nur bei Auslösung per `new Audio(url)` laden.
- `src/lib/guest-qa.functions.ts`: INSTRUCTIONS um einen Block „Weitere geheime Löwen-Insider" mit den fünf Themen erweitern (Fußball-Spott, nichts Diskriminierendes).
- Neue Komponente `src/components/invitation/lion-anthem.tsx` (Tap-Zähler mit 1,5-s-Fenster, Overlay mit `aria-live`, Escape schließt), eingebunden am Datumsblock in `save-the-date.tsx`.
- Memory `feature/football-easter-egg.md` um beide Geheimnisse ergänzen.
