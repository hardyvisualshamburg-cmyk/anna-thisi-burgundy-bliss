# Zusage-E-Mails und direkte Hotelanfrage

## 1. Bestätigung jeder Zusage an annalenaundmatthiashochzeit@gmail.com
- Gilt für Verlobung und Hochzeit, für Zusagen und Absagen.
- Betreff fest aufgebaut, damit Gmail/Gemini leicht filtern und sortieren können:
  `[Zusage] Hochzeit · Ja · 3 Personen · 2 Zimmer · Max Muster`
  `[Zusage] Verlobung · Nein · Erika Muster`
- Inhalt als ruhige Tabelle mit immer gleichen Feldern: Version, Name, Teilnahme, Personen, Hotelzimmer (nur Hochzeit: „selbst beim Hotel anfragen" bzw. „kein Bedarf"), Nachricht, Zeitpunkt.
- Versand von eurer Domain (z. B. noreply@notify.annaundmatthias.life); dafür einmalig die Absenderdomain einrichten. Bis sie bestätigt ist, werden Zusagen gespeichert, aber noch nicht gemailt.

## 2. Hotelzimmer: Gäste melden sich direkt beim Hotel
Der bisherige Zimmer-Auswahlblock in der Zusage entfällt. Stattdessen nur auf der Hochzeitskarte ein eigener, klar abgesetzter Block **„Übernachtung"** unter der Adresse:
- Kurzer Satz: „Du brauchst ein Zimmer? Melde dich bitte direkt beim Hotel."
- Drei Kontaktknöpfe im Stil der Karte:
  - **E-Mail an das Hotel** – öffnet das Mailprogramm mit fertigem Text; Name, Personen, Zimmeranzahl und Nächte sind als Lücken vorbereitet und werden mit den Angaben aus der Zusage vorausgefüllt, wenn der Gast sie schon eingegeben hat.
  - **Anrufen** – Telefonnummer, auf dem Handy direkt wählbar.
  - **WhatsApp** – öffnet einen Chat mit kurzem vorbereitetem Text (nur falls das Hotel WhatsApp hat).
- In der Zusage bleibt nur eine einfache Frage „Brauchst du ein Hotelzimmer? Ja / Nein", damit ihr in eurer Bestätigungs-E-Mail seht, wer sich beim Hotel melden wird. Ein Kontingent wird weiterhin nicht erwähnt.
- Nach einer Zusage mit „Ja" erscheint im Dankeschön direkt der Hinweis mit den Hotelknöpfen.

## Technische Details
- Zusage über eine Server-Funktion: prüfen, in `rsvps` speichern, dann App-E-Mail-Vorlage „rsvp-notification" an feste Adresse (Empfänger nie aus dem Browser, Idempotenz = Zeilen-ID). Gäste bleiben ohne Konto und können keine Antworten lesen.
- Hotelbedarf künftig als Ja/Nein (bestehende Spalte: 0 = nein, 1 = ja angemeldet); rsvp-hotel.ts und Tests angepasst.
- Hotelkontakt (E-Mail, Telefon, WhatsApp) zentral in variants.ts für die Kirche-Variante; mailto-/tel-/wa.me-Links mit URL-kodiertem Vorlagentext; auch in event-facts.ts, damit der Fragen-Assistent sie nennen kann.
- Standesamt-Karte ohne Hotelblock.
