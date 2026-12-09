const DAY = 86400000;

/** Compare calendar dates, independent of daylight-saving day length. */
export function daysUntilEvent(now = new Date()): number {
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const event = Date.UTC(2027, 5, 25);
  return Math.max(0, Math.round((event - today) / DAY));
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

const calendar = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//AnnaLenaMatthias//Save the Date//DE",
  "CALSCALE:GREGORIAN",
  "BEGIN:VEVENT",
  "UID:annalena-matthias-20270625@annaundmatthias.life",
  "DTSTAMP:20261208T000000Z",
  "DTSTART;VALUE=DATE:20270625",
  "DTEND;VALUE=DATE:20270626",
  "SUMMARY:Verlobung Anna-Lena & Matthias",
  "LOCATION:Standesamt Nandlstadt\\, 85405 Nandlstadt",
  "DESCRIPTION:Save the Date – Standesamtliche Trauung & Feier von Anna-Lena & Matthias am Freitag\\, 25. Juni 2027 in Nandlstadt. Standesamtliche Trauung um 13:00 Uhr (Eintreffen ab 12:45 Uhr) im Standesamt Nandlstadt\\, anschließend gemeinsame Feier im Garten.",
  "BEGIN:VALARM",
  "TRIGGER:-P45D",
  "ACTION:DISPLAY",
  "DESCRIPTION:Vorfreude auf Anna-Lena & Matthias – noch 45 Tage.",
  "END:VALARM",
  "END:VEVENT",
  "END:VCALENDAR",
].map(foldCalendarLine).join("\r\n") + "\r\n";

export const CALENDAR_ICS = `data:text/calendar;charset=utf-8,${encodeURIComponent(calendar)}`;