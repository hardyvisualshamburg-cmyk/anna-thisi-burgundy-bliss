# Zweite Version: Kirchliche Hochzeit am 04.09.2027

## Was entsteht
Zwei Karten im gleichen Design, die parallel laufen:
- **Standesamt** (die heutige Karte): Freitag, 25.06.2027, Standesamt Nandlstadt, Blau #567D8C.
- **Kirchliche Hochzeit** (neu): Samstag, 04.09.2027, Forster am See, Stauseestraße 1, 84174 Eching. Kirchliche Trauung um 14:00 Uhr, danach Feier am See.

Animation, Umschlag mit Seidenband, Pergamentflügel, Aufbau, Zusage, Fragen und 1860-Easter-Egg bleiben gleich.

## Wer welche Karte sieht
- Jede Version hat ihren eigenen, nicht erratbaren Link, zum Beispiel `annaundmatthias.life/?k=…`. Ihr verschickt einfach den passenden Link.
- Ohne gültigen Link landen Gäste auf der Standesamt-Karte, so funktionieren schon verschickte Links weiter.
- Auf keiner Karte gibt es einen Hinweis, Schalter oder Link zur anderen Version. Linkvorschau, Kalenderdatei, Fragen-Assistent und Tab-Titel nennen nur die eigene Feier.
- Der Zusatz für die Anrede (`an=ihr`) funktioniert in beiden Versionen.

## Hochzeitsversion im Detail
- **Farben** aus eurer Palette: Dusty Teal für Schrift und Knöpfe, Terrakotta und Dusty Rose als Akzente, Salbeigrün, Warm Taupe und Blush Peach für Linien und das Aquarell. Das Leinenpapier bleibt.
- **Seidenband** in Dusty Teal, **Aquarellband** in Terrakotta-, Peach- und Salbeitönen umgefärbt, keine neuen Bilddateien nötig.
- **Umschlag**: „04 · 09 · 2027 · ECHING".
- **Karte**: „Wir heiraten", Samstag 04 September 2027, „Forster am See", „Kirchliche Trauung um 14:00 Uhr · Anschließend Feier am See", Tageszähler, „Termin speichern" (eigene Kalenderdatei) und „Anfahrt & Karte" zum Forster am See.
- **Foto**: nur ein Bild, der Fotostreifen (lachend Wange an Wange, Ringhand, verliebter Blick) als einzelnes Passepartout mit Großansicht. Die Bildunterschrift „Sie hat Ja gesagt“ ist ein Vorschlag von mir.
- **Fragen-Assistent**: eigene Fakten. Getränke inklusive Sektempfang, mehrgängiges Menü, Band Groove Garage, Dresscode wird noch verkündet. Budget, Preise pro Person und Gästezahl erfährt kein Gast.
- **Zusage**: gleiche drei Knöpfe. Jede Antwort wird mit ihrer Version gespeichert, damit ihr beide Gästelisten auseinanderhalten könnt.

## Geklärt
- Die Zusage zur Hochzeit gilt bis 1. März 2027, wie beim Standesamt.
- 14:00 Uhr ist bestätigt. Eine eigene Kirche wird nicht genannt, die Karte zeigt nur „Forster am See“.

## Technische Details
- `src/lib/variants.ts`: zwei Varianten-Objekte (`standesamt`, `kirche`) mit Datum, Ort, Texten, Kartenlink, Fotos, Fakten, Palette und Bandfarbe. Zugriffscodes als zufällige Tokens. Unbekannter oder fehlender Code ergibt `standesamt`.
- `routes/index.tsx`: `validateSearch` um `k` erweitern, Variante auflösen, `head()` aus der Variante, Preloads aus deren Fotos. Kein Code für die andere Variante im HTML. Tokens nur serverseitig in einer Server-Funktion vergleichen, damit der Kirchen-Code nicht im Bundle steht.
- Palette über CSS-Variablen per `data-variant` am `main` (`--ink`, `--taupe` usw.) in `styles.css`.
- `ribbon-card.tsx`: Datum/Ort und Zielfarbe für das bestehende Luminanz-Mapping als Props, Choreografie unverändert. `ribbon-timeline.ts` bleibt unangetastet.
- `useWatercolorAlpha`: optionales Tint-Mapping auf die Palette.
- `event-date.ts`: `daysUntil(date)` und `buildCalendar(variant)`, Tests für beide Termine. `kalender[.]ics.ts` nimmt `?k=`.
- `polaroid-triptych.tsx`: `photos` als Prop. Bei einem Foto zeigt die Kollage ein zentriertes Bild, die Großansicht ohne Blättern. Neues Asset `wedding_photo_strip.jpg`.
- `guest-qa.functions.ts`: Variante als Input, Fakten aus der Variante, private Planungsdaten nie im Prompt.
- Migration: `rsvps.variant text not null default 'standesamt'`, Insert-Policy um `variant in ('standesamt','kirche')` erweitern. Anon darf weiterhin nur einfügen.
- Memory: Core-Regel um die zweite Version mit eigener Palette ergänzen, AGENTS.md: Variantenregel.
