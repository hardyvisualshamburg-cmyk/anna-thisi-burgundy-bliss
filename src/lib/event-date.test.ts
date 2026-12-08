import { describe, expect, it } from "vitest";
import { CALENDAR_ICS, daysUntilEvent } from "./event-date";

describe("event date", () => {
  it("counts whole calendar days without a seconds ticker", () => {
    expect(daysUntilEvent(new Date(2027, 5, 24, 23, 59))).toBe(1);
    expect(daysUntilEvent(new Date(2027, 5, 25, 12, 0))).toBe(0);
    expect(daysUntilEvent(new Date(2027, 5, 26, 12, 0))).toBe(0);
  });

  it("creates an all-day calendar entry for 25 June 2027 at Standesamt Nandlstadt", () => {
    const calendar = decodeURIComponent(CALENDAR_ICS.slice(CALENDAR_ICS.indexOf(",") + 1));
    expect(calendar).toContain("DTSTART;VALUE=DATE:20270625\r\n");
    expect(calendar).toContain("DTEND;VALUE=DATE:20270626\r\n");
    expect(calendar).toContain("LOCATION:Standesamt Nandlstadt\\, 85405 Nandlstadt\r\n");
    expect(calendar).not.toContain("DTSTART:20270625T");
  });
});
