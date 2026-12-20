import { describe, expect, it } from "vitest";
import { EVENT_FACTS, WEDDING_FACTS, RSVP_DEADLINES, rsvpDeadlineLabel, fixedDresscodeAnswer } from "./event-facts";

describe("Standesamt-Dresscode", () => {
  it.each(["Gibt es einen Dresscode?", "Soll ich in Tracht kommen?", "Was soll ich anziehen?", "Sind Lederhosen erwünscht?"])("antwortet mit dem gewünschten Wortlaut auf %s", (question) => {
    expect(fixedDresscodeAnswer(question, "standesamt")).toBe("Wir heiraten in Tracht und freuen uns, wenn du ebenfalls in Dirndl oder Lederhosen kommst.\n\nZitat Matthias: „Wer nicht in Tracht kommt ist ein Saupreiß“");
  });

  it("lässt die Hochzeitsantwort und andere Themen unverändert", () => {
    expect(fixedDresscodeAnswer("Gibt es einen Dresscode?", "kirche")).toBeNull();
    expect(fixedDresscodeAnswer("Wie ist der Ablauf?", "standesamt")).toBeNull();
  });
});

describe("Rückmeldefristen je Einladung", () => {
  it("setzt die Hochzeitsfrist auf spätestens 01.06.2027", () => {
    expect(RSVP_DEADLINES.kirche).toEqual({ year: 2027, month: 6, day: 1 });
    expect(rsvpDeadlineLabel("kirche")).toBe("1. Juni 2027");
    expect(WEDDING_FACTS).toContain("Zusage bitte spätestens bis 1. Juni 2027");
    expect(WEDDING_FACTS).not.toContain("1. März 2027");
  });

  it("behält die Standesamtsfrist am 01.03.2027 bei", () => {
    expect(RSVP_DEADLINES.standesamt).toEqual({ year: 2027, month: 3, day: 1 });
    expect(rsvpDeadlineLabel("standesamt")).toBe("1. März 2027");
    expect(EVENT_FACTS).toContain("Zusage bitte bis 1. März 2027");
  });
});