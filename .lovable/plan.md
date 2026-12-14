# Adminbereich mit Zimmerübersicht und E-Mail bei jeder Zusage

## Was ihr bekommt
- Eine private Seite **/admin**, nur nach Anmeldung erreichbar (nur euer Konto bekommt Adminrechte; Gäste brauchen weiterhin kein Konto).
- Oben zwei Übersichtskarten, getrennt nach **Verlobung (Standesamt)** und **Hochzeit**:
  - Zusagen, Absagen, Personen gesamt
  - Hochzeit zusätzlich: benötigte Hotelzimmer gesamt, Zusagen mit / ohne Zimmerbedarf
- Darunter eine Tabelle aller Antworten: Datum, Name, Version, kommt/kommt nicht, Personenzahl, Hotelzimmer (Hochzeit), Nachricht. Filter nach Version, neueste zuerst.
- Bei **jeder neuen Zusage oder Absage** (beide Versionen) eine E-Mail mit Name, Version, Teilnahme, Personenzahl, Hotelzimmerbedarf und Nachricht.

## E-Mail-Weg (offene Entscheidung)
- Variante A (sofort, ohne Einrichtung): Benachrichtigung von Lovable an die Adresse, mit der der Projektinhaber bei Lovable angemeldet ist — evtl. nicht hardyvisualshamburg@gmail.com.
- Variante B: Versand von eurer Domain (z. B. info@annaundmatthias.life) direkt an hardyvisualshamburg@gmail.com; dafür einmalig die Absenderdomain einrichten.

## Technische Details
- Zusagen laufen künftig über eine Server-Funktion statt direkt aus dem Browser: Eingabe prüfen (bestehende Regeln aus rsvp-hotel.ts), in `rsvps` speichern, danach E-Mail senden (Idempotenz-Schlüssel = Zeilen-ID). Gastzugang bleibt ohne Konto; Lesen fremder Antworten bleibt für Gäste unmöglich.
- Rollen: Tabelle `user_roles` + `has_role()`; SELECT-Policy auf `rsvps` nur für Admins. Anmeldung per E-Mail/Passwort, `/admin` hinter Route-Guard, `noindex`.
- Auswertung als reine Funktion mit Tests (Personen- und Zimmersummen je Version, Absagen zählen 0 Personen/0 Zimmer).
- Variante A: `notifyOwner` aus `@lovable.dev/email-js`. Variante B: Domain-Setup, App-E-Mail-Vorlage „Neue Zusage" an feste Adresse.
