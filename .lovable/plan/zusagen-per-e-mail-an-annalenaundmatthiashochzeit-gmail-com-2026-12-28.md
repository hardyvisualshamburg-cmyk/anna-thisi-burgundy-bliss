# Zusagen per E-Mail an annalenaundmatthiashochzeit@gmail.com

## Heute: Standesamt-Einladungen verschicken
- Die veröffentlichte Standesamt-Karte ist aktuell und geprüft: Öffnen, Termin, Karte, Fotos, Zusagebereich und Dresscode mit Matthias' Zitat.
- Link für die Gäste: https://annaundmatthias.life/standesamt
- Das Verschicken muss nicht auf die E-Mails warten. Zusagen werden schon jetzt gespeichert. Alles, was vor dem Start der E-Mails eingeht, reiche ich danach vollständig per E-Mail nach.

## Stufe 1 – Standesamt (Vorrang)

### Schritt 1 – Du, am besten sofort: Absenderadresse einrichten
- Auf „E-Mail-Domain einrichten" klicken, annaundmatthias.life auswählen und bestätigen. Empfohlener Absender: noreply@annaundmatthias.life
- Die technischen Einträge setzt Lovable selbst, weil die Domain dort verwaltet wird. Die Freischaltung dauert meist einige Stunden, höchstens 72. Ob sie heute noch fertig wird, lässt sich nicht zusagen.
- Einrichten muss es jemand mit Inhaber- oder Admin-Rechten im Lovable-Arbeitsbereich. Ein Gmail-Passwort brauche ich nicht.

### Schritt 2 – Ich: E-Mail für das Standesamt bauen
Sobald die Domain ausgewählt ist, auch wenn die Freischaltung noch läuft. Jede Zusage und jede Absage ergibt genau eine E-Mail an annalenaundmatthiashochzeit@gmail.com.

Betreff immer gleich aufgebaut:

```text
[Zusage] Verlobung · Ja · 2 Personen · Max Muster
[Zusage] Verlobung · Nein · Erika Muster
```

Inhalt immer mit denselben Feldern in derselben Reihenfolge, damit Gemini sie leicht auswerten kann:

```text
Einladung:     Verlobung (Standesamt, 25.06.2027)
Name:          Max Muster
Teilnahme:     Ja
Personen:      2
Nachricht:     Allergie: Nüsse
Eingegangen:   28.12.2026, 15:06 Uhr
```

Für die Gäste ändert sich nichts. Klappt eine E-Mail einmal nicht, bleibt die Zusage trotzdem gespeichert.

### Schritt 3 – Ich: Testen
Nach der Freischaltung sende ich eine Test-Zusage und eine Test-Absage, prüfe den Versand und lösche die Testantworten wieder.

### Schritt 4 – Du: Postfach prüfen und veröffentlichen
- Schauen, ob beide Test-Mails da sind, auch im Spam. Falls dort: „Kein Spam" wählen.
- Danach die Seite veröffentlichen. Erst dann lösen echte Zusagen E-Mails aus. Der verschickte Link bleibt derselbe.
- Wichtig: Unten in jeder E-Mail steht automatisch ein Abmeldelink. Bitte nicht anklicken, sonst kommen keine Zusagen mehr an.

### Schritt 5 – Ich: Bisherige Standesamt-Zusagen nachreichen
Alle bis dahin gespeicherten Antworten sende ich einmalig im gleichen Format nach. Aktuell sind es 4. Falls darunter eigene Tests sind, sag mir vorher die Namen, dann lasse ich sie weg.

## Stufe 2 – Hochzeit (danach)
- Gleiche E-Mail, zusätzlich mit Hotelzimmern: `[Zusage] Hochzeit · Ja · 3 Personen · 2 Zimmer · Max Muster`
- Feld „Hotelzimmer: 2 (Gast meldet sich selbst beim Hotel)" oder „Nein, kein Zimmer".
- Der Block „Übernachtung" steht unter dem Absenden-Knopf und wird leicht übersehen. Wer ihn auslässt, bekommt beim Absenden einen klaren Hinweis und wird direkt dorthin geführt. Position und Aussehen bleiben.
- Testen, veröffentlichen und die bisherige Hochzeitsantwort (aktuell 1) nachreichen.

## Zum Schluss: Gmail sortieren
Kurze Anleitung für zwei Gmail-Filter mit den Labels „Zusagen Verlobung" und „Zusagen Hochzeit", dazu eine fertige Gemini-Frage für die Summe aller Personen und Zimmer.

## Nicht enthalten
- Bestätigungs-Mails an die Gäste: Das Formular fragt keine E-Mail-Adresse ab.
- Hotelanfragen bleiben, wie sie sind: Gäste schreiben direkt an das Hotel.

## Technische Details
- App-E-Mail-Gerüst anlegen; Vorlage `rsvp-notification` mit fester Empfängeradresse auf dem Server, nie aus dem Browser. Nutzertexte nur als React-Props.
- Stufe 1 leitet nur die Standesamt-Karte um; die Hochzeit speichert bis Stufe 2 wie bisher.
- `guest-corner.tsx` sendet künftig über eine Server-Funktion `submitRsvp` statt direkt in `rsvps`: Eingaben mit Zod und `hotelRoomsForRsvp` prüfen, ID erzeugen, speichern, danach `sendTemplateEmail` mit `idempotencyKey` `rsvp-notification-<id>`. Verstecktes Feld gegen Bots; Mailfehler werden protokolliert und ändern die Antwort an den Gast nicht.
- Betreff und Felder als reine Funktion mit Tests: Verlobung/Hochzeit, Ja/Nein, Einzahl/Mehrzahl, 0 Zimmer. Zeitpunkt in Europe/Berlin.
- Keine Datenbankänderung. Die bestehende Regel „nur eintragen, nichts lesen" bleibt, auch weil die veröffentlichte Version bis zum Veröffentlichen noch direkt speichert.
- Fußzeile mit Abmeldelink wird von Lovable angehängt und bleibt.
- Nachreichen nutzt denselben `idempotencyKey` je Zeile, damit keine Antwort doppelt gemailt wird.
- `roadmap.md` zu Beginn auf die beiden Stufen umstellen, RSVP-Regel in `AGENTS.md` aktualisieren.
