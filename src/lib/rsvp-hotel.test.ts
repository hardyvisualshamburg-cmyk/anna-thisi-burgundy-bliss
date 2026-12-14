import { describe, expect, it } from "vitest";
import { hotelRoomsForRsvp } from "./rsvp-hotel";

describe("Hotelbedarf der Hochzeitsgäste", () => {
  it("speichert die benötigte Zimmeranzahl", () => {
    expect(hotelRoomsForRsvp("kirche", true, true, 2, 3)).toBe(2);
  });
  it("unterscheidet keinen Bedarf von nicht erhobenem Bedarf", () => {
    expect(hotelRoomsForRsvp("kirche", true, false, 1, 1)).toBe(0);
  });
  it("erhebt keinen Hotelbedarf beim Standesamt", () => {
    expect(hotelRoomsForRsvp("standesamt", true, true, 1, 1)).toBeNull();
  });
  it("erhebt bei Absagen keinen Hotelbedarf", () => {
    expect(hotelRoomsForRsvp("kirche", false, true, 2, 1)).toBeNull();
  });
  it("verlangt eine ausdrückliche Auswahl", () => {
    expect(() => hotelRoomsForRsvp("kirche", true, null, 1, 1)).toThrow("Bitte wähle aus");
  });
  it("verhindert ungültige Zimmeranzahlen", () => {
    for (const rooms of [0, -1, 1.5, 3]) {
      expect(() => hotelRoomsForRsvp("kirche", true, true, rooms, 2)).toThrow("gültige Zimmeranzahl");
    }
  });
});