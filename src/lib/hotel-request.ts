/** Prepared booking request guests send directly to the hotel; blanks stay as fill-in markers. */
export function hotelMailto(email: string, o: { name?: string; guests?: number; rooms?: number | null }): string {
  const blank = "____";
  const subject = "Zimmeranfrage Hochzeit Anna-Lena & Matthias · 04.09.2027";
  const body = [
    "Guten Tag,",
    "",
    "ich bin Gast der Hochzeit von Anna-Lena & Matthias am 04.09.2027 und möchte gerne ein Zimmer anfragen.",
    "",
    `Name: ${o.name?.trim() || blank}`,
    `Personen: ${o.guests ?? blank}`,
    `Anzahl Zimmer: ${o.rooms || blank}`,
    `Anreise: ${blank}`,
    `Abreise: ${blank}`,
    `Telefon für Rückfragen: ${blank}`,
    "",
    "Vielen Dank und freundliche Grüße",
  ].join("\r\n");
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
