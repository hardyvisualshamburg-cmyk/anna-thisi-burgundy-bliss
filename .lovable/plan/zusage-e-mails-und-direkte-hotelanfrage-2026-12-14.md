# Zusage-E-Mails und direkte Hotelanfrage

## 1. Bestätigung jeder Zusage an annalenaundmatthiashochzeit@gmail.com
- Gilt für Verlobung und Hochzeit, für Zusagen und Absagen.
- Betreff fest aufgebaut, damit Gmail/Gemini leicht filtern und sortieren können:
  `[Zusage] Hochzeit · Ja · 3 Personen · 2 Zimmer · Max Muster`
  `[Zusage] Verlobung · Nein · Erika Muster`
- Inhalt als ruhige Tabelle mit immer gleichen Feldern: Version, Name, Teilnahme, Personen, Hotelzimmer (nur Hochzeit: „selbst beim Hotel anfragen" bzw. „kein Bedarf"), Nachricht, Zeitpunkt.
- Versand von eurer Domain (z. B. noreply@notify.annaundmatthias.life); dafür einmalig die Absenderdomain einrichten. Bis sie bestätigt ist, werden Zusagen gespeichert, aber noch nicht gemailt.

## 2. Hotelzimmer: Gäste melden sich direkt beim Hotel
Der Zimmer-Auswahlblock bleibt und ist weiterhin sofort erkennbar, aber als eigener, vom Rest unabhängiger Block **„Übernachtung"** (nur Hochzeitskarte, unter der Adresse) – getrennt von Teilnahme und Personenzahl. Er enthält Ja/Nein und die Zimmeranzahl und zusätzlich:
- Kurzer Satz: „Du brauchst ein Zimmer? Melde dich bitte direkt beim Hotel."
- Hotel: Gasthaus Forster am See (forster-am-see.de), E-Mail info@forster-am-see.de, Tel. 08709 / 1783.
- Kontaktknöpfe im Stil der Karte:
  - **E-Mail an das Hotel** – öffnet das Mailprogramm mit fertigem Text; Name, Personen, Zimmeranzahl und Nächte sind als Lücken vorbereitet und werden mit den Angaben aus der Zusage vorausgefüllt, wenn der Gast sie schon eingegeben hat.
  - **Anrufen** – Telefonnummer, auf dem Handy direkt wählbar.
  - **Online buchen** – öffnet die Buchungsseite des Hotels (smartwebui.hs3.de/search/MiddleIndex/7315).
  - WhatsApp entfällt, da keine Nummer bekannt; kann später ergänzt werden.
- Die Auswahl im Übernachtungsblock wird mit der Zusage gespeichert und erscheint in eurer Bestätigungs-E-Mail, damit ihr seht, wer sich beim Hotel melden wird. Ein Kontingent wird weiterhin nicht erwähnt.
- Nach einer Zusage mit „Ja" erscheint im Dankeschön direkt der Hinweis mit den Hotelknöpfen.

## Technische Details
- Zusage über eine Server-Funktion: prüfen, in `rsvps` speichern, dann App-E-Mail-Vorlage „rsvp-notification" an feste Adresse (Empfänger nie aus dem Browser, Idempotenz = Zeilen-ID). Gäste bleiben ohne Konto und können keine Antworten lesen.
- Hotelbedarf bleibt in der bestehenden Spalte (0 = kein Zimmer, sonst Zimmeranzahl); rsvp-hotel.ts und Tests bleiben gültig.
- Hotelkontakt (E-Mail, Telefon `tel:+4987091783`, Buchungslink) zentral in variants.ts für die Kirche-Variante; mailto-/tel-Links mit URL-kodiertem Vorlagentext; auch in event-facts.ts, damit der Fragen-Assistent sie nennen kann.
- Standesamt-Karte ohne Hotelblock.
