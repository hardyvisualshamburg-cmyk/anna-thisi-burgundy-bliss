import type { VariantId } from "./variants";

export type StoredRsvp = {
  variant: VariantId;
  name: string;
  attending: boolean;
  guests: number;
  hotel_rooms: number | null;
  note: string | null;
  created_at: string;
};

const EVENT = {
  standesamt: { short: "Verlobung", long: "Verlobung (Standesamt, 25.06.2027)" },
  kirche: { short: "Hochzeit", long: "Hochzeit (Forster am See, 04.09.2027)" },
} satisfies Record<VariantId, { short: string; long: string }>;

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

/** Fixed subject order, so Gmail filters and Gemini can sort replies. */
export function rsvpSubject(r: StoredRsvp): string {
  const parts = [EVENT[r.variant].short, r.attending ? "Ja" : "Nein"];
  if (r.attending) {
    parts.push(r.guests === 1 ? "1 Person" : `${r.guests} Personen`);
    if (r.variant === "kirche" && r.hotel_rooms !== null) parts.push(r.hotel_rooms === 0 ? "kein Zimmer" : `${r.hotel_rooms} Zimmer`);
  }
  return `[Zusage] ${[...parts, oneLine(r.name)].join(" · ")}`;
}

function hotelLine(r: StoredRsvp): string {
  if (!r.attending) return "–";
  if (r.hotel_rooms === null) return "Keine Angabe";
  return r.hotel_rooms === 0 ? "Nein, kein Zimmer" : `${r.hotel_rooms} (Gast meldet sich selbst beim Hotel)`;
}

/** Same labels in the same order for every reply of an invitation. */
export function rsvpFields(r: StoredRsvp): { label: string; value: string }[] {
  const received = new Intl.DateTimeFormat("de-DE", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin",
  }).format(new Date(r.created_at));
  return [
    { label: "Einladung", value: EVENT[r.variant].long },
    { label: "Name", value: oneLine(r.name) },
    { label: "Teilnahme", value: r.attending ? "Ja" : "Nein" },
    { label: "Personen", value: r.attending ? String(r.guests) : "0" },
    ...(r.variant === "kirche" ? [{ label: "Hotelzimmer", value: hotelLine(r) }] : []),
    { label: "Nachricht", value: r.note?.trim() || "–" },
    { label: "Eingegangen", value: `${received} Uhr` },
  ];
}
