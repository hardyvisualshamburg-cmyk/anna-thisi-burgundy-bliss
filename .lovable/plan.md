# Zusagen per E-Mail an annalenaundmatthiashochzeit@gmail.com

## Stand heute
- Zusagen von beiden Karten werden zuverlässig gespeichert, aber es geht noch keine E-Mail raus.
- Eure Domain annaundmatthias.life ist verbunden und wird über Lovable verwaltet. Eine Absenderadresse für E-Mails ist noch nicht eingerichtet. Das ist das Einzige, was von eurer Seite fehlt.
- 5 Antworten sind bereits gespeichert: 4 Verlobung, 1 Hochzeit (1 Person, 1 Zimmer).

## Ablauf

### Schritt 1 – Du: Absenderadresse einrichten
- Auf „E-Mail-Domain einrichten" klicken, annaundmatthias.life auswählen und bestätigen.
- Empfohlener Absender: noreply@annaundmatthias.life
- Die technischen Einträge setzt Lovable selbst, weil die Domain dort verwaltet wird. Die Freischaltung dauert meist einige Stunden, höchstens 72.
- Einrichten muss es jemand mit Inhaber- oder Admin-Rechten im Lovable-Arbeitsbereich.
- Ein Gmail-Passwort oder Zugriff auf das Postfach brauche ich nicht.

### Schritt 2 – Ich: E-Mail bauen
Sobald die Domain ausgewählt ist, auch wenn die Freischaltung noch läuft. Jede Antwort ergibt genau eine E-Mail, Zusagen und Absagen, Verlobung und Hochzeit.

Betreff immer gleich aufgebaut:

```text
[Zusage] Hochzeit · Ja · 3 Personen · 2 Zimmer · Max Muster
[Zusage] Verlobung · Ja · 2 Personen · Max Muster
[Zusage] Hochzeit · Nein · Erika Muster
```

Inhalt immer mit denselben Feldern in derselben Reihenfolge, damit Gemini sie leicht auswerten kann:

```text
Einladung:     Hochzeit
Name:          Max Muster
Teilnahme:     Ja
Personen:      3
Hotelzimmer:   2          (nur Hochzeit; sonst „Nein, kein Zimmer")
Nachricht:     Allergie: Nüsse
Eingegangen:   28.12.2026, 15:06 Uhr
```

- Bei den Hotelzimmern steht der Hinweis „Gast meldet sich selbst beim Hotel", damit niemand die Angabe für eine Buchung hält.
- Für die Gäste ändert sich nichts. Klappt eine E-Mail einmal nicht, bleibt die Zusage trotzdem gespeichert.

### Schritt 3 – Ich: Zimmerangabe absichern
Der Block „Übernachtung" steht jetzt unter dem Absenden-Knopf. Wer ihn übersieht, bekommt beim Absenden nur eine knappe Meldung. Ich ergänze dort einen klaren Hinweis und führe direkt zum Block, damit die Zimmerzahl in jeder Hochzeits-Mail stimmt. Position und Aussehen des Blocks bleiben.

### Schritt 4 – Ich: Testen
Nach der Freischaltung sende ich je eine Test-Zusage für Verlobung und Hochzeit sowie eine Absage, prüfe den Versand und lösche die Testantworten wieder.

### Schritt 5 – Du: Postfach prüfen und veröffentlichen
- Schauen, ob die drei Test-Mails angekommen sind, auch im Spam. Falls dort: „Kein Spam" wählen.
- Danach die Seite veröffentlichen. Erst dann lösen echte Zusagen eurer Gäste E-Mails aus.
- Wichtig: Unten in jeder E-Mail steht automatisch ein Abmeldelink. Bitte nicht anklicken, sonst kommen keine Zusagen mehr an.

### Schritt 6 – Gemeinsam: Gmail sortieren
Ich gebe dir eine kurze Anleitung für zwei Gmail-Filter mit den Labels „Zusagen Verlobung" und „Zusagen Hochzeit", dazu eine fertige Gemini-Frage, zum Beispiel für die Summe aller Personen und Zimmer.

### Schritt 7 – Ich: Bisherige Antworten nachreichen
Die 5 bereits gespeicherten Antworten sende ich einmalig im gleichen Format nach, damit im Postfach alles vollständig ist. Falls darunter eigene Tests von euch sind, sag mir vorher die Namen, dann lasse ich sie weg.

## Nicht enthalten
- Bestätigungs-Mails an die Gäste: Das Formular fragt keine E-Mail-Adresse ab.
- Hotelanfragen bleiben, wie sie sind: Gäste schreiben direkt an das Hotel.

## Technische Details
- App-E-Mail-Gerüst anlegen; Vorlage `rsvp-notification` mit fester Empfängeradresse auf dem Server, nie aus dem Browser. Nutzertexte nur als React-Props.
- `guest-corner.tsx` sendet künftig über eine Server-Funktion `submitRsvp` statt direkt in `rsvps`: Eingaben mit Zod und `hotelRoomsForRsvp` prüfen, ID erzeugen, speichern, danach `sendTemplateEmail` mit `idempotencyKey` `rsvp-notification-<id>`. Verstecktes Feld gegen Bots; Mailfehler werden protokolliert und ändern die Antwort an den Gast nicht.
- Betreff und Felder als reine Funktion mit Tests: Verlobung/Hochzeit, Ja/Nein, Einzahl/Mehrzahl, 0 Zimmer. Zeitpunkt in Europe/Berlin.
- Keine Datenbankänderung. Die bestehende Regel „nur eintragen, nichts lesen" bleibt, auch weil die veröffentlichte Version bis zum Veröffentlichen noch direkt speichert.
- Fußzeile mit Abmeldelink wird von Lovable angehängt und bleibt.
- RSVP-Regel in `AGENTS.md` und `roadmap.md` aktualisieren.
