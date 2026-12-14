const DAY = 86400000;

/** Compare calendar dates, independent of daylight-saving day length. */
export function daysUntil(date: { y: number; m: number; d: number }, now = new Date()): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const event = Date.UTC(date.y, date.m - 1, date.d);
  return Math.max(0, Math.round((event - today) / DAY));
}

export function daysUntilEvent(now = new Date()): number {
  return daysUntil({ y: 2027, m: 6, d: 25 }, now);
}

function foldCalendarLine(line: string): string {
  const encoder = new TextEncoder();
  let result = "", part = "", bytes = 0;
  for (const character of line) {
    const length = encoder.encode(character).length;
    if (bytes + length > 75) {
      result += `${part}\r\n`;
      part = " ";
      bytes = 1;
    }
    part += character;
    bytes += length;
  }
  return result + part;
}

const EVENTS = {
  standesamt: {
    uid: "annalena-matthias-20270625", start: "20270625", end: "20270626",
    location: "Standesamt Nandlstadt\\, 85405 Nandlstadt",
    description: "Save the Date – Standesamtliche Trauung & Feier von Anna-Lena & Matthias am Freitag\\, 25. Juni 2027 in Nandlstadt. Standesamtliche Trauung um 13:00 Uhr (Eintreffen ab 12:45 Uhr) im Standesamt Nandlstadt\\, anschließend gemeinsame Feier im Garten.",
  },
  kirche: {
    uid: "annalena-matthias-20270904", start: "20270904", end: "20270905",
    location: "Gasthaus Forster am See\\, Stauseestraße 1\\, 84174 Eching",
    description: "Save the Date – Kirchliche Hochzeit von Anna-Lena & Matthias am Samstag\\, 4. September 2027. Kirchliche Trauung um 14:00 Uhr\\, anschließend Feier im Forster am See in Eching.",
  },
} as const;

export function buildCalendar(id: keyof typeof EVENTS): string {
  const e = EVENTS[id];
  return [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//AnnaLenaMatthias//Save the Date//DE",
  "CALSCALE:GREGORIAN",
  "BEGIN:VEVENT",
  `UID:${e.uid}@annaundmatthias.life`,
  "DTSTAMP:20261208T000000Z",
  `DTSTART;VALUE=DATE:${e.start}`,
  `DTEND;VALUE=DATE:${e.end}`,
  "SUMMARY:Hochzeit Anna-Lena & Matthias",
  `LOCATION:${e.location}`,
  `DESCRIPTION:${e.description}`,
  "BEGIN:VALARM",
  "TRIGGER:-P45D",
  "ACTION:DISPLAY",
  "DESCRIPTION:Vorfreude auf Anna-Lena & Matthias – noch 45 Tage.",
  "END:VALARM",
  "END:VEVENT",
  "END:VCALENDAR",
].map(foldCalendarLine).join("\r\n") + "\r\n";
}

const calendar = buildCalendar("standesamt");

export const CALENDAR_ICS = `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`;