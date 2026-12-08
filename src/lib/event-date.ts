const EVENT_YEAR = 2027;
const EVENT_MONTH = 5;
const EVENT_DAY = 25;

/** Whole local calendar days until the ceremony, never a ticking time-of-day countdown. */
export function daysUntilEvent(now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const event = new Date(EVENT_YEAR, EVENT_MONTH, EVENT_DAY).getTime();
  return Math.max(0, Math.round((event - today) / 86400000));
}

const CALENDAR_TEXT = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//AnnaLenaMatthias//DE",
  "BEGIN:VEVENT",
  "UID:annalena-matthias-20270625",
  "DTSTART;VALUE=DATE:20270625",
  "DTEND;VALUE=DATE:20270626",
  "SUMMARY:Anna-Lena & Matthias · Standesamt",
  "LOCATION:Standesamt Nandlstadt\\, 85405 Nandlstadt",
  "END:VEVENT",
  "END:VCALENDAR",
].join("\r\n");

export const CALENDAR_ICS = `data:text/calendar;charset=utf-8,${encodeURIComponent(CALENDAR_TEXT)}`;
