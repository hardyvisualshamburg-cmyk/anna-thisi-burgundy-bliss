import type { VariantId } from "./variants";

export const STANDESAMT_DRESSCODE = "Wir heiraten in Tracht und freuen uns, wenn du ebenfalls in Dirndl oder Lederhosen kommst.\n\nZitat Matthias: „Wer nicht in Tracht kommt ist ein Saupreiß“";

/** Keep the couple's exact wording for civil-ceremony dresscode questions. */
export function fixedDresscodeAnswer(question: string, variant: VariantId): string | null {
  return variant === "standesamt" && /\b(dresscode|tracht|dirndl|lederhosen?|kleidung|anziehen|gekleidet)\b/i.test(question)
    ? STANDESAMT_DRESSCODE
    : null;
}

/** Informational reply deadlines; these do not close RSVP submissions. */
export const RSVP_DEADLINES = {
  standesamt: { year: 2027, month: 3, day: 1 },
  kirche: { year: 2027, month: 6, day: 1 },
} satisfies Record<VariantId, { year: number; month: number; day: number }>;

export function rsvpDeadlineLabel(variant: VariantId): string {
  const { year, month, day } = RSVP_DEADLINES[variant];
  return new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, day)));
}

/** Guest-facing facts the Q&A assistant may state. Keep in sync with what the couple tells us; unknowns stay "wird noch verkündet". */
export const EVENT_FACTS = `Paar: Anna-Lena & Matthias. Anlass: Hochzeit, standesamtliche Trauung.
Datum: Freitag, 25. Juni 2027.
Ablauf:
- 12:45 Uhr Eintreffen der Gäste, Standesamt Nandlstadt (85405 Nandlstadt)
- 13:00 Uhr Standesamtliche Trauung, Standesamt Nandlstadt
- 14:00 Uhr Empfang im Garten (Garten Nandlstadt), mit Obazda, Brezeln etc.
- 16:00 Uhr Kaffee und Kuchen, Garten Nandlstadt
- 19:00 Uhr Gemeinsames Grillen, Garten Nandlstadt (gern einen Salat mitbringen)
- danach Party im Garten Nandlstadt, mit Spotify-Playlist
Dresscode: ${STANDESAMT_DRESSCODE}
Anreise: keine besonderen Hinweise; über den Link "Standort & Route öffnen" auf der Karte (Google Maps zum Standesamt Nandlstadt).
Zusage bitte bis ${rsvpDeadlineLabel("standesamt")} über den Bereich "Zusage" auf dieser Seite.`;

/** Church-wedding facts. Budget, per-person prices and guest count from the planning book stay private. */
export const WEDDING_FACTS = `Paar: Anna-Lena & Matthias. Anlass: kirchliche Hochzeit.
Datum: Samstag, 4. September 2027.
Ort: Gasthaus Forster am See, Stauseestraße 1, 84174 Eching (bei Landshut).
Ablauf: Kirchliche Trauung, anschließend Feier im Forster am See. Die Uhrzeiten werden noch verkündet.
Essen: mehrgängiges Menü.
Getränke: Sektempfang, Bier, Wein, alkoholfreie Getränke, Wasser, Softdrinks, Kaffee und Tee sind dabei.
Musik: Live-Band Groove Garage.
Dresscode: wird noch verkündet.
Anreise: über den Knopf "Anfahrt & Karte" auf der Karte (Google Maps zum Forster am See).
Übernachtung: Gäste melden sich für ein Hotelzimmer bitte direkt beim Gasthaus Forster am See: E-Mail info@forster-am-see.de, Telefon 08709 / 1783, oder online buchen unter https://smartwebui.hs3.de/search/MiddleIndex/7315. Auf der Karte im Bereich "Übernachtung" gibt es dafür eine vorbereitete E-Mail. Den Zimmerbedarf bitte zusätzlich mit der Zusage angeben, damit das Brautpaar Bescheid weiß. Preise und Buchungsbedingungen klärt das Hotel.
Zusage bitte spätestens bis ${rsvpDeadlineLabel("kirche")} über den Bereich "Zusage" auf dieser Seite.`;
