import { describe, expect, it } from "vitest";
import { rsvpFields, rsvpSubject, type StoredRsvp } from "./rsvp-email";

const base: StoredRsvp = { variant: "standesamt", name: "Max Muster", attending: true, guests: 2, hotel_rooms: null, note: "Allergie: Nüsse", created_at: "2026-12-28T14:06:00Z" };

describe("Zusage-E-Mail", () => {
  it.each<[Partial<StoredRsvp>, string]>([
    [{}, "[Zusage] Verlobung · Ja · 2 Personen · Max Muster"],
    [{ guests: 1 }, "[Zusage] Verlobung · Ja · 1 Person · Max Muster"],
    [{ attending: false, guests: 1, name: "Erika\r\nMuster" }, "[Zusage] Verlobung · Nein · Erika Muster"],
    [{ variant: "kirche", guests: 3, hotel_rooms: 2 }, "[Zusage] Hochzeit · Ja · 3 Personen · 2 Zimmer · Max Muster"],
    [{ variant: "kirche", hotel_rooms: 0 }, "[Zusage] Hochzeit · Ja · 2 Personen · kein Zimmer · Max Muster"],
  ])("baut den Betreff für %o", (change, subject) => {
    expect(rsvpSubject({ ...base, ...change })).toBe(subject);
  });

  it("listet die Standesamt-Felder in fester Reihenfolge ohne Hotel", () => {
    expect(rsvpFields(base).map((f) => `${f.label}: ${f.value}`)).toEqual([
      "Einladung: Verlobung (Standesamt, 25.06.2027)", "Name: Max Muster", "Teilnahme: Ja", "Personen: 2",
      "Nachricht: Allergie: Nüsse", "Eingegangen: 28.12.2026, 15:06 Uhr",
    ]);
  });

  it("zeigt bei der Hochzeit, dass Gäste sich selbst beim Hotel melden", () => {
    expect(rsvpFields({ ...base, variant: "kirche", hotel_rooms: 2 })).toContainEqual({ label: "Hotelzimmer", value: "2 (Gast meldet sich selbst beim Hotel)" });
    expect(rsvpFields({ ...base, variant: "kirche", hotel_rooms: 0 })).toContainEqual({ label: "Hotelzimmer", value: "Nein, kein Zimmer" });
  });
});
