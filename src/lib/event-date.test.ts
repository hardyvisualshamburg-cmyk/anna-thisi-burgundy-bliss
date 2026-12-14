import { describe, expect, it } from "vitest";
import { buildCalendar, CALENDAR_ICS, daysUntil, daysUntilEvent } from "./event-date";

describe("event calendar", () => {
  it("counts whole calendar days to 25 June 2027 without time-of-day drift", () => {
    expect(daysUntilEvent(new Date(2027, 5, 24, 0))).toBe(1);
    expect(daysUntilEvent(new Date(2027, 5, 24, 23, 59, 59))).toBe(1);
    expect(daysUntilEvent(new Date(2026, 11, 8))).toBe(199);
  });
  it("never counts below zero on or after the event", () => {
    expect(daysUntilEvent(new Date(2027, 5, 25))).toBe(0);
    expect(daysUntilEvent(new Date(2027, 5, 26))).toBe(0);
  });
  it("exports the exact all-day date, title, location and 45-day reminder", () => {
    const content = decodeURIComponent(CALENDAR_ICS.slice(CALENDAR_ICS.indexOf(",") + 1));
    const unfolded = content.replace(/\r\n /g, "");
    expect(unfolded).toContain("DTSTART;VALUE=DATE:20270625\r\nDTEND;VALUE=DATE:20270626");
    expect(unfolded).toContain("SUMMARY:Hochzeit Anna-Lena & Matthias");
    expect(unfolded).toContain("LOCATION:Standesamt Nandlstadt\\, 85405 Nandlstadt");
    expect(unfolded).toContain("DESCRIPTION:Save the Date – Standesamtliche Trauung & Feier von Anna-Lena & Matthias am Freitag\\, 25. Juni 2027 in Nandlstadt.");
    expect(unfolded).toContain("BEGIN:VALARM\r\nTRIGGER:-P45D\r\nACTION:DISPLAY");
    expect(content.endsWith("END:VCALENDAR\r\n")).toBe(true);
    for (const line of content.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
  it("counts days to the church wedding on 4 September 2027", () => {
    expect(daysUntil({ y: 2027, m: 9, d: 4 }, new Date(2027, 8, 3, 23))).toBe(1);
    expect(daysUntil({ y: 2027, m: 9, d: 4 }, new Date(2027, 8, 5))).toBe(0);
  });
  it("exports the church wedding as its own all-day date at Forster am See", () => {
    const unfolded = buildCalendar("kirche").replace(/\r\n /g, "");
    expect(unfolded).toContain("DTSTART;VALUE=DATE:20270904\r\nDTEND;VALUE=DATE:20270905");
    expect(unfolded).toContain("LOCATION:Gasthaus Forster am See\\, Stauseestraße 1\\, 84174 Eching");
    expect(unfolded).not.toContain("Nandlstadt");
  });
});
